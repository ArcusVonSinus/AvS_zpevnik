import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaArrowLeft, FaThList, FaAlignJustify, FaPencilAlt, FaCog, FaRandom, FaYoutube, FaStar, FaRegStar, FaExpandArrowsAlt, FaSearchPlus, FaHashtag, FaColumns, FaHeartBroken, FaHeart, FaPlus } from "react-icons/fa";
import model from "../resources/model/model";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

interface props {
  toggleSidebar: () => any;
}

export default function Toolbar({ toggleSidebar }: props) {
  const [popup, setPopup] = useState<"" | "transpose" | "fontsize">("");

  function togglePopup(id: "transpose" | "fontsize") {
    setPopup(popup === id ? "" : id);
  }

  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  function toggleColumns() {
    let c = model.settings.columns;
    const max = model.settings.maxColumns;
    c = c >= max ? 1 : c + 1;
    model.setSettings({ columns: c });
  }

  function toggleFavorite(id: string) {
    let favorites: string[] = [...model.settings.favorites];
    if (favorites.includes(id)) {
      favorites.splice(favorites.indexOf(id), 1);
    } else {
      favorites.push(id);
    }
    model.setSettings({ favorites: favorites });
  }

  const settings = model.settings;
  let song = model.currentSong;
  const inSong = !!song;
  const inEditor = pathname.startsWith("/editor");
  const editorId = pathname.split("/")[2];
  if (inEditor && editorId) song = model.getSongById(editorId);
  const favoriteId = song?.id;
  const randomId = model.songIDs[Math.floor(Math.random() * model.songIDs.length)];

  return (
    <div id="toolbar">
      <button className="button" title="Písně" onClick={toggleSidebar}><FaBars /></button>
      {(!inEditor || editorId) && <Link to="/editor" className="notA button" title="Nová píseň"><FaPlus /></Link>}
      <Link to="/source" className="button source-link">Zdrojový kód</Link>
      <div className="spacer" />
      {inEditor && <>
        <Link to={editorId ? "/" + editorId : "/"} className="notA button" title="Zpět"><FaArrowLeft /></Link>
        <button className="button" title="Režim editoru" onClick={() =>
          model.setSettings({ editorMode: settings.editorMode === "verses" ? "lyrics" : "verses" })
        }>{settings.editorMode === "verses" ? <FaThList /> : <FaAlignJustify />}</button>
      </>}
      {inSong && settings.showEditButton && (
        <Link to={"/editor" + pathname} className="notA button" title="Upravit"><FaPencilAlt /></Link>
      )}
      {pathname === "/settings" ? (
        <button className="button" title="Zpět" onClick={() => navigate(-1)}><FaArrowLeft /></button>
      ) : (
        <Link to="/settings" className="notA button" title="Nastavení"><FaCog /></Link>
      )}
      {settings.showRandomSongButton && randomId && (
        <Link to={(inEditor ? "/editor/" : "/") + randomId} className="notA button" title="Random song"><FaRandom /></Link>
      )}
      {settings.showYTButton && song && (
        <a href={"https://www.youtube.com/results?search_query=" + encodeURIComponent(song.title + " " + song.author)}
          className="button notA" target="_blank" rel="noreferrer" title="YouTube"><FaYoutube /></a>
      )}
      {settings.showFavorites && favoriteId && (
        <button className="button" title="Oblíbené" onClick={() => toggleFavorite(favoriteId)}>
          {model.isFavorite(favoriteId) ? <FaStar /> : <FaRegStar />}
        </button>
      )}
      {settings.showAutoFitButton && (
        <button className="button" title="Auto fit" onClick={() => model.autoFit()}><FaExpandArrowsAlt /></button>
      )}
      {settings.showFontSizeButton && (
        <button className="button" title="Font size" onClick={() => togglePopup("fontsize")}><FaSearchPlus /></button>
      )}
      {settings.displayChords && settings.showTranspositionButton && (
        <button className="button" title="Transpoze" onClick={() => togglePopup("transpose")}><FaHashtag />{settings.transpose}</button>
      )}
      {settings.showColumnsButton && (
        <button className="button" title="Columns" onClick={toggleColumns}><FaColumns />{settings.columns}</button>
      )}
      {settings.showLineBreakButton && (
        <button className="button" title="Line Break" onClick={() => model.setSettings({lineBreak: !settings.lineBreak})}>
          {settings.lineBreak ? <FaHeartBroken /> : <FaHeart />}
        </button>
      )}
      {popup !== "" && (
        <div id="popup">
          {
            {
              transpose: (
                <>
                  <Slider
                    max={12}
                    min={0}
                    defaultValue={settings.transpose}
                    onChange={(value) =>
                      model.setSettings({ transpose: value })
                    }
                    marks={{ 0: "0", 12: "12" }}
                  />
                </>
              ),
              fontsize: (
                <>
                  <Slider
                    min={5}
                    max={30}
                    defaultValue={settings.fontSize}
                    onChange={(value) => model.setSettings({ fontSize: value })}
                    marks={{ 5: "5", 30: "30" }}
                  />
                </>
              ),
            }[popup]
          }
        </div>
      )}
    </div>
  );
}
