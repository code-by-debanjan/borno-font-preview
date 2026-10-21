import { PillSwitch } from "../../components/PillSwitch";
import { useTheme } from "../../core/theme/theme";

export function Settings() {
  const { theme, setTheme } = useTheme();
  return (
    <section className="screen settings">
      <h1>Settings</h1>
      <div className="settings-row">
        <div><h2>Light app theme</h2><p>Changes the app chrome, not your Display Box.</p></div>
        <PillSwitch label="Light app theme" checked={theme === "light"}
          onChange={(light) => setTheme(light ? "light" : "dark")} />
      </div>
      <p>Borno works offline. No telemetry, ads, or system-wide font installation.</p>
      <section className="credits" aria-labelledby="credits-title">
        <h2 id="credits-title">Bundled font credits</h2>
        <p>Interface fonts are bundled locally under the SIL Open Font License 1.1.</p>
        <ul>
          <li>Fraunces — Undercase Type. <a href="/licenses/fraunces.txt">Read license</a></li>
          <li>Inter — The Inter Project Authors. <a href="/licenses/inter.txt">Read license</a></li>
          <li>IBM Plex Mono — IBM Corp. <a href="/licenses/ibm-plex-mono.txt">Read license</a></li>
        </ul>
      </section>
    </section>
  );
}
