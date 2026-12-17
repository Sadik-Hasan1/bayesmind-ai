import type { CSSProperties, ReactNode, KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

interface Props {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  hover?: boolean;
  glow?: "primary" | "pass" | "fail" | "none";
  onClick?: () => void;
}

export function GlassCard({
  children,
  className = "",
  style,
  hover = false,
  glow = "none",
  onClick,
}: Props) {
  const reduceMotion = useReducedMotion();

  const glowClass =
    glow === "primary"
      ? "glow-primary"
      : glow === "pass"
        ? "glow-pass"
        : glow === "fail"
          ? "glow-fail"
          : "";

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <motion.div
      className={`
        glass rounded-2xl
        ${hover ? "glass-hover cursor-pointer" : ""}
        ${glowClass}
        ${className}
      `}
      style={{
        ...style,
        transformOrigin: "center",
      }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      whileHover={
        hover && !reduceMotion
          ? {
              y: -5,
              scale: 1.012,
              transition: {
                type: "spring",
                stiffness: 300,
                damping: 24,
              },
            }
          : undefined
      }
      whileTap={onClick && !reduceMotion ? { scale: 0.985 } : undefined}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 25,
      }}
    >
      {children}
    </motion.div>
  );
}
