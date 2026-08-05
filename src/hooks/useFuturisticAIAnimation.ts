import { useMemo } from 'react';
import type { Transition, TargetAndTransition } from 'framer-motion';

export interface ParticleNode {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

export function useFuturisticAIAnimation() {
  const spinClockwise: Transition = useMemo(() => ({
    repeat: Infinity,
    duration: 12,
    ease: "linear"
  }), []);

  const spinCounterClockwise: Transition = useMemo(() => ({
    repeat: Infinity,
    duration: 16,
    ease: "linear"
  }), []);

  const spinFast: Transition = useMemo(() => ({
    repeat: Infinity,
    duration: 8,
    ease: "linear"
  }), []);

  const corePulse: TargetAndTransition = useMemo(() => ({
    scale: [1, 1.15, 1],
    opacity: [0.8, 1, 0.8],
    transition: {
      repeat: Infinity,
      duration: 2.5,
      ease: "easeInOut" as const
    }
  }), []);

  const radarSweep: TargetAndTransition = useMemo(() => ({
    rotate: [0, 360],
    transition: {
      repeat: Infinity,
      duration: 4,
      ease: "linear" as const
    }
  }), []);

  const particles: ParticleNode[] = useMemo(() => [
    { id: 1, x: -60, y: -45, size: 6, delay: 0.1, duration: 2.2 },
    { id: 2, x: 75, y: -30, size: 5, delay: 0.5, duration: 2.8 },
    { id: 3, x: -50, y: 65, size: 4, delay: 0.9, duration: 3.1 },
    { id: 4, x: 65, y: 55, size: 7, delay: 1.2, duration: 2.4 },
    { id: 5, x: -80, y: 10, size: 5, delay: 0.3, duration: 2.7 },
    { id: 6, x: 85, y: -10, size: 4, delay: 0.7, duration: 3.0 },
    { id: 7, x: 20, y: -75, size: 6, delay: 1.5, duration: 2.5 },
    { id: 8, x: -25, y: 80, size: 5, delay: 1.1, duration: 2.9 },
  ], []);

  return {
    spinClockwise,
    spinCounterClockwise,
    spinFast,
    corePulse,
    radarSweep,
    particles,
  };
}
