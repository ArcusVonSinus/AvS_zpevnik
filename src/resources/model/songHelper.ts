
export interface Verse {name: string, lyrics: string}

export interface Song {
    id: string,
    version?: string,
    title: string,
    author: string,
    capo: number, 
    sfw: boolean,
    verses: Verse[]
}

export function lyricsToVerses(lyrics: string): Verse[]{
    const parts = lyrics.replace(/\r?\n/g, "\r\n").split(/(?:^|\r\n)<([^<>\r\n]*)>\r\n/);
    const verses: Verse[] = [];
    if (parts[0] || parts.length === 1) verses.push({name:"1.", lyrics:parts[0]});
    for (let i=1; i<parts.length; i+=2) verses.push({name:parts[i], lyrics:parts[i+1]});
    return verses;
}

export function versesToLyrics(verses: Verse[]): string{
    const lyrics =  verses.reduce((acc, verse, key, arr) => {
        return acc + "<"+verse.name+">\r\n" + verse.lyrics + (key===arr.length-1?"":"\r\n");
    },"")
    return(lyrics)
}

export const emptySong:Song = {
    id: "",
    title: "",
    author: "",
    capo: 0,
    sfw: true,
    verses: [
        {name: "1.", lyrics: ""}
    ]
}