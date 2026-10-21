import { SegmentedControl } from "../../../components/SegmentedControl";
import { DEFAULT_TYPOGRAPHY, useTypography } from "../../../state/typography";
import { useFonts } from "../../../state/fonts";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  readout: string;
  onChange: (value: number) => void;
}

function Slider({ label, value, min, max, step, readout, onChange }: SliderProps) {
  return (
    <label className="slider-row">
      <span>{label}<output>{readout}</output></span>
      <input type="range" min={min} max={max} step={step} value={value}
        aria-label={label} onChange={(event) => onChange(event.currentTarget.valueAsNumber)} />
    </label>
  );
}

function ColorSwatch({ label, value, onChange }: { label: string; value: string; onChange: (color: string) => void }) {
  return (
    <label className="color-row">
      <span>{label}</span>
      <input className="color-swatch" type="color" aria-label={label} value={value}
        onChange={(event) => onChange(event.currentTarget.value)} />
    </label>
  );
}

export function ControlsTab({ fontId }: { fontId: string }) {
  const font = useFonts((state) => state.font);
  const settings = useTypography((state) => state.byFont[fontId] ?? DEFAULT_TYPOGRAPHY);
  const update = useTypography((state) => state.update);
  return (
    <div className="controls">
      <section aria-labelledby="type-controls">
        <h2 id="type-controls">Type</h2>
        <Slider label="Font size" value={settings.fontSize} min={8} max={200} step={1}
          readout={`${Math.round(settings.fontSize)} px`} onChange={(fontSize) => update(fontId, { fontSize })} />
        <Slider label="Line height" value={settings.lineHeight} min={0.8} max={3} step={0.05}
          readout={settings.lineHeight.toFixed(2)} onChange={(lineHeight) => update(fontId, { lineHeight })} />
        <Slider label="Letter spacing" value={settings.letterSpacing} min={-5} max={20} step={0.1}
          readout={`${settings.letterSpacing.toFixed(1)} px`} onChange={(letterSpacing) => update(fontId, { letterSpacing })} />
        <div className="alignment-row">
          <span>Alignment</span>
          <SegmentedControl label="Text alignment" value={settings.textAlign}
            options={([
              { value: "left", label: "Left" }, { value: "center", label: "Center" },
              { value: "right", label: "Right" }, { value: "justify", label: "Justify" },
            ] as const)}
            onChange={(textAlign) => update(fontId, { textAlign })} />
        </div>
      </section>
      <section aria-labelledby="colour-controls">
        <h2 id="colour-controls">Colour</h2>
        <ColorSwatch label="Text colour" value={settings.foreground}
          onChange={(foreground) => update(fontId, { foreground })} />
        <ColorSwatch label="Background colour" value={settings.background}
          onChange={(background) => update(fontId, { background })} />
      </section>
      {font?.metadata?.isVariable && <section aria-label="Variable axes"><h2>Variable axes</h2>
        <p>Axis controls arrive in scenario 10.</p></section>}
    </div>
  );
}
