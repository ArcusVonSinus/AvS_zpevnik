import { render } from "@testing-library/react";
import { lyricsToVerses } from "../../resources/model/songHelper";
import { Lyrics } from "./lyrics";
import model from "../../resources/model/model";

jest.mock("../../resources/model/model", () => ({
  settings: { displayChords: true, transpose: 0, preferedScale: 0 },
  state: { settings: {} }
}));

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
