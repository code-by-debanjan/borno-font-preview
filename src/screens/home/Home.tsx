import { Link } from "react-router-dom";
import { useFonts } from "../../state/fonts";
import { LoadFontButton } from "../../components/LoadFontButton";

export function Home() {
  const { assets, selectFont } = useFonts();
  return (
    <section className="screen">
      <h1>Font library</h1>
      {assets.length ? <div className="library-grid">{assets.map((font) => (
        <Link key={font.id} className="font-card" to="/tester" onClick={() => selectFont(font.id)}>
          <span style={{ fontFamily: `"${font.familyKey}"` }}>{font.displayName}</span>
          <small>{font.originalType.toUpperCase()}</small>
        </Link>
      ))}</div> : <div className="empty-state">
        <h2>Your next type specimen starts here</h2>
        <p>Local fonts, your words, no installation.</p>
        <LoadFontButton />
      </div>}
    </section>
  );
}
