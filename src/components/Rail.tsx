import { NavLink } from "react-router-dom";
import bornoLogo from "../../src-tauri/icons/128x128@2x.png";

const links = [
  { to: "/", label: "Home", path: "M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9" },
  { to: "/tester", label: "Tester", path: "M4 5h16M12 5v15M8 20h8M4 9V5m16 4V5" },
  { to: "/compare", label: "Compare", path: "M3 4h18v16H3zM12 4v16" },
  { to: "/specimen", label: "Specimen", path: "M4 4h16M4 9h12M4 14h8M4 19h4" },
  { to: "/settings", label: "Settings", path: "M4 7h16M4 17h16M8 4v6m8 4v6" },
];

export function Rail() {
  return (
    <nav className="rail" aria-label="Main navigation">
      <img className="wordmark" src={bornoLogo} alt="Borno" />
      {links.map(({ to, label, path }) => (
        <NavLink key={to} to={to} end title={label} aria-label={label}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={path} />
          </svg>
        </NavLink>
      ))}
    </nav>
  );
}
