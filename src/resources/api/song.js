const cacheKey = "zpevnik.v1";
const read = () => JSON.parse(localStorage.getItem(cacheKey) || '{"songs":[],"queue":[]}');
const notify = () => window.dispatchEvent(new Event("songchange"));
const commit = book => {
  localStorage.setItem(cacheKey, JSON.stringify(book));
  notify();
};
const newId = () => crypto.randomUUID().replaceAll("-", "");
export const pending = () => read().queue;
export const status = { message: "Načítám…", ready: !!read().synced, conflict: "", busy: false };
let password = "";
export const needsPassword = () => !password;
let rerun = false;

export function getSongs() {
  const { songs, queue } = read();
  const merged = new Map(songs.map(s => [s.id, s]));
  for (const { song, version } of queue) merged.set(song.id, { ...song, version });
  return Array.from(merged.values());
}

export function saveSong(data) {
  if (!data.title.trim()) throw new Error("Doplňte název.");
  if (!Number.isInteger(data.capo) || data.capo < 0 || data.capo > 11)
    throw new Error("Capo musí být celé číslo od 0 do 11.");
  const book = read();
  const song = { ...data, id: data.id || newId() };
  const existing = book.queue.find(q => q.song.id === song.id);
  const change = { song, base: existing ? existing.base : (data.version || null), version: newId() };
  if (JSON.stringify(change).length > 65536) throw new Error("Píseň je příliš dlouhá.");
  if (existing) Object.assign(existing, change);
  else book.queue.push(change);
  commit(book);
  syncSongs();
  return song.id;
}

export function resolveChange(id, copy) {
  const book = read();
  const change = book.queue.find(q => q.song.id === id);
  if (!change) return;
  if (copy) {
    change.song.id = newId();
    change.song.title += " (kopie)";
    change.base = null;
    change.version = newId();
  } else book.queue = book.queue.filter(q => q !== change);
  commit(book);
  syncSongs();
}

export function unlock(value) {
  password = value;
  syncSongs();
}

async function request(change) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 12000);
  try {
    const response = await fetch("/api/songs", {
      cache: "no-store", signal: abort.signal,
      ...(change && {
        method: "PUT",
        headers: { Authorization: "Bearer " + encodeURIComponent(password), "Content-Type": "application/json" },
        body: JSON.stringify(change)
      })
    });
    if (response.status === 401) {
      password = "";
      return "Nesprávné heslo";
    }
    if (!response.ok && response.status !== 409) return "Chyba serveru " + response.status;
    const songs = await response.json();
    if (!Array.isArray(songs)) throw new Error("Invalid songbook");
    // Read again after the network round trip to retain newer offline edits.
    const book = read();
    book.songs = songs;
    book.synced = true;
    if (change && response.ok) {
      const queued = book.queue.find(q => q.song.id === change.song.id);
      if (queued?.version === change.version) book.queue = book.queue.filter(q => q !== queued);
      else if (queued && queued.base === change.base) queued.base = change.version;
    }
    commit(book);
    status.ready = true;
    if (response.status === 409) {
      status.conflict = change.song.id;
      return "Konflikt úprav";
    }
    return "";
  } finally { clearTimeout(timer); }
}

export async function syncSongs() {
  if (status.busy) { rerun = true; return; }
  status.busy = true;
  status.message = "Synchronizuji…";
  status.conflict = "";
  notify();
  try {
    let error = await request();
    while (!error && pending().length && password) error = await request(pending()[0]);
    status.message = error || (pending().length ? "Zadejte heslo" : "Synchronizováno");
  } catch (e) {
    status.message = e.name === "QuotaExceededError" ? "Úložiště je plné" : "Offline · server není dostupný";
  } finally {
    status.busy = false;
    notify();
    if (rerun) { rerun = false; syncSongs(); }
  }
}
