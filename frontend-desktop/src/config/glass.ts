/**
 * Liquid Glass design layer (desktop) — feature flag + live strength.
 *
 * `enabled` is the master switch. The strength is adjustable at runtime from
 * Settings › Liquid Glass and applied as the `--lg-amount` CSS variable, which
 * scales the tint alpha and blur of every glass surface (cards, controls, and
 * the chrome element's material layer).
 */
export const GLASS = {
  enabled: true,
  /** Material variant handed to <liquid-glass> for the chrome surfaces. */
  variant: 'regular' as const,
  /** Corner radius (px) for rect glass (dropdown, sheets). */
  radiusPx: 20,
} as const;

export const GLASS_AMOUNT_MIN = 0.2;
export const GLASS_AMOUNT_MAX = 1;
const AMOUNT_KEY = 'fpsc-glass-amount';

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

/** Stored strength, clamped; 1 (full) when unset or unreadable. */
export function getGlassAmount(): number {
  if (typeof localStorage === 'undefined') return GLASS_AMOUNT_MAX;
  try {
    const raw = Number(localStorage.getItem(AMOUNT_KEY));
    if (!Number.isFinite(raw) || localStorage.getItem(AMOUNT_KEY) === null) return GLASS_AMOUNT_MAX;
    return clampAmount(raw);
  } catch {
    return GLASS_AMOUNT_MAX;
  }
}

/** Persist + apply a new strength; returns the clamped value actually applied. */
export function setGlassAmount(value: number): number {
  const clamped = clampAmount(value);
  try {
    localStorage.setItem(AMOUNT_KEY, String(clamped));
  } catch {
    /* private mode: still apply for this session */
  }
  applyGlassAmount(clamped);
  return clamped;
}

/** Write `--lg-amount` on <html> (no re-render needed). */
export function applyGlassAmount(value: number): void {
  if (typeof document === 'undefined') return;
  document.documentElement.style.setProperty('--lg-amount', String(clampAmount(value)));
}

function clampAmount(v: number): number {
  if (!Number.isFinite(v)) return GLASS_AMOUNT_MAX;
  return Math.min(GLASS_AMOUNT_MAX, Math.max(GLASS_AMOUNT_MIN, v));
}