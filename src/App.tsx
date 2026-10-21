import { useEffect } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { Rail } from "./components/Rail";
import { PillSwitch } from "./components/PillSwitch";
import { useTheme } from "./core/theme/theme";
import { Home } from "./screens/home/Home";
import { Tester } from "./screens/tester/Tester";
import { Settings } from "./screens/settings/Settings";
import { LoadFontButton } from "./components/LoadFontButton";
import { Chip } from "./components/Chip";
import { useFonts } from "./state/fonts";
import { initializeLibrary } from "./state/persistence";
import "./App.css";

export default function App() {
  const { theme, setTheme } = useTheme();
  const { font, assets, selectFont, removeFont, removing, error, dismissError } = useFonts();
  useEffect(() => { void initializeLibrary(); }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  return (
    <HashRouter>
      <div className="app-shell">
        <Rail />
        <div className="workspace">
          <header className="topbar">
            {assets.length ? assets.map((asset) => <span key={asset.id} className="font-chip"
              onKeyDown={(event) => {
                if (event.key === "Delete") { event.preventDefault(); void removeFont(asset.id); }
              }}>
              <Chip active={font?.id === asset.id} onClick={() => selectFont(asset.id)}>{asset.displayName}</Chip>
              <button className="chip-remove" type="button" aria-label={`Remove ${asset.displayName}`}
                disabled={removing !== null} onClick={() => void removeFont(asset.id)}>×</button>
            </span>) :
              <span className="app-name">Borno <span>Font Preview</span></span>}
            <LoadFontButton />
            <div className="theme-control">
              <span>Light app theme</span>
              <PillSwitch label="Light app theme" checked={theme === "light"}
                onChange={(light) => setTheme(light ? "light" : "dark")} />
            </div>
          </header>
          <main>
            {error && <div role="alert" className="load-error">
              <span>{error}</span>
              <button type="button" aria-label="Dismiss font loading error" onClick={dismissError}>Dismiss</button>
            </div>}
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/tester" element={<Tester />} />
              <Route path="/compare" element={<section className="screen"><h1>Compare</h1><p>Font comparison arrives in scenario 9.</p></section>} />
              <Route path="/specimen" element={<section className="screen"><h1>Specimen</h1><p>The size waterfall arrives in scenario 9.</p></section>} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<section className="screen"><h1>Screen not found</h1><p>Choose a screen from the navigation rail.</p></section>} />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  );
}
