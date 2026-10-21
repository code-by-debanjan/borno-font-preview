import { Link } from "react-router-dom";
import { useFonts } from "../../state/fonts";
import { LoadFontButton } from "../../components/LoadFontButton";

export function Home() {
  const font = useFonts((state) => state.font);
  return (
    <section className="screen">
      <h1>Font library</h1>
      {font ? (
        <Link className="font-card" to="/tester">
          <span style={{ fontFamily: `"${font.familyKey}"` }}>{font.displayName}</span>
          <small>{font.originalType.toUpperCase()}</small>
        </Link>
      ) : <div className="empty-state">
        <h2>Your next type specimen starts here</h2>
        <p>Local fonts, your words, no installation.</p>
        <LoadFontButton />
      </div>}
    </section>
  );
}
