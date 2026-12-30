import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSwipeable } from 'react-swipeable';
import { Song } from '../components/song';
import model from '../resources/model/model';
import './SongPage.scss';

export default function SongPage() {
    const song = model.currentSong || {};
    const songIDs = model.songIDs;
    const next = songIDs[(songIDs.indexOf(song.id) + 1) % (songIDs.length)]
    const prev = songIDs[(songIDs.indexOf(song.id) + songIDs.length - 1) % (songIDs.length)]

    const navigate = useNavigate()

    React.useEffect(() => {
        const appTitle = document.title
        if (song.title) document.title = `${song.title} | ${appTitle}`
        return () => { document.title = appTitle }
    }, [song.title])

    const handlers = useSwipeable({
        onSwipedLeft: () => { navigate("/" + next) },
        onSwipedRight: () => { navigate("/" + prev) },
    })
    React.useEffect(() => {
        function arrows(event) {
            if (event.target instanceof HTMLInputElement) return
            if (event.key === "ArrowRight") navigate("/" + next)
            if (event.key === "ArrowLeft") navigate("/" + prev)
        }
        window.addEventListener("keyup", arrows)
        return () => window.removeEventListener("keyup", arrows)
    }, [navigate, next, prev])

    return <>
        <Link className="notA" to={"/" + prev}><div className="prev"><FaChevronLeft /></div></Link>
        <Link className="notA" to={"/" + next}><div className="next"><FaChevronRight /></div></Link>
        <div className="page" id="song-page" {...(model.settings.swipeGesturesPrevNext ?handlers:{})}>
            <Song
                song={song}
                columns={model.settings.columns}
                fontSize={model.settings.fontSize}
                trans={model.settings.transpose}
                transposeCapo={model.settings.transposeCapo}
                instrument={model.settings.chords}
            />
        </div>
    </>
}
