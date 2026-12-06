/**
 * Rough device class, decided once at load. Phones and low-core / low-memory machines get
 * the light path: no real-time shadows, no bloom, no point lights, lower pixel ratio.
 */
const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : undefined;

export const LOW_END =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches ||
    (nav?.hardwareConcurrency ?? 8) <= 4 ||
    (nav?.deviceMemory ?? 8) <= 4);
