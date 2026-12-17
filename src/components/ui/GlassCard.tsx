// GlassCard.tsx — Reusable glassmorphism card wrapper
import type { CSSProperties, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  hover?: boolean;
  glow?: 'primary' | 'pass' | 'fail' | 'none';
  onClick?: () => void;
}

export function GlassCard({
  children,
  className = '',
  style,
  hover = false,
  glow = 'none',
  onClick,
}: Props) {
  const glowClass =
    glow === 'primary'
      ? 'glow-primary'
      : glow === 'pass'
        ? 'glow-pass'
        : glow === 'fail'
          ? 'glow-fail'
          : '';

  return (
    <div
      className={`glass rounded-2xl ${hover ? 'glass-hover cursor-pointer' : ''} ${glowClass} ${className}`}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
