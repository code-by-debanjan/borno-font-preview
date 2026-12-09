import { PillSwitch } from "../../components/PillSwitch";
import { useTheme } from "../../core/theme/theme";
import { useState } from "react";
import { clearFontCache } from "../../data/fontApi";
import { Chip } from "../../components/Chip";
import { SAMPLE_TEXTS } from "../../data/sampleTexts";
import { usePreferences } from "../../state/preferences";
import { isTauri } from "@tauri-apps/api/core";

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { sampleLanguage, setSampleLanguage } = usePreferences();
  const [cacheStatus, setCacheStatus] = useState("");
  const [cacheError, setCacheError] = useState("");
  async function clearCache() {
    setCacheError(""); setCacheStatus("");
    try {
      await clearFontCache();
      setCacheStatus("Decoded cache cleared. Your library and settings are preserved.");
    } catch (error) { setCacheError(`Could not clear cache: ${String(error)}`); }
  }
  return (
    <section className="screen settings">
      <h1>Settings</h1>
      <div className="settings-row">
        <div><h2>Light app theme</h2><p>Changes the app chrome, not your Display Box.</p></div>
        <PillSwitch label="Light app theme" checked={theme === "light"}
          onChange={(light) => setTheme(light ? "light" : "dark")} />
      </div>
      <p>{isTauri() ? "Borno works offline." : "Fonts stay in this browser; the site requires a connection."} No telemetry, ads, or system-wide font installation.</p>
      <label className="settings-row">Default sample language
        <select value={sampleLanguage} onChange={(event) => setSampleLanguage(event.currentTarget.value)}>
          {SAMPLE_TEXTS.map((sample) => <option key={sample.language} value={sample.language}>{sample.label}</option>)}
        </select>
      </label>
      <Chip onClick={clearCache}>Clear cache</Chip>
      <p role="status">{cacheStatus}</p>
      {cacheError && <p role="alert">{cacheError}</p>}
      <section className="credits" aria-labelledby="credits-title">
        <h2 id="credits-title">Bundled font credits</h2>
        <p>Interface fonts are bundled locally under the SIL Open Font License 1.1.</p>
        <ul>
          <li>Fraunces — Undercase Type. <a href={`${import.meta.env.BASE_URL}licenses/fraunces.txt`}>Read license</a></li>
          <li>Inter — The Inter Project Authors. <a href={`${import.meta.env.BASE_URL}licenses/inter.txt`}>Read license</a></li>
          <li>IBM Plex Mono — IBM Corp. <a href={`${import.meta.env.BASE_URL}licenses/ibm-plex-mono.txt`}>Read license</a></li>
        </ul>
      </section>
    </section>
  );
}
