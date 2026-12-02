import React, { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'framer-motion';

/**
 * LiquidLens - the moving "selected" surface of a tab bar / sidebar, built the
 * way Apple describes Liquid Glass (WWDC25 "Meet Liquid Glass"):
 *
 *  - Resting: a quiet flat tinted pill under the selected item.
 *  - Touch / press: it LIFTS into a clear glass lens (scale up, glass fades in).
 *  - The lens REFRACTS what is under it (icons + labels bend and magnify) via an
 *    SVG displacement map used as a backdrop-filter, with a faint chromatic
 *    split at the rim. Chromium only (Chrome, Edge, Android WebView/Capacitor);
 *    Safari/Firefox get the "lite" material (blur + saturation).
 *  - It moves on a spring, STRETCHES along its direction of travel with speed,
 *    and rubber-bands when dragged past the ends.
 *
 * Parent drives it imperatively (no React re-render per frame):
 *    lens.setTarget({x,y,w,h})   spring to a rect, or call every pointermove to follow a finger
 *    lens.lift.set(1 | 0)        press / release
 *    lens.setTone('142 45% 38%') HSL triplet for the idle tint
 *    lens.hide()
 * Place it LAST inside a `position: relative|fixed` container so it paints over
 * the items it should bend. It is pointer-events: none.
 */

export interface LensRect { x: number; y: number; w: number; h: number }
export interface LensHandle {
  setTarget: (r: LensRect, opts?: { instant?: boolean }) => void;
  lift: MotionValue<number>;
  setTone: (hslTriplet: string) => void;
  hide: () => void;
}
export type LensQuality = 'full' | 'lite' | 'off';

interface Props {
  axis: 'x' | 'y';
  shape?: 'pill' | 'rect';
  /** Corner radius in px for shape="rect". Pills use half the short side. */
  radius?: number;
  /** How much the lens grows when lifted (0.24 = 24%). */
  liftScale?: number;
  quality?: LensQuality;
  reduced?: boolean;
}

/* Same constants as the web/Android prototype: k=420 c=28 -> ratio ~0.68. */
const POS = { stiffness: 420, damping: 28, mass: 1, restDelta: 0.05 };
const LIFT = { stiffness: 300, damping: 24, mass: 1, restDelta: 0.001 };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Quality: user override > reduced-transparency > low-memory device > full. */
export function lensQuality(): LensQuality {
  try {
    const o = localStorage.getItem('fpsc-lens-quality');
    if (o === 'full' || o === 'lite' || o === 'off') return o;
    if (window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return 'off';
    const mem = (navigator as any).deviceMemory as number | undefined;
    if (mem !== undefined && mem <= 2) return 'lite';
  } catch { /* fall through */ }
  return 'full';
}

const chromium = (() => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /Chrome|Chromium|CriOS|Edg\//.test(ua) && !/Firefox/.test(ua);
})();

/* Displacement map: R = dx, G = dy, 0.5 = no shift. The shift is the SAME
   formula as the Android AGSL lens: magnify the middle, squeeze + bend the rim.
     sample = p + (p - c) * (-0.16 * (1 - r^2) + 0.38 * edge^2)
   n = 2 gives an ellipse (pill), n = 4 a squircle (rounded rect). */
function buildMap(w: number, h: number, n: number, S: number): string {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const hw = w / 2, hh = h / 2;
  const smooth = (a: number, b: number, v: number) => {
    const t = clamp01((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ux = (x + 0.5 - hw) / hw, uy = (y + 0.5 - hh) / hh;
      const r = Math.pow(Math.pow(Math.abs(ux), n) + Math.pow(Math.abs(uy), n), 1 / n);
      const edge = smooth(0.5, 1, r);
      const rr = Math.min(1, r);
      const f = -0.16 * (1 - rr * rr) + 0.38 * edge * edge;
      const dx = ux * hw * f, dy = uy * hh * f;           // px
      const i = (y * w + x) * 4;
      d[i] = Math.round(255 * clamp01(0.5 + dx / S));
      d[i + 1] = Math.round(255 * clamp01(0.5 + dy / S));
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

const LiquidLens = forwardRef<LensHandle, Props>(function LiquidLens(
  { axis, shape = 'pill', radius = 12, liftScale = 0.24, quality = 'full', reduced = false },
  ref,
) {
  const id = 'lq' + useId().replace(/:/g, '');
  const rootRef = useRef<HTMLDivElement>(null);
  const placed = useRef(false);

  const tx = useMotionValue(0), ty = useMotionValue(0), tw = useMotionValue(0), th = useMotionValue(0);
  const x = useSpring(tx, POS), y = useSpring(ty, POS), w = useSpring(tw, POS), h = useSpring(th, POS);
  const liftTarget = useMotionValue(0);
  const lift = useSpring(liftTarget, LIFT);
  const presenceTarget = useMotionValue(0);
  const presence = useSpring(presenceTarget, { stiffness: 300, damping: 30 });

  useImperativeHandle(ref, () => ({
    lift: liftTarget,
    setTone: (t: string) => rootRef.current?.style.setProperty('--lq-tone', t),
    hide: () => presenceTarget.set(0),
    setTarget: (r, opts) => {
      tx.set(r.x); ty.set(r.y); tw.set(r.w); th.set(r.h);
      if (!placed.current || opts?.instant || reduced) {
        x.jump(r.x); y.jump(r.y); w.jump(r.w); h.jump(r.h);
        placed.current = true;
      }
      presenceTarget.set(1);
      if (reduced) presence.jump(1);
    },
  }), [tx, ty, tw, th, x, y, w, h, liftTarget, presenceTarget, presence, reduced]);

  /* Stretch along travel direction + lift growth, about the centre. */
  const vel = useVelocity(axis === 'x' ? x : y);
  const stretch = useTransform(vel, (v) => (reduced ? 0 : Math.min(Math.abs(v) / 2600, 0.2)));
  const grow = useTransform(lift, (l) => 1 + (reduced ? 0 : liftScale) * Math.min(1.15, Math.max(0, l)));
  const along = useTransform([stretch, grow], ([s, g]: number[]) => (1 + s) * g);
  const cross = useTransform([stretch, grow], ([s, g]: number[]) => (1 - s * 0.55) * g);
  const scaleX = axis === 'x' ? along : cross;
  const scaleY = axis === 'x' ? cross : along;
  const glassOpacity = useTransform(lift, (l) => clamp01(l));
  const idleOpacity = useTransform(lift, (l) => 1 - clamp01(l));

  /* Refraction map, rebuilt only when the lens size really changes. */
  const mode: LensQuality = quality === 'full' && !chromium ? 'lite' : quality;
  const [map, setMap] = useState<{ url: string; w: number; h: number } | null>(null);
  useEffect(() => {
    if (mode !== 'full') return;
    const check = () => {
      const W = Math.round(tw.get()), H = Math.round(th.get());
      if (W < 8 || H < 8) return;
      setMap((m) => {
        if (m && Math.abs(m.w - W) < 3 && Math.abs(m.h - H) < 3) return m;
        const S = Math.max(W, H) * 0.9;
        return { url: buildMap(W, H, shape === 'pill' ? 2 : 4, S), w: W, h: H };
      });
    };
    const u1 = tw.on('change', check), u2 = th.on('change', check);
    check();
    return () => { u1(); u2(); };
  }, [mode, shape, tw, th]);

  /* Hide the (expensive) backdrop layer entirely while idle. */
  const [glassOn, setGlassOn] = useState(false);
  useEffect(() => {
    const on = (v: number) => setGlassOn((p) => (v > 0.02) !== p ? v > 0.02 : p);
    return lift.on('change', on);
  }, [lift]);

  const S = map ? Math.max(map.w, map.h) * 0.9 : 1;
  const backdrop = useMemo(() => {
    if (mode === 'off') return 'none';
    if (mode === 'full' && map) return `url(#${id}) saturate(1.35)`;
    return 'blur(5px) saturate(1.5)';
  }, [mode, map, id]);

  const borderRadius = shape === 'pill' ? 999 : radius;

  return (
    <motion.div
      ref={rootRef}
      aria-hidden="true"
      className="lq"
      style={{ x, y, width: w, height: h, scaleX, scaleY, opacity: presence, borderRadius }}
    >
      <motion.div className="lq__idle" style={{ opacity: idleOpacity }} />
      {mode !== 'off' && glassOn && (
        <>
          <motion.div
            className="lq__glass"
            style={{ opacity: glassOpacity, backdropFilter: backdrop, WebkitBackdropFilter: backdrop }}
          />
          <motion.div className="lq__rim" style={{ opacity: glassOpacity }} />
        </>
      )}
      {mode === 'full' && map && (
        <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
          <filter
            id={id}
            colorInterpolationFilters="sRGB"
            filterUnits="userSpaceOnUse"
            x="0" y="0" width={map.w} height={map.h}
          >
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="m" />
            {/* three displacements, one per channel, give the chromatic rim */}
            <feDisplacementMap in="SourceGraphic" in2="m" scale={S * 1.06} xChannelSelector="R" yChannelSelector="G" result="dr" />
            <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feDisplacementMap in="SourceGraphic" in2="m" scale={S} xChannelSelector="R" yChannelSelector="G" result="dg" />
            <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feDisplacementMap in="SourceGraphic" in2="m" scale={S * 0.94} xChannelSelector="R" yChannelSelector="G" result="db" />
            <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
        </svg>
      )}
    </motion.div>
  );
});

export default LiquidLens;

/** Rubber band: past the ends the lens follows at 30% of the finger. */
export function rubber(v: number, lo: number, hi: number): number {
  if (v < lo) return lo + (v - lo) * 0.3;
  if (v > hi) return hi + (v - hi) * 0.3;
  return v;
}
