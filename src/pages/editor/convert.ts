import type { Verse } from "../../resources/model/songHelper";

const chord = /^[A-H][#b♭♯]?(?:maj|min|mi|m|dim|aug|sus|add|M|b(?=\d)|[0-9#+°-])*(?:\/[A-H][#b♭♯]?)?$/;

export function swapHB(lyrics: string) {
    return lyrics.replace(/\[.*?\]/g, group =>
        group.replace(/([[\s/(,-])([HB])(?=maj|min|mi|m|dim|aug|sus|add|M|[^a-zA-Z#♭♯])/g, (_, separator, note) =>
            separator + (note === "H" ? "B" : "H")));
}

function markBold(line: string) {
    return line.replace(/\*\*([^*\n]+)\*\*/g, (original, token) =>
        chord.test(token.trim()) ? "[" + token.trim() + "]" : original);
}

// In a flattened copy, groups of bold chords precede each lyric line.
// Longer runs separated by single spaces are instrumental breaks.
function restoreLines(text: string) {
    const groups: string[] = [];
    const pattern = /(?:\*\*[^*\s]+\*\* *)+/g;
    let end = 0;
    for (const match of text.matchAll(pattern)) {
        const run = match[0].trim();
        if (!run.split(/ +/).every(t => chord.test(t.slice(2, -2)))) continue;
        const before = text.slice(end, match.index).trim();
        if (before) groups.push(before);
        const parts = run.split(/ {2,}(?=\*\*)/);
        if (parts.length > 1 && parts[0].split(" ").length >= 4) {
            groups.push("", parts.shift()!, "");
            groups.push(parts.join("  "));
        } else groups.push(run);
        end = match.index! + match[0].length;
    }
    groups.push(text.slice(end).trim());
    // Chordless verses can share one text fragment with the previous chorus.
    return groups.map(group => group.startsWith("**") ? group :
        group.replace(/ {2,}(?=\d+\.\s|(?:R|Ref|Refrén):\s)/gi, "\n")
            .replace(/ {3,}/g, "\n")).join("\n");
}

function chordRow(line: string) {
    const tokens = Array.from(line.matchAll(/\S+/g));
    return tokens.length && tokens.every(t => chord.test(t[0])) ? tokens : null;
}

function overlay(tokens: RegExpMatchArray[], words: string, offset: number) {
    let output = "", cursor = 0;
    for (const token of tokens) {
        const column = Math.max(0, token.index! - offset);
        output += words.slice(cursor, column);
        if (column >= words.length && output && !output.endsWith(" ")) output += " ";
        output += "[" + token[0] + "]";
        cursor = column;
    }
    return (output + words.slice(cursor)).trim();
}

export function convertSong(source: string): Verse[] {
    let text = source.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ")
        .replace(/\/:/g, "|:").replace(/:\/(?!\/)/g, ":|").trimEnd();
    if (!text.includes("\n") && (text.match(/\*\*[^*\s]+\*\*/g)?.length || 0) >= 4)
        text = restoreLines(text);

    const lines = text.split("\n").map(raw => {
        const line = raw.split("\t").reduce((left, right) =>
            left + " ".repeat(8 - left.length % 8) + right).trimEnd();
        const plain = line.replace(/\*\*([^*]+)\*\*/g, "$1");
        return { line: markBold(line), tokens: chordRow(plain) };
    });
    const verses: Verse[] = [];
    let rows: string[] = [], name = "", number = 1;
    function flush() {
        if (rows.length) {
            const instrumental = rows.every(row => /^(?:\[[^\]]+\]\s*)+$/.test(row));
            const label = name || (instrumental ? "R:" : number + ".");
            if (/^\d+\.$/.test(label)) number = parseInt(label) + 1;
            verses.push({name: label, lyrics: rows.join("\r\n")});
            rows = [];
            name = "";
        }
    }

    const header = /^(?:<([^<>]+)>|(\d+\.|R:|Ref:|Refrén:))$/i;
    function addLyrics(line: string, tokens: RegExpMatchArray[] | null = null) {
        const prefix = line.match(/^\s*((?:\[[^\]]+\]\s*)*)(\d+\.|R:|Ref:|Refrén:)\s+/i);
        if (prefix) {
            flush();
            name = prefix[2];
            line = prefix[1] + line.slice(prefix[0].length);
        }
        // Chord columns refer to the original line, including its label.
        rows.push(tokens ? overlay(tokens, line, prefix?.[0].length ?? 0) : line.trim());
    }
    for (let i = 0; i < lines.length; i++) {
        const {line, tokens} = lines[i];
        const heading = line.trim().match(header);
        if (!line || heading) {
            flush();
            if (heading) name = heading[1] || heading[2];
            continue;
        }
        const next = lines[i + 1];
        if (tokens && next?.line && !next.tokens && !header.test(next.line.trim()) && !next.line.includes("[")) {
            addLyrics(next.line, tokens);
            i++;
        } else if (tokens) {
            rows.push(tokens.map(t => "[" + t[0] + "]").join(" "));
        } else {
            addLyrics(line);
        }
    }
    flush();
    return verses;
}
