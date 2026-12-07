'use client';

import { motion, useReducedMotion } from 'motion/react';

import type { ReactNode } from 'react';

// Strong ease-out: fast start, gentle settle. Shared with --ease-out in config.css.
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

interface ViewAnimationProps {
  initial?: Record<string, string | number>;
  whileInView?: Record<string, string | number>;
  animate?: Record<string, string | number>;
  delay?: number;
  className?: string;
  children: ReactNode;
  viewport?: {
    once?: boolean;
    amount?: 'some' | 'all' | number;
  };
}

export const ViewAnimation = ({
  initial,
  whileInView,
  animate,
  delay,
  className,
  children,
  viewport = { once: true, amount: 0.5 },
}: ViewAnimationProps) => {
  const shouldReduceMotion = useReducedMotion();

  // Reduced motion: keep a short opacity fade, drop all movement.
  if (shouldReduceMotion) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className={className}
        viewport={viewport}
        transition={{ duration: 0.15, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initial}
      whileInView={whileInView}
      className={className}
      viewport={viewport}
      transition={{ delay: delay ?? 0, duration: 0.4, ease: EASE_OUT }}
      {...(animate ? { animate } : {})}
    >
      {children}
    </motion.div>
  );
};
