import { useState } from "react";
import { useFonts } from "../../state/fonts";
import { Chip } from "../../components/Chip";
import { textDirection } from "../../core/utils/bidi";
import { SAMPLE_TEXTS } from "../../data/sampleTexts";
import { LoadFontButton } from "../../components/LoadFontButton";

export function Compare() {
  const assets = useFonts((state) => state.assets);
  const [selected, setSelected] = useState<string[] | null>(null);
  const [text, setText] = useState(SAMPLE_TEXTS[0].text);
  const [message, setMessage] = useState("");
  const ids = selected ?? assets.slice(0, 4).map((font) => font.id);
  const fonts = assets.filter((font) => ids.includes(font.id));
  function toggle(id: string) {
    setMessage("");
    if (ids.includes(id)) setSelected(ids.filter((candidate) => candidate !== id));
    else if (fonts.length < 4) setSelected([...ids.filter((id) => assets.some((font) => font.id === id)), id]);
    else setMessage("Compare supports up to four fonts. Deselect one before adding another.");
  }
  return <section className="screen">
    <h1>Compare</h1>
    {assets.length < 2 ? <div className="empty-state"><h2>Load at least two fonts to compare</h2><LoadFontButton /></div> :
      <>
        <div className="compare-picker" aria-label="Fonts to compare">
          {assets.map((font) => <Chip key={font.id} active={ids.includes(font.id)}
            onClick={() => toggle(font.id)}>{font.displayName}</Chip>)}
        </div>
        <p role="status">{message || "Select two to four fonts. All columns share one scroll area."}</p>
        <label className="compare-input-label">Shared comparison text
          <textarea className="compare-input" value={text} dir={textDirection(text)}
            onChange={(event) => setText(event.currentTarget.value)} />
        </label>
        {fonts.length >= 2 ? <div className="compare-scroll" tabIndex={0} aria-label="Synced font comparisons"
          style={{ gridTemplateColumns: `repeat(${fonts.length}, minmax(0, 1fr))` }}>
          {fonts.map((font) => <article key={font.id} className="compare-column" aria-label={font.displayName}>
            <h2 className="comparison-tag">{font.displayName} · {font.metadata?.subfamily || font.originalType.toUpperCase()}</h2>
            <div className="comparison-text" dir={textDirection(text)} style={{ fontFamily: `"${font.familyKey}"` }}>{text}</div>
          </article>)}
        </div> : <p>Select at least two fonts above to show the comparison.</p>}
      </>}
  </section>;
}
