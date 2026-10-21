interface Props {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function PillSwitch({ label, checked, onChange }: Props) {
  return (
    <button
      type="button"
      className="pill-switch"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}
