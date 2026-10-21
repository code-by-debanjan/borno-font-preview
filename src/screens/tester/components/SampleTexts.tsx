import { Chip } from "../../../components/Chip";
import type { FontAsset } from "../../../data/models";
import { GLYPH_GRID, LOREM, SAMPLE_TEXTS } from "../../../data/sampleTexts";
import { useDisplayText } from "../../../state/displayText";
import { usePreferences } from "../../../state/preferences";

export function SampleTexts({ font }: { font: FontAsset }) {
  const setSample = useDisplayText((state) => state.setSample);
  const preferred = usePreferences((state) => state.sampleLanguage);
  const samples = [...SAMPLE_TEXTS].sort((a, b) => Number(b.language === preferred) - Number(a.language === preferred));
  return <section className="samples" aria-label="Sample text presets">
    <p>Samples replace the current text.</p>
    <div className="sample-chips">
      <Chip primary onClick={() => setSample(font.id, font.displayName, "und")}>Reset to font's own name</Chip>
      {samples.map((sample) => <Chip key={sample.language}
        onClick={() => setSample(font.id, sample.text, sample.language)}>{sample.label}</Chip>)}
      <Chip onClick={() => setSample(font.id, LOREM, "la")}>Insert Lorem Ipsum</Chip>
      <Chip onClick={() => setSample(font.id, GLYPH_GRID, "en")}>Insert glyph grid</Chip>
    </div>
  </section>;
}
