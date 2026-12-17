// ProbabilityBar.tsx — Animated probability bar with label
interface Props {
  label: string;
  value: number; // 0–1
  color: "pass" | "fail" | "primary" | "cyan";
  showPercent?: boolean;
}

const COLOR_MAP = {
  pass: {
    bar: "var(--color-pass)",
    bg: "var(--color-pass-15)",
  },
  fail: {
    bar: "var(--color-fail)",
    bg: "var(--color-fail-15)",
  },
  primary: {
    bar: "var(--brand-primary)",
    bg: "var(--brand-primary-15)",
  },
  cyan: {
    bar: "var(--brand-cyan)",
    bg: "var(--brand-cyan-15)",
  },
};

export function ProbabilityBar({
  label,
  value,
  color,
  showPercent = true,
}: Props) {
  const pct = Math.min(100, Math.max(0, value * 100));
  const { bar, bg } = COLOR_MAP[color];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span style={{ color: "var(--text-secondary)" }}>{label}</span>
        {showPercent && (
          <span className="mono font-medium" style={{ color: bar }}>
            {pct.toFixed(1)}%
          </span>
        )}
      </div>
      <div
        className="h-2.5 rounded-full overflow-hidden"
        style={{ background: bg }}
      >
        <div
          className="h-full rounded-full prob-bar"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${bar}cc, ${bar})`,
          }}
        />
      </div>
    </div>
  );
}
