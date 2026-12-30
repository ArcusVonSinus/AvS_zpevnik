import React, { useState } from "react";
import { useNavigate } from "react-router";
import { convertSong } from "./convert";

export default function ConvertPage() {
    const [source, setSource] = useState("");
    const navigate = useNavigate();
    const importedVerses = convertSong(source);
    return <section className="library convert">
        <h2>Převést z textu</h2>
        <p>Vložte text písně s akordy nad slovy. Zachovejte mezery a sloky oddělte prázdným řádkem.
            Samostatný blok akordů se označí jako refrén.</p>
        <label htmlFor="source-song">Text s akordy</label>
        <textarea id="source-song" rows={12} wrap="off" spellCheck={false}
            placeholder={"C       G7\nRáno je krásné\n\nC G7 C"}
            value={source} onChange={event => setSource(event.target.value)} />
        {source.trim() && !source.trim().includes("\n") &&
            <p>Text je na jednom řádku. Pro přesnější umístění akordů vložte původní řádky.</p>}
        <button disabled={!importedVerses.length}
            onClick={() => navigate("/editor", {state: {importedVerses}})}>
            Převést a upravit
        </button>
        <p>Název a autora doplníte v editoru. Píseň se uloží až po stisknutí tlačítka Uložit.</p>
    </section>;
}
