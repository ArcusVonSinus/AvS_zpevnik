import Source from "./pages/Source";
import React, { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import "./App.scss";
import Sidebar from "./components/Sidebar";
import Toolbar from "./components/Toolbar";
import LibrarySettings from "./pages/settings/sections/Library";
import { syncSongs, status, pending } from "./resources/api/song";
import { Link } from "react-router-dom";
import SongPage from "./pages/SongPage";
import TestPage from "./pages/TestPage";
import TexToLyricsPage from "./pages/TexToLyrics";
import EditorPage from "./pages/editor/EditorPage";
import ConvertPage from "./pages/editor/ConvertPage";
import SettingsPage from "./pages/settings/SettingsPage";
import model from "./resources/model/model";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const location = useLocation();
  useEffect(() => {
    model.onRouteChanged();
  }, [location]);

  const [, redraw] = useState({});
  const forceUpdate = useCallback(()=>redraw({}), [])
  useEffect(() => {
    const unsubscribe = model.addUpdateCallback(forceUpdate);
    syncSongs();
    return unsubscribe;
  }, [forceUpdate])

  const settings = model.settings;
  let className = settings.darkMode ? "dark-theme" : "light-theme"
  className = className + (settings.oledMode && settings.darkMode ? " oled-theme":"")
  className = className + (settings.compactMode ? " compactMode" : "")


  return (
    <div id="app" className={className}>
      <Sidebar toggle={() => setSidebarOpen(!sidebarOpen)} open={sidebarOpen} />

      <div id="main">
        <Routes>
          <Route path="/source" element={<Source />} />
          <Route path="/library" element={<LibrarySettings />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/convert" element={<ConvertPage/>}/>
          <Route path="/editor" element={<EditorPage/>}/>
          <Route path="/editor/:id" element={<EditorPage/>}/>
          <Route path="/new" element={<Navigate replace to="/editor" />} />
          <Route path="/ttl" element={<TexToLyricsPage />} />
          <Route path="/test" element={<TestPage />} />
          <Route path="/:id" element={model.currentSong ? <SongPage /> : <LibrarySettings />} />
          <Route path="/" element={model.songIDs.length ? <Navigate replace to={"/" + model.songIDs[0]} /> : <LibrarySettings />}></Route>
        </Routes>
      </div>

      {pending().length > 0 && !["/library", "/settings", "/editor"].includes(location.pathname) && !location.pathname.startsWith("/editor/") && <Link className="sync-status" to="/library">{status.message} · Čeká {pending().length}</Link>}
      <Toolbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
    </div>
  );
}

export default App;
