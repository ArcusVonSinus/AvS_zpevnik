import { convertSong } from "./convert";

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
