import { motion, useReducedMotion } from "motion/react";

export function AuroraBackground() {
  const reduceMotion = useReducedMotion();

  const createTransition = (duration: number) =>
    reduceMotion
      ? undefined
      : {
          duration,
          repeat: Infinity,
          ease: "easeInOut" as const,
        };

  return (
    <div className="aurora-background" aria-hidden="true">
      {/* Violet ambient glow */}
      <motion.div
        className="aurora-orb aurora-orb--violet"
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, 48, -24, 0],
                y: [0, 30, -18, 0],
                scale: [1, 1.12, 0.96, 1],
              }
        }
        transition={createTransition(28)}
      />

      {/* Cyan ambient glow */}
      <motion.div
        className="aurora-orb aurora-orb--cyan"
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, -38, 24, 0],
                y: [0, -28, 18, 0],
                scale: [1, 0.94, 1.1, 1],
              }
        }
        transition={createTransition(34)}
      />

      {/* Lavender ambient glow */}
      <motion.div
        className="aurora-orb aurora-orb--lavender"
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, 28, -20, 0],
                y: [0, -34, 22, 0],
                scale: [1, 1.08, 0.95, 1],
              }
        }
        transition={createTransition(40)}
      />

      <div className="aurora-background__grid" />
      <div className="aurora-background__vignette" />
    </div>
  );
}
