import { getSongs, syncSongs } from "../api/song";
import { autoFit, getCurrentSongId, normalize } from "../helpers";
import type { Song } from "./songHelper";

type id = string;

export type song = Song;

class ZpevnikDataModel {
    updateCallbacks: (() => any)[] = [];
    state = {
        songs: getSongs() as Song[],
        settings: {
            columns: 1,
            transpose: 0,
            fontSize: 20,
            lineBreak: true,

            darkMode: false,
            oledMode: false,
            compactMode: false,
            sortAlphabetically: true,
            swipeGesturesPrevNext: true,

            displayChords: true,
            chords: "guitar",
            transposeCapo: false,
            preferedScale: 4,
            scaleVersion: 2,

            favorites: [],
            showYTButton: false,
            showFavorites: false,
            showColumnsButton: true,
            showAutoFitButton: true,
            showFontSizeButton: false,
            showTranspositionButton: true,
            showRandomSongButton: true,
            showLineBreakButton: false,

            resetTranspositions: true,
            closeSidebarOnSongClickPC: false,
            displayNsfw: false,
            autofitIntervalDelay: 10,
            maxColumns: 3,
            separateFavorites: false,

            autofitShowTitle: false,

            yeet: false,

            editorMode: "verses",
            showEditButton: true,
        },
    };

    //set update callback function
    addUpdateCallback(fn: () => void) {
        this.updateCallbacks.push(fn);
        return () => { this.updateCallbacks = this.updateCallbacks.filter(cb => cb !== fn); };
    }

    //call update callback function to notify listeners
    notifyListeners() {
        this.updateCallbacks.forEach((fn) => fn());
    }

    //update model properties
    setState(data: object) {
        this.state = { ...this.state, ...data };

        this.notifyListeners();
    }

    //update settings in state
    setSettings(settings: object) {
        this.setState({
            settings: {
                ...this.state.settings,
                ...settings,
            },
        });
        try { localStorage.setItem("settings", JSON.stringify(this.settings)); } catch { /* Keep in-memory settings. */ }
    }

    //on route change
    onRouteChanged() {
        if (this.state.settings.resetTranspositions) this.setSettings({ transpose: 0 });
    }

    //load settings from local storage
    loadSettings() {
        const settings = JSON.parse(localStorage.getItem("settings") || "false");
        if (!settings) return;
        // The previous default was stored even when the user never picked a scale.
        if (!settings.scaleVersion && settings.preferedScale === 0) {
            delete settings.preferedScale;
        }
        this.setSettings(settings);
    }

    constructor() {
        this.loadSettings();
        const refresh = () => this.setState({ songs: getSongs() });
        window.addEventListener("songchange", refresh);
        window.addEventListener("storage", refresh);
        window.addEventListener("online", syncSongs);
        document.addEventListener("visibilitychange", () => { if (!document.hidden) syncSongs(); });
    }

    //get settings
    get settings(): { [key: string]: any } {
        return this.state.settings;
    }

    setting(name: string) {
        return this.settings[name];
    }

    //get songs sorted and filtered depending on settings
    get songs() {
        let set = this.state.settings;
        let favorites: string[] = set.favorites || [];
        let songs: song[] = this.state.songs.slice();

        //if (!set.displayNsfw)
        //    songs = songs.filter(s => s.sfw)
        if (set.sortAlphabetically) songs = songs.sort((a, b) => a.title.localeCompare(b.title));
        if (set.showFavorites && !set.separateFavorites)
            songs = songs.sort((a, b) =>
                favorites.includes(b.id) ? (favorites.includes(a.id) ? 0 : 1) : favorites.includes(a.id) ? -1 : 0,
            );

        return songs;
    }

    //get sorted song ids
    get songIDs(): id[] {
        return this.songs.map((song) => song.id);
    }

    //get songs whose title+author contain query string
    //strings are normalized
    searchSongs(query: string) {
        return this.songs.filter((s) => (normalize(s.title) + normalize(s.author)).includes(normalize(query)));
    }

    //get song by id from array of songs filtered acording to settings
    getSongById(id: id) {
        return this.songs.find((song) => song.id === id);
    }

    //get song by id in window URI
    get currentSong(): song | undefined {
        let id = getCurrentSongId();
        return this.getSongById(id);
    }

    isFavorite(id: id) {
        const favorites: id[] = model.settings.favorites;
        return favorites.includes(id);
    }

    autoFit() {
        autoFit();
    }
}

declare global {
    interface Window {
        model: any;
    }
}

const model = new ZpevnikDataModel();
window.model = model;
export default model;
