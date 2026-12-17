// Badge.tsx — Status label badge
interface Props {
  label: string;
  variant: "pass" | "fail" | "primary" | "cyan" | "warning" | "muted";
}

const VARIANTS = {
  pass: {
    bg: "var(--color-pass-15)",
    border: "color-mix(in srgb, var(--color-pass) 30%, transparent)",
    text: "var(--color-pass)",
  },
  fail: {
    bg: "var(--color-fail-15)",
    border: "color-mix(in srgb, var(--color-fail) 30%, transparent)",
    text: "var(--color-fail)",
  },
  primary: {
    bg: "var(--brand-primary-15)",
    border: "color-mix(in srgb, var(--brand-primary) 30%, transparent)",
    text: "var(--brand-lavender)",
  },
  cyan: {
    bg: "var(--brand-cyan-15)",
    border: "color-mix(in srgb, var(--brand-cyan) 30%, transparent)",
    text: "var(--brand-cyan)",
  },
  warning: {
    bg: "color-mix(in srgb, var(--color-warning) 12%, transparent)",
    border: "color-mix(in srgb, var(--color-warning) 30%, transparent)",
    text: "var(--color-warning)",
  },
  muted: {
    bg: "var(--control-bg)",
    border: "var(--neutral-border)",
    text: "var(--text-secondary)",
  },
};
export function Badge({ label, variant }: Props) {
  const { bg, border, text } = VARIANTS[variant];
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
      style={{ background: bg, border: `1px solid ${border}`, color: text }}
    >
      {label}
    </span>
  );
}
