import { NavLink, useNavigate, useLocation, matchPath } from 'react-router-dom';
import { useContext, useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { useTheme, type ThemeMode } from '@/context/ThemeContext';
import LiquidLens, { lensQuality, rubber, type LensHandle } from '@/components/glass/LiquidLens';
import { useSound } from '@/context/SoundContext';

/* ── Haptic feedback ─────────────────────────────────────────── */
function haptic(ms = 10) {
  try { navigator.vibrate?.(ms); } catch {}
}

/* ── Reduced motion check ────────────────────────────────────── */
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

/* `tone` mirrors DesktopSidebar's three groups so this bar (shown when the
   viewport is too narrow for the rail) and the rail agree about which section
   you are in: Study = moss, Review = sky, System = violet. */
type Tone = 'study' | 'review' | 'system';

const navItems: { to: string; label: string; end: boolean; tone: Tone; icon: React.ReactNode }[] = [
  { to: '/', label: 'Home', end: true, tone: 'study', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  )},
  { to: '/quiz', label: 'Practice', end: false, tone: 'study', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
  )},
  { to: '/questions', label: 'Questions', end: false, tone: 'study', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
  )},
  { to: '/results', label: 'Results', end: false, tone: 'review', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
  )},
  { to: '/progress', label: 'Progress', end: false, tone: 'review', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  )},
];

const MobileBottomNav: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  const { mode, setMode } = useTheme();
  const { enabled: sfxEnabled, toggle: toggleSfx } = useSound();
  const [showSheet, setShowSheet] = useState(false);
  const reducedMotion = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef(0);
  const dragCurrentY = useRef(0);

  const cycleTheme = useCallback(() => {
    haptic(8);
    const next: ThemeMode = mode === 'light' ? 'dark' : mode === 'dark' ? 'auto' : 'light';
    setMode(next);
  }, [mode, setMode]);

  const handleLogout = useCallback(() => {
    haptic(15);
    logout();
    navigate('/login');
    setShowSheet(false);
  }, [logout, navigate]);

  /* ── Sheet drag-to-dismiss ──────────────────────────────────── */
  const onDragStart = useCallback((e: React.TouchEvent | React.PointerEvent) => {
    const y = 'touches' in e ? e.touches[0].clientY : e.clientY;
    dragStartY.current = y;
    dragCurrentY.current = y;
    if (sheetRef.current) sheetRef.current.style.transition = 'none';
  }, []);

  const onDragMove = useCallback((e: React.TouchEvent | React.PointerEvent) => {
    if (!sheetRef.current) return;
    const y = 'touches' in e ? e.touches[0].clientY : e.clientY;
    dragCurrentY.current = y;
    const dy = Math.max(0, y - dragStartY.current);
    sheetRef.current.style.transform = `translateY(${dy}px)`;
  }, []);

  const onDragEnd = useCallback(() => {
    if (!sheetRef.current) return;
    const dy = dragCurrentY.current - dragStartY.current;
    if (dy > 100) {
      /* dismiss — animate off-screen then close */
      sheetRef.current.style.transition = 'transform 280ms cubic-bezier(0.32, 0.72, 0, 1)';
      sheetRef.current.style.transform = 'translateY(100%)';
      setTimeout(() => setShowSheet(false), 280);
    } else {
      /* snap back */
      sheetRef.current.style.transition = 'transform 350ms cubic-bezier(0.32, 0.72, 0, 1)';
      sheetRef.current.style.transform = 'translateY(0)';
    }
  }, []);

  /* ── Lock body scroll when sheet is open ────────────────────── */
  useEffect(() => {
    if (showSheet) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [showSheet]);

  /* ── Liquid lens ─────────────────────────────────────────────
     One lens slides under the selected tab on a spring. Pressing the bar
     lifts it into glass; dragging scrubs it between tabs (rubber band at the
     ends); letting go snaps to the nearest tab and navigates. */
  const navRef = useRef<HTMLElement>(null);
  const lensRef = useRef<LensHandle>(null);
  const location = useLocation();
  const tabCount = navItems.length + 1; // + More
  const activeIdx = showSheet
    ? navItems.length
    : navItems.findIndex((i) => !!matchPath({ path: i.to, end: i.end }, location.pathname));
  const [scrubIdx, setScrubIdx] = useState<number | null>(null);
  const scrubIdxRef = useRef<number | null>(null);
  const scrub = useRef<{ x0: number; lens0: number; moved: boolean; id: number; idx: number } | null>(null);
  const suppressClick = useRef(false);
  const dropTimer = useRef<number | undefined>(undefined);
  const quality = useRef(lensQuality()).current;

  const rectFor = useCallback((idx: number) => {
    const el = navRef.current?.querySelector<HTMLElement>(`[data-tab="${idx}"]`);
    if (!el) return null;
    return { x: el.offsetLeft + 4, y: el.offsetTop + 3, w: el.offsetWidth - 8, h: el.offsetHeight - 6 };
  }, []);
  const toneFor = (idx: number) =>
    idx >= 0 && idx < navItems.length ? `var(--tone-${navItems[idx].tone})` : 'var(--tone-system)';
  const dropLift = (delay: number) => {
    window.clearTimeout(dropTimer.current);
    dropTimer.current = window.setTimeout(() => lensRef.current?.lift.set(0), delay);
  };
  const selectIdx = (idx: number) => {
    haptic(8);
    if (idx === navItems.length) { setShowSheet(true); }
    else { setShowSheet(false); navigate(navItems[idx].to); }
    const r = rectFor(idx);
    if (r) { lensRef.current?.setTone(toneFor(idx)); lensRef.current?.setTarget(r); }
  };
  const tabAt = (clientX: number) => {
    const nav = navRef.current; if (!nav) return 0;
    const b = nav.getBoundingClientRect();
    return Math.max(0, Math.min(tabCount - 1, Math.floor(((clientX - b.left) / b.width) * tabCount)));
  };

  useLayoutEffect(() => {
    if (scrub.current) return;
    if (activeIdx < 0) { lensRef.current?.hide(); return; }
    const r = rectFor(activeIdx);
    if (r) { lensRef.current?.setTone(toneFor(activeIdx)); lensRef.current?.setTarget(r); }
  }, [activeIdx, rectFor]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (scrub.current || activeIdx < 0) return;
      const r = rectFor(activeIdx);
      if (r) lensRef.current?.setTarget(r, { instant: true });
    });
    ro.observe(nav);
    return () => ro.disconnect();
  }, [activeIdx, rectFor]);

  const onNavPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    window.clearTimeout(dropTimer.current);
    const idx = activeIdx >= 0 ? activeIdx : tabAt(e.clientX);
    const r = rectFor(idx);
    if (!r) return;
    if (activeIdx < 0) { lensRef.current?.setTone(toneFor(idx)); lensRef.current?.setTarget(r); }
    scrub.current = { x0: e.clientX, lens0: r.x, moved: false, id: e.pointerId, idx };
    scrubIdxRef.current = null;
    lensRef.current?.lift.set(1);
  };
  const onNavPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const s = scrub.current;
    if (!s) return;
    const dx = e.clientX - s.x0;
    if (!s.moved && Math.abs(dx) > 7) {
      s.moved = true;
      try { navRef.current?.setPointerCapture(s.id); } catch { /* touch already captured */ }
      haptic(4);
    }
    if (!s.moved) return;
    const first = rectFor(0), last = rectFor(tabCount - 1), cur = rectFor(s.idx);
    if (!first || !last || !cur) return;
    const x = rubber(s.lens0 + dx, first.x, last.x);
    lensRef.current?.setTarget({ ...cur, x });
    const pitch = tabCount > 1 ? (last.x - first.x) / (tabCount - 1) : 1;
    const idx = Math.max(0, Math.min(tabCount - 1, Math.round((x - first.x) / pitch)));
    if (idx !== scrubIdxRef.current) {
      scrubIdxRef.current = idx;
      setScrubIdx(idx);
      lensRef.current?.setTone(toneFor(idx));
      haptic(3);
    }
  };
  const onNavPointerEnd = () => {
    const s = scrub.current;
    scrub.current = null;
    if (!s) return;
    if (s.moved) {
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 80);
      const idx = scrubIdxRef.current ?? s.idx;
      scrubIdxRef.current = null;
      setScrubIdx(null);
      selectIdx(idx);
      dropLift(140);
    } else {
      dropLift(170); // keep it lifted while a tap's route change moves it
    }
  };

  const inactiveColor = 'hsl(var(--muted-foreground))';
  /* Settings/More belongs to the System group, so it wears violet here too. */
  const settingsActive = 'hsl(var(--tone-system))';

  return (
    <>
      {/* ── Bottom Sheet (Apple iOS style) ────────────────────── */}
      {showSheet && (
        <div
          className="lg:hidden fixed inset-0 z-[60]"
          onClick={() => {
            /* animate backdrop out */
            const backdrop = document.getElementById('sheet-backdrop');
            if (backdrop) {
              backdrop.style.transition = 'opacity 250ms ease';
              backdrop.style.opacity = '0';
            }
            /* animate sheet down */
            if (sheetRef.current) {
              sheetRef.current.style.transition = 'transform 320ms cubic-bezier(0.32, 0.72, 0, 1)';
              sheetRef.current.style.transform = 'translateY(100%)';
            }
            setTimeout(() => setShowSheet(false), 320);
          }}
        >
          {/* Scrim */}
          <div
            id="sheet-backdrop"
            className="absolute inset-0"
            style={{
              background: 'rgba(0,0,0,0.35)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              transition: reducedMotion ? 'opacity 200ms ease' : undefined,
            }}
          />

          {/* Sheet panel */}
          <div
            ref={sheetRef}
            className="absolute bottom-0 left-0 right-0"
            style={{
              background: 'hsl(var(--card))',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              animation: reducedMotion ? 'none' : 'sheetSlideUp 380ms cubic-bezier(0.32, 0.72, 0, 1) forwards',
              transform: reducedMotion ? 'none' : undefined,
              boxShadow: '0 -8px 40px rgba(0,0,0,0.12)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle */}
            <div
              className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing"
              onTouchStart={onDragStart}
              onTouchMove={onDragMove}
              onTouchEnd={onDragEnd}
              onPointerDown={onDragStart}
              onPointerMove={onDragMove}
              onPointerUp={onDragEnd}
            >
              <div
                style={{
                  width: 36,
                  height: 5,
                  borderRadius: 3,
                  background: 'hsl(var(--muted-foreground) / 0.3)',
                }}
              />
            </div>

            {/* Sheet title */}
            <div
              className="px-5 pb-3"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.125rem',
                fontWeight: 'var(--font-weight-semibold)',
                color: 'hsl(var(--foreground))',
              }}
            >
              Settings
            </div>

            {/* Divider */}
            <div className="h-px mx-5" style={{ background: 'hsl(var(--border))' }} />

            {/* Options */}
            <div className="p-3">
              {/* Theme toggle */}
              <button
                onClick={() => { haptic(8); cycleTheme(); }}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[15px] font-medium transition-all active:scale-[0.97]"
                style={{
                  color: 'hsl(var(--foreground))',
                  transition: 'transform 80ms ease-out, background 150ms ease',
                }}
              >
                <span className="text-xl w-8 text-center">{mode === 'dark' ? '🌙' : mode === 'light' ? '☀️' : '💻'}</span>
                <span className="flex-1 text-left">Theme</span>
                <span
                  className="text-sm px-2.5 py-1 rounded-full"
                  style={{
                    background: 'hsl(var(--muted))',
                    color: 'hsl(var(--muted-foreground))',
                    fontSize: '0.8125rem',
                  }}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </span>
              </button>

              {/* Sound toggle */}
              <button
                onClick={() => { haptic(8); toggleSfx(); }}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[15px] font-medium transition-all active:scale-[0.97]"
                style={{
                  color: 'hsl(var(--foreground))',
                  transition: 'transform 80ms ease-out, background 150ms ease',
                }}
              >
                <span className="text-xl w-8 text-center">{sfxEnabled ? '🔊' : '🔇'}</span>
                <span className="flex-1 text-left">Sound</span>
                <span
                  className="text-sm px-2.5 py-1 rounded-full"
                  style={{
                    background: sfxEnabled ? 'hsl(var(--primary) / 0.14)' : 'hsl(var(--muted))',
                    color: sfxEnabled ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
                    fontSize: '0.8125rem',
                  }}
                >
                  {sfxEnabled ? 'On' : 'Off'}
                </span>
              </button>
            </div>

            {/* Divider */}
            <div className="h-px mx-5" style={{ background: 'hsl(var(--border))' }} />

            {/* Logout */}
            <div className="p-3">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[15px] font-medium transition-all active:scale-[0.97]"
                style={{
                  color: 'hsl(var(--destructive))',
                  transition: 'transform 80ms ease-out, background 150ms ease',
                }}
              >
                <span className="text-xl w-8 text-center">🚪</span>
                <span className="flex-1 text-left">Log out</span>
              </button>
            </div>

            {/* Safe area bottom padding */}
            <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
          </div>
        </div>
      )}

      {/* ── Bottom navigation bar — Apple glass material ──────── */}
      <nav
        ref={navRef}
        onPointerDown={onNavPointerDown}
        onPointerMove={onNavPointerMove}
        onPointerUp={onNavPointerEnd}
        onPointerCancel={onNavPointerEnd}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex items-stretch"
        style={{
          touchAction: 'pan-y',
          background: 'var(--nav-glass-bg)',
          backdropFilter: 'var(--nav-glass-blur)',
          WebkitBackdropFilter: 'var(--nav-glass-blur)',
          borderTop: '0.5px solid var(--nav-glass-border)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          minHeight: '56px',
        }}
        aria-label="Mobile navigation"
      >
        {navItems.map((item, idx) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            data-tab={idx}
            onClick={(e) => { if (suppressClick.current) { e.preventDefault(); return; } haptic(8); }}
            className="flex-1 flex flex-col items-center justify-center py-1.5 relative"
            style={({ isActive }) => ({
              color: (scrubIdx !== null ? scrubIdx === idx : isActive) ? `hsl(var(--tone-${item.tone}))` : inactiveColor,
              transition: 'transform 80ms ease-out, color 150ms ease',
            })}
          >
            {({ isActive }) => (
              <>
                <span
                  className="flex-shrink-0"
                  style={{
                    transform: (scrubIdx !== null ? scrubIdx === idx : isActive) ? 'scale(1.1)' : 'scale(1)',
                    transition:
                      'transform 250ms cubic-bezier(0.32, 0.72, 0, 1), background-color 180ms ease',
                    /* Padding is constant so toggling the pill cannot reflow the bar. */
                    padding: '3px 11px',
                    borderRadius: 13,
                    background: 'transparent',
                  }}
                >
                  {item.icon}
                </span>
                <span style={{ fontSize: '9px', fontWeight: 600, marginTop: 2, letterSpacing: '0.02em' }}>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}

        {/* Settings / More button */}
        <button
          data-tab={navItems.length}
          onClick={() => { if (suppressClick.current) return; haptic(8); setShowSheet(!showSheet); }}
          className="flex-1 flex flex-col items-center justify-center py-1.5"
          style={{
            color: (scrubIdx !== null ? scrubIdx === navItems.length : showSheet) ? settingsActive : inactiveColor,
            transition: 'transform 80ms ease-out, color 150ms ease',
          }}
          aria-label="Settings"
        >
          <span className="flex-shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </span>
          <span style={{ fontSize: '9px', fontWeight: 600, marginTop: 2, letterSpacing: '0.02em' }}>More</span>
        </button>
        <LiquidLens ref={lensRef} axis="x" shape="pill" liftScale={0.24} quality={quality} reduced={reducedMotion} />
      </nav>
    </>
  );
};

export default MobileBottomNav;
