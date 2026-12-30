import Markdown from 'markdown-to-jsx';
import model from '../../resources/model/model';
import { ChordBox } from '../chordBox';
import './lyrics.scss';

const replacers = [
  {
    reg: /\\h{(\d+(?:\.\d+)?(?:em|rem|px|%))}/g,
    fun: str => `<span class="hskip" style="width:${str.slice(str.indexOf("{")+1, -1)}"> </span>`
  },
  {
    reg: /\\hskip{(\d+(?:\.\d+)?(?:em|rem|px|%))}/g,
    fun: str => `<span class="hskip" style="width:${str.slice(str.indexOf("{")+1, -1)}"> </span>`
  },
  {
    reg: "|:",
    fun: x => "𝄆"
  },
  {
    reg: ":|",
    fun: x => "𝄇"
  },
  {
    reg: /\[(.*?)\]/g,
    fun: str => model.settings.displayChords?"<chord>" + str.substring(1, str.length - 1) + "</chord>":""
  },
  {
    reg: /[Jj]ít/g,
    fun: str => model.state.settings.yeet ? (str[0]==="J"?"Yeet":"yeet") : str
  },
]

export function Lyrics({ children = "", name = "" }) {
  let text = (typeof children === "string") ? children : ""
  if (typeof name !== "string") name = ""

  text = text.replaceAll("<", "&lt;").replaceAll(">", "&gt;")
  replacers.forEach(r => text = text.replaceAll(r.reg, r.fun))

  const rows = text.split("\n")

  return <div className="chord-lyrics">
    
    {rows.map((row,key) => {
      const ending = row.match(/(?:<chord>[^<]*<\/chord>\s*)+$/)
      const chordsOnly = ending && !row.slice(0, ending.index).trim()
      const lineType = chordsOnly ? "chords-only" : row.includes("<chord>") ? "has-chords" : ""
      // Only chords without a following syllable should take up horizontal space.
      const content = ending && !chordsOnly
        ? row.slice(0, ending.index) + ending[0].replaceAll("<chord>", '<chord trailing="true">')
        : row
      return <div key={key} className={`lyrics-line ${lineType}`}>
        {key === 0 && <div className="verse-name">{name}</div>}
        <Markdown options={{ overrides: { chord: { component: ChordBox } } }}>
          {content}
        </Markdown>
      </div>
    })}
  </div>
}
