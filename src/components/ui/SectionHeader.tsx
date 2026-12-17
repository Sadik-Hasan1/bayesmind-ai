// SectionHeader.tsx — Consistent section title + subtitle block
interface Props {
  icon?: string;
  title: string;
  subtitle?: string;
  badge?: string;
}

export function SectionHeader({ icon, title, subtitle, badge }: Props) {
  return (
    <div className="mb-7">
      <div className="flex items-center gap-2.5 mb-1.5">
        {icon && <span className="text-xl">{icon}</span>}
        <h2 className="heading text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h2>
        {badge && (
          <span
            className="text-xs px-2 py-0.5 rounded-full mono"
            style={{
              background: 'rgba(118,87,246,0.12)',
              border: '1px solid rgba(118,87,246,0.3)',
              color: 'var(--brand-lavender)',
            }}
          >
            {badge}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
