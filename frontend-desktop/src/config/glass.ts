/**
 * Liquid Glass feature flag (design layer only).
 *
 * One switch for the whole desktop glass pass. Flip `enabled` to false to fall
 * back to the pre-glass translucent material everywhere (chrome + cards +
 * controls) with no other edit. The runtime also honours the OS
 * `prefers-reduced-transparency` setting, matching the Kotlin library.
 */
export const GLASS = {
  enabled: true,
  /** Material variant handed to <liquid-glass> for the chrome surfaces. */
  variant: 'regular' as const,
  /** Corner radius (px) for rect glass (dropdown, sheets). */
  radiusPx: 20,
} as const;

/** True when the glass material should be drawn (flag on + transparency allowed). */
export function glassEnabled(): boolean {
  if (!GLASS.enabled) return false;
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  try {
    return !window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
  } catch {
    return true;
  }
}