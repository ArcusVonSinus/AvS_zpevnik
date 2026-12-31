import { convertSong, swapHB } from "./convert";

test("normalizes repeat signs before aligning chords and preserves URLs", () => {
    expect(convertSong("   C\n/: text :/\n/:další:/ |: konec :|\nhttps://example.org")).toEqual([
        {name:"1.", lyrics:"|: [C]text :|\r\n|:další:| |: konec :|\r\nhttps://example.org"}
    ]);
});

test("swaps H and B twice without losing lyrics, accidentals or sizing", () => {
    const source = "B H [Hm B7-H G/B|0.7]\r\n[B/H] [Bb B♭ H#] [Bridge]";
    expect(swapHB(source)).toBe("B H [Bm H7-B G/H|0.7]\r\n[H/B] [Bb B♭ H#] [Bridge]");
    expect(swapHB(swapHB(source))).toBe(source);
});

test("moves labels under chord rows into section names without shifting chords", () => {
    expect(convertSong("   Ami   C\n1. Něžná i proradná\nAmi   E   Ami\nR: Salome, noc\nR: Salome, tančíš.\n2. Noci už ubývá")).toEqual([
        {name:"1.", lyrics:"[Ami]Něžná [C]i proradná"},
        {name:"R:", lyrics:"[Ami]Sal[E]ome,[Ami] noc"},
        {name:"R:", lyrics:"Salome, tančíš."},
        {name:"2.", lyrics:"Noci už ubývá"}
    ]);
});

test("finds repeated choruses and chordless verses in a flattened paste", () => {
    const sections = convertSong("**Ami** 1. Něžná **Ami** **E**   **Ami** R: Salome, noc  **C** R: Salome, sťali        2. Noci už ubývá    pokojně mohu žít  R: Salome, netanči  R: Salome, trochu");
    expect(sections.map(section => section.name)).toEqual(["1.", "R:", "R:", "2.", "R:", "R:"]);
    expect(sections[3].lyrics).toBe("Noci už ubývá\r\npokojně mohu žít");
    expect(sections.map(section => section.lyrics).join(" ")).not.toMatch(/\d+\.|R:/);
});

test("keeps the whole chord row when a chord contains a flattened interval", () => {
    expect(convertSong("Fmaj7  Hm7b5         Cm7 D9           Gm7\nVrátná z dívčích kolejí  v klidu dole jí\n         Hm7b5         Gm7 C7\na čte si starej Mladej svět")).toEqual([
        {name:"1.", lyrics:"[Fmaj7]Vrátná [Hm7b5]z dívčích kole[Cm7]jí  [D9]v klidu dole [Gm7]jí\r\na čte si [Hm7b5]starej Mladej [Gm7]svět [C7]"}
    ]);
});

test("positions chords by column and separates instrumental blocks", () => {
    expect(convertSong("\n  C   G/B\r\n  Jde den\r\n\r\nDm C Dm Am Dm C Dm C Dm\n\nH7\nSlova")).toEqual([
        {name:"1.", lyrics:"[C]Jde [G/B]den"},
        {name:"R:", lyrics:"[Dm] [C] [Dm] [Am] [Dm] [C] [Dm] [C] [Dm]"},
        {name:"2.", lyrics:"[H7]Slova"}
    ]);
});

test("handles flattened bold chords including a break", () => {
    expect(convertSong("**Dm** Text **C**    **Dm** Další  **Dm** **C** **Dm** **Am**   **Dm** Konec")).toEqual([
        {name:"1.", lyrics:"[Dm]Text\r\n[C]Další [Dm]"},
        {name:"R:", lyrics:"[Dm] [C] [Dm] [Am]"},
        {name:"2.", lyrics:"[Dm]Konec"}
    ]);
});

test("keeps labels, inline chords and ordinary Czech words", () => {
    expect(convertSong("<R:>\n[C]A co dál\nA co **G**teď")).toEqual([
        {name:"R:", lyrics:"[C]A co dál\r\nA co [G]teď"}
    ]);
    expect(convertSong("  \n")).toEqual([]);
});
