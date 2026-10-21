import { useFonts } from "../../state/fonts";
import { useDisplayText } from "../../state/displayText";
import { DEFAULT_TYPOGRAPHY, useTypography } from "../../state/typography";
import { LoadFontButton } from "../../components/LoadFontButton";
import { textDirection } from "../../core/utils/bidi";
import { displayTextStyle } from "../tester/components/DisplayBox/useDisplayStyle";

export const SIZE_LADDER = [12, 16, 20, 24, 32, 40, 48, 56, 64, 72, 96];

export function Specimen() {
  const font = useFonts((state) => state.font);
  const text = useDisplayText((state) => font ? state.byFont[font.id] ?? font.displayName : "");
  const language = useDisplayText((state) => font ? state.languageByFont[font.id] ?? "und" : "und");
  const settings = useTypography((state) => font ? state.byFont[font.id] ?? DEFAULT_TYPOGRAPHY : DEFAULT_TYPOGRAPHY);
  return <section className="screen">
    <h1>Specimen</h1>
    {!font ? <div className="empty-state"><h2>Load a font to view its specimen</h2><LoadFontButton /></div> : <>
      <p>{font.displayName} · {font.metadata?.subfamily}</p>
      <div className="waterfall">
        {SIZE_LADDER.map((size) => <div key={size} className="waterfall-row">
          <span className="size-label">{size} px</span>
          <div className="waterfall-text" data-size={size} dir={textDirection(text)} lang={language}
            style={{ ...displayTextStyle(font.familyKey, { ...settings, fontSize: size }, font.metadata),
              color: settings.foreground, background: settings.background }}>{text}</div>
        </div>)}
      </div>
    </>}
  </section>;
}
