import { useFonts } from "../../state/fonts";
import { LoadFontButton } from "../../components/LoadFontButton";

export function Tester() {
  const font = useFonts((state) => state.font);
  return (
    <section className="screen">
      <h1>Tester</h1>
      {font ? <div className="font-preview" aria-label="Font preview"
        style={{ fontFamily: `"${font.familyKey}"`, fontSize: 56 }}>
        {font.displayName}
      </div> : <div className="empty-state">
        <h2>Load a font to get started</h2>
        <p>Your font preview and typography controls will appear here.</p>
        <LoadFontButton />
      </div>}
    </section>
  );
}
