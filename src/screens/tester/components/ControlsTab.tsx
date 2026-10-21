import { SegmentedControl } from "../../../components/SegmentedControl";
import { DEFAULT_TYPOGRAPHY, useTypography } from "../../../state/typography";
import { useFonts } from "../../../state/fonts";
import { PillSwitch } from "../../../components/PillSwitch";
import { FEATURE_LABELS } from "../../../core/utils/typography";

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
  const featureTags = font?.metadata?.featureTags.filter((tag) => FEATURE_LABELS[tag] || /^(ss|cv)\d{2}$/.test(tag)) ?? [];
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
      <section aria-label="Border">
        <div className="feature-row"><h2>Border</h2>
          <PillSwitch label="Border" checked={settings.border.enabled}
            onChange={(enabled) => update(fontId, { border: { ...settings.border, enabled } })} />
        </div>
        {settings.border.enabled && <>
          <ColorSwatch label="Border colour" value={settings.border.color}
            onChange={(color) => update(fontId, { border: { ...settings.border, color } })} />
          <Slider label="Border thickness" value={settings.border.thickness} min={0} max={12} step={0.1}
            readout={`${settings.border.thickness.toFixed(1)} px`}
            onChange={(thickness) => update(fontId, { border: { ...settings.border, thickness } })} />
          <Slider label="Border opacity" value={settings.border.opacity} min={0} max={1} step={0.01}
            readout={`${Math.round(settings.border.opacity * 100)}%`}
            onChange={(opacity) => update(fontId, { border: { ...settings.border, opacity } })} />
        </>}
      </section>
      {featureTags.length > 0 && <section aria-label="OpenType features">
        <h2>OpenType</h2>
        {featureTags.map((tag) => <div className="feature-row" key={tag}>
          <span>{FEATURE_LABELS[tag] || tag} <span className="feature-tag">{tag}</span></span>
          <PillSwitch label={`OpenType ${tag}`} checked={settings.enabledFeatures.includes(tag)}
            onChange={(enabled) => update(fontId, {
              enabledFeatures: enabled ? [...settings.enabledFeatures, tag] : settings.enabledFeatures.filter((value) => value !== tag),
              disabledFeatures: enabled ? settings.disabledFeatures.filter((value) => value !== tag) : [...settings.disabledFeatures, tag],
            })} />
        </div>)}
      </section>}
      {font?.metadata?.isVariable && <section aria-label="Variable axes"><h2>Variable axes</h2>
        {font.metadata.axes.map((axis) => <Slider key={axis.tag} label={`Axis ${axis.tag}`}
          value={settings.variableAxisValues[axis.tag] ?? axis.default}
          min={axis.min} max={axis.max} step={Math.max((axis.max - axis.min) / 1000, 0.01)}
          readout={(settings.variableAxisValues[axis.tag] ?? axis.default).toFixed(2)}
          onChange={(value) => update(fontId, { variableAxisValues: {
            ...settings.variableAxisValues, [axis.tag]: Math.min(axis.max, Math.max(axis.min, value)),
          } })} />)}
      </section>}
    </div>
  );
}
