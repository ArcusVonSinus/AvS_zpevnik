import model from "./model"
import guitar from '@tombatossals/chords-db/lib/guitar.json';
import ukulele from '@tombatossals/chords-db/lib/ukulele.json';

class ChordHelper {
    static notes = [
        ["C", "B#", "H#"],
        ["C#", "Db"],
        ["D"],
        ["D#", "Eb"],
        ["E", "Fb"],
        ["F", "E#"],
        ["F#", "Gb"],
        ["G"],
        ["G#", "Ab"],
        ["A"],
        ["A#", "B", "Bb", "Hb"],
        ["H", "Cb"],
    ]

    static scales = [
        ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B", "C"],
        ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B", "C"],
        ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "H", "C"],
        ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Hb", "H", "C"],
        ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "B", "H", "C"],
        ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "B", "H", "C"],
    ]

    static guitarScale = ["C", "Csharp", "D", "Eb", "E", "F", "Fsharp", "G", "Ab", "A", "Bb", "B"]
    static ukuleleScale = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]

    static getNoteId(string) {
        const note = string.replace("♭", "b").replace("♯", "#")
        return this.notes.findIndex(row => row.includes(note))
    }

    //returns note name from selected scale in settings
    static getNoteNameById(id) {
        const scaleId = model.settings.preferedScale
        return this.scales?.[scaleId]?.[id]
    }

    static getNoteNameFromString(string) {
        return this.getNoteNameById(this.getNoteId(string))
    }

    static transposedId(note, semitones) {
        return ((this.getNoteId(note) + semitones) % 12 + 12) % 12
    }

    static getTransposedNoteNameFromString(string, howMuch) {
        return this.getNoteNameById(this.transposedId(string, howMuch))
    }

    static getChordInfoFromString(string, trans = 0) {
        if (typeof string !== "string") return undefined
        const ogNote = string.match(/[A-H][#b♭♯]?/)?.[0]
        if(!ogNote)return {name:string}
        const noteId = this.transposedId(ogNote, trans)
        let suffix = string.replace(ogNote, "")
        if (suffix === "mi") suffix = "m"
        let diagramSuffix = suffix.replace(/\/([A-H][#b♭♯]?)/, (_, note) =>
            "/" + this.ukuleleScale[this.transposedId(note, trans)])
        suffix = suffix.replace(/([/-])([A-H][#b♭♯]?)/g, (_, separator, note) =>
            separator + this.getTransposedNoteNameFromString(note, trans).replace("b", "♭"))
        if (diagramSuffix === "m" || diagramSuffix === "mi") diagramSuffix = "minor"
        if (diagramSuffix === "maj") diagramSuffix = "maj7"
        if (!diagramSuffix.length) diagramSuffix = "major"

        let chordInfo = {
            name: this.getNoteNameById(noteId).replace("b","♭") + suffix,
            diagrams: {
                guitar: guitar.chords?.[this.guitarScale[noteId]]?.filter(chord => chord.suffix === diagramSuffix)?.[0],
                ukulele: ukulele.chords?.[this.ukuleleScale[noteId]]?.filter(chord => chord.suffix === diagramSuffix)?.[0],
            }
        }


        return chordInfo
    }

    static instrumentGuitar = {
        ...guitar.main,
        key: guitar.keys,
        tunings: {
            standard: ["", "", "", "", "", ""]
        }
    }
    static instrumentUkulele = {
        ...ukulele.main,
        key: ukulele.keys,
        tunings: {
            standard: ["", "", "", ""]
        }
    }
}

export default ChordHelper

