import type { FontAsset } from "../../../data/models";

export function InfoTab({ font }: { font: FontAsset }) {
  const m = font.metadata;
  if (!m) return <p role="alert">Font metadata is unavailable. Reload this font.</p>;
  const rows = [
    ["Family", m.familyName], ["Style", m.subfamily], ["Version", m.version],
    ["Designer", m.designer], ["Manufacturer", m.manufacturer],
    ["Units per em", m.unitsPerEm], ["Glyph count", m.glyphCount],
    ["File", font.fileName], ["Format", font.originalType.toUpperCase()],
  ];
  return <div className="font-info">
    {m.isVariable && <span className="variable-badge" title="Variable font">fvar</span>}
    <dl>{rows.filter(([, value]) => value !== null && value !== "").map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {m.embeddingPermissionFlags !== 0 && <p className="embedding-notice">
      Embedding permissions: {m.embeddingPermissionFlags & 2 ? "Restricted license embedding. " : ""}
      {m.embeddingPermissionFlags & 4 ? "Preview and print embedding only. " : ""}
      {m.embeddingPermissionFlags & 8 ? "Editable embedding permitted. " : ""}
      {m.embeddingPermissionFlags & 256 ? "Subsetting is not permitted. " : ""}
      {m.embeddingPermissionFlags & 512 ? "Bitmap embedding only. " : ""}
      Check the font license before redistribution.
    </p>}
  </div>;
}
