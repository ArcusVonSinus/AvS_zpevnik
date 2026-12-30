import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import model from "../../../resources/model/model";
import { pending, resolveChange, status, syncSongs, unlock } from "../../../resources/api/song";

export default function LibrarySettings() {
  const [installed, setInstalled] = useState(false);
  const [password, setPassword] = useState("");
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then(() => setInstalled(true));
    }
  }, []);
  const queue = pending();
  const conflict = model.getSongById(status.conflict);
  const first = model.songIDs[0];
  return <section className="library">
    <h2>Zpěvník</h2>
    <p role="status">{status.message} · Písní v zařízení: {model.songs.length}</p>
    <p>{installed && status.ready ? "Připraveno pro offline použití" :
      "Offline použití zatím není ověřeno. Otevřete aplikaci s připojením k internetu."}</p>
    {queue.length > 0 && <Link to={"/" + queue[0].song.id}>Otevřít místní úpravu</Link>}
    {first && !queue.length && <Link to={"/" + first}>Otevřít zpěvník</Link>}
    <Link to="/editor">+ Nová píseň</Link>
    <Link to="/convert">Převést z textu</Link>
    <button disabled={status.busy} onClick={() => syncSongs()}>Synchronizovat</button>
    {!!queue.length && <>
      <p>Neodeslané změny v tomto zařízení: {queue.length}</p>
      {conflict ? <>
        <p>„{conflict.title}“ se mezitím změnila na jiném zařízení.</p>
        <button disabled={status.busy} onClick={() => resolveChange(conflict.id, true)}>Uložit mou verzi jako kopii</button>
        <button disabled={status.busy} onClick={() => {
          if (window.confirm("Zahodit místní úpravy této písně?")) resolveChange(conflict.id, false);
        }}>Použít verzi ze serveru</button>
      </> : <form onSubmit={event => {
        event.preventDefault();
        unlock(password);
        setPassword("");
      }}>
        <label>Heslo pro odeslání změn
          <input type="password" autoComplete="current-password" required value={password}
            onChange={event => setPassword(event.target.value)} />
        </label>
        <button disabled={status.busy}>Odeslat</button>
      </form>}
    </>}
  </section>;
}
