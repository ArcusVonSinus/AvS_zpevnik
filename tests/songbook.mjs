import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/songs.js";


const env = { EDIT_PASSWORD: "žluťoučký" };
const api = (options = {}) => onRequest({ env, request: new Request("https://example.org/api/songs", options) });
const song = { title: "Test", author: "", capo: 0, verses: [{ name: "1.", lyrics: "á" }] };
const put = change => api({
  method: "PUT", headers: { Authorization: "Bearer " + encodeURIComponent(env.EDIT_PASSWORD) },
  body: JSON.stringify(change)
});

function bucket() {
  let text, revision = 0;
  return {
    async get() {
      const snapshot = text;
      return snapshot ? { etag: String(revision), json: async () => JSON.parse(snapshot) } : null;
    },
    async put(key, value, { onlyIf }) {
      if (onlyIf instanceof Headers) {
        assert.equal(onlyIf.get("if-none-match"), "*");
        if (revision) return null;
      } else if (onlyIf.etagMatches !== String(revision)) return null;
      text = value;
      return { etag: String(++revision) };
    }
  };
}

test("closed for writes without a binding or password, validates songs", async () => {
  assert.equal((await api()).status, 503);
  env.SONGBOOK = bucket();
  assert.equal((await api({ method: "PUT" })).status, 401);
  assert.equal((await put({ song })).status, 400);
  const old = env.EDIT_PASSWORD;
  delete env.EDIT_PASSWORD;
  assert.equal((await put({})).status, 503);
  env.EDIT_PASSWORD = old;
  assert.deepEqual(await (await api()).json(), []);
});

test("concurrent first writes, repeat delivery and stale versions", async () => {
  env.SONGBOOK = bucket();
  const a = { base: null, version: "1".repeat(32), song: { ...song, id: "a".repeat(32) } };
  const b = { ...a, song: { ...song, id: "b".repeat(32) } };
  const results = await Promise.all([put(a), put(b)]);
  assert.ok(results.every(response => response.ok));
  assert.equal((await (await put(a)).json()).length, 2);
  assert.equal((await put({ ...a, version: "2".repeat(32) })).status, 409);
});

const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) };
globalThis.window = new EventTarget();
const app = await import("../src/resources/api/song.js");
const wait = async () => {
  for (let i = 0; i < 50 && app.status.busy; i++) await new Promise(resolve => setTimeout(resolve, 2));
  assert.equal(app.status.busy, false);
};
const online = (_, options) => api(options);

test("offline save, relaunch, password retry, lost response and conflict copy", async () => {
  env.SONGBOOK = bucket();
  globalThis.fetch = async () => { throw new Error("offline"); };
  const id = app.saveSong(song);
  await wait();
  const reloaded = await import("../src/resources/api/song.js?reload");
  assert.equal(reloaded.getSongs()[0].id, id);
  globalThis.fetch = online;
  app.unlock("wrong");
  await wait();
  assert.equal(app.pending().length, 1);
  assert.deepEqual(await (await api()).json(), []);
  globalThis.fetch = async (_, options) => {
    const response = await api(options);
    if (options.method === "PUT") throw new Error("lost response");
    return response;
  };
  app.unlock(env.EDIT_PASSWORD);
  await wait();
  assert.equal(app.pending().length, 1);
  globalThis.fetch = online;
  await app.syncSongs();
  assert.equal(app.pending().length, 0);
  const current = app.getSongs()[0];
  await put({ base: current.version, version: "9".repeat(32), song: { ...current, title: "remote" } });
  app.saveSong({ ...current, title: "local" });
  await wait();
  assert.equal(app.status.conflict, id);
  app.resolveChange(id, true);
  await wait();
  assert.equal(app.pending().length, 0);
  assert.deepEqual(app.getSongs().map(s => s.title), ["remote", "local (kopie)"]);
  assert.ok(!JSON.stringify([...store]).includes(env.EDIT_PASSWORD));
});

test("edits made during upload survive the response", async () => {
  let updated = false;
  globalThis.fetch = async (_, options) => {
    if (!updated && options.method === "PUT") {
      updated = true;
      app.saveSong({ ...app.getSongs()[0], title: "latest" });
    }
    return api(options);
  };
  app.saveSong({ ...app.getSongs()[0], title: "first" });
  await wait();
  assert.equal(app.pending().length, 0);
  assert.equal((await (await api()).json())[0].title, "latest");
});

test("100 complete songs remain available after offline reload", async () => {
  const songs = Array.from({ length: 100 }, (_, i) => ({
    ...song, id: i.toString(16).padStart(32, "0"), title: "Píseň " + i,
    verses: [{ name: "1.", lyrics: "ěščřžýáíé".repeat(300) }]
  }));
  globalThis.fetch = async () => Response.json(songs);
  await app.syncSongs();
  globalThis.fetch = async () => { throw new Error("offline"); };
  const ipad = await import("../src/resources/api/song.js?ipad");
  await ipad.syncSongs();
  assert.deepEqual(ipad.getSongs(), songs);
});
