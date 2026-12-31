import { render } from "@testing-library/react";
import { lyricsToVerses } from "../../resources/model/songHelper";
import { Lyrics } from "./lyrics";
import model from "../../resources/model/model";

jest.mock("../../resources/model/model", () => ({
  settings: { displayChords: true, transpose: 0, preferedScale: 4 },
  state: { settings: {} }
}));

test("blank lines and legacy empty brackets each reserve a line", () => {
  const { container } = render(<Lyrics>{"Text\r\n\r\n  \n[]\nDalší"}</Lyrics>);
  expect(container.querySelectorAll(".lyrics-line > br")).toHaveLength(3);
  expect(container.querySelector(".chord-box")).toBeNull();
});

test("Czech source notes keep distinct pitches across display scales", () => {
  const source = <Lyrics>{"[C C# D E♭ E F F# G A♭ A B H C] [B/H H-B Bb]"}</Lyrics>;
  const { container, rerender } = render(source);
  const names = () => Array.from(container.querySelectorAll(".chord"), el => el.textContent).join(" ");
  expect(names()).toBe("C C# D E♭ E F F# G A♭ A B H C B/H H-B B");
  try {
    model.settings.transpose = -1;
    rerender(<Lyrics>{"[C H B/H H-B G/E]"}</Lyrics>);
    expect(names()).toBe("H B A/B B-A F#/E♭");
    model.settings.transpose = 0;
    model.settings.preferedScale = 1;
    rerender(<Lyrics>{"[B H G/B]"}</Lyrics>);
    expect(names()).toBe("B♭ B G/B♭");
  } finally {
    model.settings.transpose = 0;
    model.settings.preferedScale = 4;
  }
});

test("a final size suffix scales every chord in the same brackets", () => {
  const { container } = render(<Lyrics>{"[Dm Dm-A7 Dm A7 Dm Dm-A7 Dm-A7 Dm|0.7] [C]"}</Lyrics>);
  const [group, next] = container.querySelectorAll(".chord-box");
  const chords = Array.from(group.querySelectorAll(".chord"));
  expect(chords.map(el => el.textContent)).toEqual(["Dm", "Dm-A7", "Dm", "A7", "Dm", "Dm-A7", "Dm-A7", "Dm"]);
  chords.forEach(el => expect(el.style.fontSize).toBe("0.7em"));
  expect(next.querySelector(".chord").style.fontSize).toBe("");
});

test("chord sizes survive transposition without changing neighboring chords", () => {
  model.settings.transpose = 2;
  try {
    const { container } = render(<Lyrics>{"[Dm|0.9]la [C|0.8]\n[Dm|0.7 C] [G|bad]"}</Lyrics>);
    const chord = el => [el.textContent, el.style.fontSize];
    expect(Array.from(container.querySelectorAll(".chord"), chord)).toEqual([
      ["Em", "0.9em"], ["D", "0.8em"], ["Em", "0.7em"], ["D", ""], ["A", ""]
    ]);
    expect(container.querySelector(".trailing").textContent).toBe("D");
    expect(container.querySelector(".chords-only .chord").style.fontSize).toBe("0.7em");
  } finally {
    model.settings.transpose = 0;
  }
});

test("a standalone chord line keeps the refrain label and all chords in order", () => {
  const [verse] = lyricsToVerses("<R:>\n[Dm] [C] [Dm] [Am] [Dm] [C] [Dm] [C] [Dm]\n[Dm]la [C]la");
  const { container } = render(<Lyrics name={verse.name}>{verse.lyrics}</Lyrics>);
  const [first, second] = container.querySelectorAll(".lyrics-line");
  expect(first.classList.contains("chords-only")).toBe(true);
  expect(first.querySelector(".verse-name").textContent).toBe("R:");
  expect(Array.from(first.querySelectorAll(".chord-box"), el => el.textContent))
    .toEqual(["Dm", "C", "Dm", "Am", "Dm", "C", "Dm", "C", "Dm"]);
  expect(second.classList.contains("has-chords")).toBe(true);
  expect(second.classList.contains("chords-only")).toBe(false);
});

test("only chords after the final syllable reserve space on a mixed line", () => {
  const { container } = render(<Lyrics>{"[E]Salome! Pláčeš? [Am]La la [E]la [Am] [C] [G] [E]\r\n[C]la"}</Lyrics>);
  const boxes = selector => Array.from(container.querySelectorAll(selector), el => el.textContent);
  expect(boxes(".chord-box.trailing")).toEqual(["Am", "C", "G", "E"]);
  expect(boxes(".chord-box:not(.trailing)")).toEqual(["E", "Am", "E", "C"]);
});
