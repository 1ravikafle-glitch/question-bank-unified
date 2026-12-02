/**
 * Per-category accent hue.
 *
 * Every category card used to wear the same green tint, so the grid read as
 * one repeated card. This maps a category name onto a fixed palette of hues
 * (deterministic — the same category always gets the same colour) so each card
 * carries its own accent in both light and dark mode.
 *
 * Values are HSL triplets (like the `--tone-*` tokens) consumed as
 * `hsl(var(--tone) / <alpha>)`.
 */

const PALETTE: readonly string[] = [
  '142 71% 40%', // study green
  '205 88% 40%', // review blue
  '272 58% 48%', // system violet
  '24 95% 45%', // amber
  '342 72% 45%', // rose
  '188 72% 35%', // teal
  '262 62% 52%', // indigo
  '96 45% 36%', // olive
];

/** Stable 32-bit hash so the mapping never changes between renders/builds. */
function hash(name: string): number {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * HSL triplet for a category.
 *
 * `index` is the category's position in the (stable, sorted) list it is drawn
 * from: the first cards then get eight different hues instead of colliding,
 * which is what the eye notices. Without an index the name is hashed, so a
 * category keeps its colour everywhere else it appears.
 */
export function categoryTone(category?: string, index?: number): string {
  if (index !== undefined && Number.isInteger(index) && index >= 0) {
    return PALETTE[index % PALETTE.length];
  }
  if (!category) return PALETTE[0];
  const key = category.trim().toLowerCase();
  if (!key) return PALETTE[0];
  return PALETTE[hash(key) % PALETTE.length];
}

/** `hsl(<tone> / alpha)` for the supplied category. */
export function categoryTint(category: string | undefined, alpha: number, index?: number): string {
  return `hsl(${categoryTone(category, index)} / ${alpha})`;
}