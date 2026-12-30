const key = "songs.json";
const reply = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

function validSong(song) {
  return song && /^[a-f0-9]{32}$/.test(song.id) && typeof song.id === "string" &&
    typeof song.title === "string" && song.title.trim() && typeof song.author === "string" &&
    Number.isInteger(song.capo) && song.capo >= 0 && song.capo <= 11 &&
    Array.isArray(song.verses) && song.verses.length &&
    song.verses.every(v => v && typeof v.name === "string" && typeof v.lyrics === "string");
}

export async function onRequest({ request, env }) {
  if (!env.SONGBOOK) return reply("Missing SONGBOOK binding", 503);
  if (request.method === "GET") {
    const file = await env.SONGBOOK.get(key);
    return reply(file ? await file.json() : []);
  }
  if (request.method !== "PUT") return reply("Method not allowed", 405);
  if (!env.EDIT_PASSWORD) return reply("Missing EDIT_PASSWORD", 503);
  const credentials = request.headers.get("Authorization");
  if (credentials !== "Bearer " + encodeURIComponent(env.EDIT_PASSWORD)) return reply("Unauthorized", 401);
  const text = await request.text();
  if (text.length > 65536) return reply("Song too large", 413);
  let change;
  try { change = JSON.parse(text); } catch { return reply("Invalid JSON", 400); }
  if (!validSong(change?.song) || typeof change.version !== "string" ||
      !/^[a-f0-9]{32}$/.test(change.version)) return reply("Invalid song", 400);

  // The song revision protects against stale editors. The object ETag protects
  // simultaneous saves of different songs between the read and the write.
  for (let attempt = 0; attempt < 3; attempt++) {
    const file = await env.SONGBOOK.get(key);
    const songs = file ? await file.json() : [];
    const { id, title, author, capo, verses } = change.song;
    const index = songs.findIndex(s => s.id === id);
    const current = songs[index];
    if (current?.version === change.version) return reply(songs);
    if ((current?.version ?? null) !== change.base) return reply(songs, 409);
    const record = { id, title, author, capo, sfw: true, version: change.version,
      verses: verses.map(({ name, lyrics }) => ({ name, lyrics })) };
    songs[index < 0 ? songs.length : index] = record;
    const onlyIf = file ? { etagMatches: file.etag } : new Headers({ "If-None-Match": "*" });
    if (await env.SONGBOOK.put(key, JSON.stringify(songs), { onlyIf })) return reply(songs);
  }
  return reply("Retry", 503);
}
