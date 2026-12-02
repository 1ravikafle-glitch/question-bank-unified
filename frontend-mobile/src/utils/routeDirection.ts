/**
 * Position of a pathname inside a nav order (-1 when it is not in the order).
 * The longest matching prefix wins, so /quiz/practice-wrong ranks as itself and
 * not as /quiz. Used to slide pages the way the lens travels: going to a tab on
 * the right pushes content in from the right, and vice versa.
 */
export function routeRank(pathname: string, order: readonly string[]): number {
  let best = -1;
  let bestLen = -1;
  order.forEach((p, i) => {
    const hit = p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(p + '/');
    if (hit && p.length > bestLen) { best = i; bestLen = p.length; }
  });
  return best;
}
