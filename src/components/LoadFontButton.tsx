import { useNavigate } from "react-router-dom";
import { useFonts } from "../state/fonts";
import { Chip } from "./Chip";

export function LoadFontButton() {
  const { openFont, loading } = useFonts();
  const navigate = useNavigate();
  async function load() {
    if (await openFont()) navigate("/tester");
  }
  return <Chip className="load-font" onClick={load} disabled={loading} aria-busy={loading}>
    {loading ? "Loading font..." : "+ Load font"}
  </Chip>;
}
