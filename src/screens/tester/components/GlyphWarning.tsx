import { useMemo, useState } from "react";
import type { FontAsset } from "../../../data/models";
import { missingCodepoints } from "../../../core/utils/bidi";
import { useDisplayText } from "../../../state/displayText";

export function GlyphWarning({ font }: { font: FontAsset }) {
  const text = useDisplayText((state) => state.byFont[font.id] ?? font.displayName);
  const coverage = useMemo(() => new Set(font.metadata?.supportedCodepoints ?? []), [font.metadata]);
  const missing = useMemo(() => missingCodepoints(text, coverage), [text, coverage]);
  const key = `${font.id}:${text}`;
  const [dismissed, setDismissed] = useState<string | null>(null);
  if (!missing.length || dismissed === key) return null;
  return <div role="alert" className="glyph-warning" tabIndex={0}
    onKeyDown={(event) => { if (event.key === "Escape") setDismissed(key); }}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="m12 3 10 18H2L12 3Zm0 6v5m0 3v1" />
    </svg>
    <span>This font does not include glyphs for {missing.length} characters — showing fallback</span>
    <button type="button" aria-label="Dismiss glyph warning" onClick={() => setDismissed(key)}>×</button>
  </div>;
}
