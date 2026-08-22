/**
 * Shared motion configs for the OS shell. Values are pulled directly from the
 * build spec so every window, dock and springboard animation stays consistent.
 */

export const windowOpenSpring = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

export const windowOpenInitial = {
  scale: 0.92,
  opacity: 0,
};

export const genieMinimiseDurationMs = 420;

export const dockCascadeOffsetPx = 28;

export const dockMagnification = {
  maxScale: 1.6,
  neighbours: 3,
};

export const iosSpringboardTransition = {
  duration: 0.32,
  ease: [0.32, 0.72, 0, 1] as [number, number, number, number],
};

export const reducedMotionFade = {
  duration: 0.12,
  ease: "linear" as const,
};
