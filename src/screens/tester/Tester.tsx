import { useRef, useState, type KeyboardEvent } from "react";
import { useFonts } from "../../state/fonts";
import { LoadFontButton } from "../../components/LoadFontButton";
import { ControlsTab } from "./components/ControlsTab";
import { DisplayBox } from "./components/DisplayBox/DisplayBox";

export function Tester() {
  const font = useFonts((state) => state.font);
  const [tab, setTab] = useState("controls");
  const tabs = ["controls", "info"];
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const target = event.key === "Home" ? 0 : event.key === "End" ? 1 :
      event.key === "ArrowLeft" || event.key === "ArrowRight" ? 1 - index : null;
    if (target !== null) {
      event.preventDefault();
      setTab(tabs[target]);
      tabRefs.current[target]?.focus();
    }
  }

  if (!font) {
    return <section className="screen">
      <h1>Tester</h1>
      <div className="empty-state">
        <h2>Load a font to get started</h2>
        <p>Your font preview and typography controls will appear here.</p>
        <LoadFontButton />
      </div>
    </section>;
  }

  return (
    <div className="tester-layout">
      <section className="screen tester-stage">
        <h1>Tester</h1>
        <DisplayBox key={font.id} font={font} />
        <p className="display-hint">Type or paste plain text above. Your font stays local.</p>
      </section>
      <aside className="side-panel" aria-label="Font controls and information">
        <div className="panel-tabs" role="tablist" aria-label="Font panel">
          {tabs.map((name, index) => (
            <button key={name} type="button" role="tab" id={`${name}-tab`}
              aria-selected={tab === name} aria-controls={`${name}-panel`} tabIndex={tab === name ? 0 : -1}
              ref={(element) => { tabRefs.current[index] = element; }}
              onClick={() => setTab(name)} onKeyDown={(event) => handleTabKey(event, index)}>
              {name === "controls" ? "Controls" : "Info"}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`${tab}-panel`} aria-labelledby={`${tab}-tab`} className="panel-content">
          {tab === "controls" ? <ControlsTab fontId={font.id} /> :
            <div className="font-info">
              <p>Parsed font metadata arrives in scenario 4.</p>
              <dl><dt>File</dt><dd>{font.fileName}</dd>
                <dt>Format</dt><dd>{font.originalType.toUpperCase()}</dd></dl>
            </div>}
        </div>
      </aside>
    </div>
  );
}
