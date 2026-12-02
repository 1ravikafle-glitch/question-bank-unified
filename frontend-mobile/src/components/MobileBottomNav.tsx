import { NavLink, useNavigate, useLocation, matchPath } from 'react-router-dom';
import { useContext, useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { useTheme, type ThemeMode } from '@/context/ThemeContext';
import LiquidLens, { lensQuality, rubber, type LensHandle } from '@/components/glass/LiquidLens';
import { useLang } from '@/context/LanguageContext';
import { useSound } from '@/context/SoundContext';
import { gisHref, openGisStudio } from '@/components/DesktopSidebar';
import { authMe, authUpdateEmail, authSendVerification, authConfirmEmail } from '@/services/api';
import { isAdmin } from '@/config/admin';
import { prefetchFor } from '@/utils/routePrewarm';
import toast from 'react-hot-toast';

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

/* One row in the More sheet.

   Six near-identical button blocks used to live inline here, each repeating
   the same padding, radius, icon column and chevron; adding more destinations
   meant copying that block again. One component keeps the rows honest and
   makes the sheet a list to read rather than a wall to scan. */
function SheetRow({
  icon,
  label,
  onClick,
  tone = 'plain',
  last = false,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  /** 'plain' matches the old rows; 'accent' is for primary destinations. */
  tone?: 'plain' | 'accent' | 'danger';
  last?: boolean;
}) {
  const bg =
    tone === 'accent'
      ? 'hsl(var(--primary) / 0.08)'
      : tone === 'danger'
        ? 'transparent'
        : 'hsl(var(--muted))';
  return (
    <div className="p-3" style={last ? { paddingBottom: 0 } : undefined}>
      <button
        type="button"
        onClick={onClick}
        className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[15px] font-semibold transition-all active:scale-[0.97]"
        style={{
          color:
            tone === 'danger'
              ? 'hsl(var(--destructive))'
              : tone === 'accent'
                ? 'hsl(var(--primary))'
                : 'hsl(var(--foreground))',
          background: bg,
          ...(tone === 'accent'
            ? { border: '1px dashed hsl(var(--primary) / 0.45)' }
            : {}),
        }}
      >
        <span aria-hidden="true" style={{ fontSize: '1.1rem' }} className="w-8 flex-shrink-0 text-center">
          {icon}
        </span>
        <span className="flex-1 text-left">{label}</span>
        {tone !== 'danger' && (
          <span style={{ fontSize: '11px', opacity: 0.6 }}>&#8594;</span>
        )}
      </button>
    </div>
  );
}

/* `tone` mirrors the desktop sidebar's three groups so the mobile bar and the
   desktop rail agree about which section you are in: Study = moss,
   Review = sky, System = violet. */
type Tone = 'study' | 'review' | 'system';

const navItems: { to: string; label: string; end: boolean; tone: Tone; icon: React.ReactNode }[] = [
  { to: '/', label: 'nav.home', end: true, tone: 'study', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  )},
  { to: '/quiz', label: 'nav.practice', end: false, tone: 'study', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
  )},
  { to: '/questions', label: 'nav.questions', end: false, tone: 'study', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
  )},
  { to: '/results', label: 'nav.results', end: false, tone: 'review', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
  )},
  { to: '/progress', label: 'nav.progress', end: false, tone: 'review', icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  )},
];

const MobileBottomNav: React.FC = () => {
  const navigate = useNavigate();
  const { logout, userId } = useContext(AuthContext);

  /** Close the sheet and navigate. Every row used to repeat this pair. */
  const go = useCallback(
    (to: string) => {
      haptic(8);
      setShowSheet(false);
      navigate(to);
    },
    [navigate]
  );
  const { mode, setMode } = useTheme();
  const { lang, setLang, t } = useLang();
  const { enabled: sfxEnabled, toggle: toggleSfx } = useSound();
  const [showSheet, setShowSheet] = useState(false);
  const reducedMotion = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef(0);
  const dragCurrentY = useRef(0);

  /* Email is optional at signup; this is where it gets added afterwards. */
  const [email, setEmail] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState('');
  // The address is the identity now, so this row carries the verification step
  // too: unverified, the account has no member ID and a reset depends on luck.
  const [emailUser, setEmailUser] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [showVerify, setShowVerify] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);
  const [showEmailEdit, setShowEmailEdit] = useState(false);

  useEffect(() => {
    if (!showSheet) return;
    authMe()
      .then((m) => {
        setEmail(m.email);
        setEmailDraft(m.email || '');
        setEmailUser(m.username);
        setEmailVerified(!!m.email_verified);
      })
      .catch(() => {});
  }, [showSheet]);

  const saveEmail = useCallback(async () => {
    const next = emailDraft.trim();
    if (next && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(next)) {
      toast.error('That does not look like an email address.');
      return;
    }
    setEmailBusy(true);
    try {
      const r = await authUpdateEmail(next);
      setEmail(r.email);
      setEmailDraft(r.email || '');
      setShowEmailEdit(false);
      // A changed address is unverified until a code arrives, so drop straight
      // into the confirm step instead of implying it still counts.
      setEmailVerified(!!r.email_verified);
      setShowVerify(!!r.email && !r.email_verified);
      setVerifyCode('');
      toast.success(r.email ? 'Email saved - confirm it to finish' : 'Email removed', { duration: 2600 });
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || 'Could not save the email.');
    } finally {
      setEmailBusy(false);
    }
  }, [emailDraft]);

  const sendVerifyCode = useCallback(async () => {
    setVerifyNotice('');
    haptic(8);
    try {
      const r = await authSendVerification(emailUser);
      if (!r.sent) setVerifyNotice('Email delivery is not working on this server, so no code was sent.');
    } catch (e: any) {
      setVerifyNotice(e?.response?.data?.detail || 'Could not send a code.');
    }
  }, [emailUser]);

  const confirmEmail = useCallback(async () => {
    setVerifyNotice('');
    haptic(8);
    try {
      const r = await authConfirmEmail(emailUser, verifyCode.trim().toUpperCase());
      setEmailVerified(true);
      setShowVerify(false);
      setVerifyCode('');
      toast.success(r.user_id ? `Verified. Member ID ${r.user_id}` : 'Verified', { duration: 2400 });
    } catch (e: any) {
      setVerifyNotice(e?.response?.data?.detail || 'That code is not correct.');
    }
  }, [emailUser, verifyCode]);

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
            className="absolute bottom-0 left-0 right-0 flex flex-col"
            style={{
              background: 'hsl(var(--card))',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              animation: reducedMotion ? 'none' : 'sheetSlideUp 380ms cubic-bezier(0.32, 0.72, 0, 1) forwards',
              transform: reducedMotion ? 'none' : undefined,
              boxShadow: '0 -8px 40px rgba(0,0,0,0.12)',
              /* Half the screen, never all of it: the sheet used to grow with
                 its content until it covered the page and hid the scrim, so
                 there was nothing left to tap to get out. */
              maxHeight: 'min(62vh, 560px)',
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

            {/* Sheet title + close */}
            <div
              className="px-5 pb-3 flex items-center gap-3"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'hsl(var(--foreground))',
              }}
            >
              <span style={{ fontSize: '1.125rem', fontWeight: 'var(--font-weight-semibold)', flex: 1 }}>
                Settings
              </span>
              <button
                type="button"
                onClick={() => { haptic(8); setShowSheet(false); }}
                aria-label="Close settings"
                className="flex items-center justify-center"
                style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'hsl(var(--muted))',
                  color: 'hsl(var(--muted-foreground))',
                  border: 'none', cursor: 'pointer', flexShrink: 0,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Divider */}
            <div className="h-px mx-5" style={{ background: 'hsl(var(--border))' }} />

            {/* Scrollable body */}
            <div style={{ overflowY: 'auto', WebkitOverflowScrolling: 'touch', flex: '1 1 auto', minHeight: 0 }}>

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

              {/* Language */}
              <button
                onClick={() => { haptic(8); setLang(lang === 'ne' ? 'en' : 'ne'); }}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[15px] font-medium transition-all active:scale-[0.97]"
                style={{ color: 'hsl(var(--foreground))' }}
              >
                <span className="text-xl w-8 text-center">🌐</span>
                <span className="flex-1 text-left">{t('language')}</span>
                <span
                  className="text-sm px-2.5 py-1 rounded-full"
                  style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--muted-foreground))', fontSize: '0.8125rem' }}
                >
                  {lang === 'ne' ? 'नेपाली' : 'English'}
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

              {/* Recovery email — optional at signup, added here */}
              <div
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl"
                style={{ background: 'hsl(var(--muted) / 0.5)' }}
              >
                <span className="text-xl w-8 text-center">✉️</span>
                <span
                  className="flex-1 text-left"
                  style={{ fontSize: 15, fontWeight: 600, color: 'hsl(var(--foreground))', minWidth: 0 }}
                >
                  {showEmailEdit ? (
                    <input
                      type="email"
                      value={emailDraft}
                      onChange={(e) => setEmailDraft(e.target.value)}
                      placeholder="you@gmail.com"
                      autoComplete="email"
                      aria-label="Recovery email"
                      autoFocus
                      onKeyDown={(e) => { if (e.key === 'Enter') saveEmail(); if (e.key === 'Escape') setShowEmailEdit(false); }}
                      style={{
                        width: '100%', padding: '8px 10px', borderRadius: 10,
                        border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))',
                        color: 'hsl(var(--foreground))', fontSize: 14, fontFamily: 'inherit',
                      }}
                    />
                  ) : (
                    <span style={{ display: 'block', minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: 'hsl(var(--muted-foreground))' }}>
                        Gmail address
                        {email && (emailVerified ? ' · verified' : ' · not confirmed')}
                      </span>
                      <span style={{ display: 'block', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {email || 'Not added yet'}
                      </span>
                    </span>
                  )}
                </span>
                {showEmailEdit ? (
                  <span style={{ display: 'inline-flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => { haptic(8); setShowEmailEdit(false); setEmailDraft(email || ''); }}
                      aria-label="Cancel"
                      style={{ padding: '7px 11px', borderRadius: 999, border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--muted-foreground))', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                    <button
                      type="button"
                      onClick={() => { haptic(8); saveEmail(); }}
                      disabled={emailBusy}
                      aria-label="Save email"
                      style={{ padding: '7px 13px', borderRadius: 999, border: 'none', background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontSize: 13, fontWeight: 700, cursor: 'pointer', opacity: emailBusy ? 0.7 : 1 }}
                    >
                      {emailBusy ? '…' : 'Save'}
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => { haptic(8); setShowEmailEdit(true); }}
                    className="text-sm px-2.5 py-1 rounded-full"
                    style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--muted-foreground))', fontSize: '0.8125rem', border: 'none', cursor: 'pointer', flexShrink: 0 }}
                  >
                    {email ? 'Change' : 'Add'}
                  </button>
                )}
              </div>

              {/* Confirm the address. Only a verified address earns the member ID,
                  and it is what makes a reset code reachable at all. */}
              {email && !emailVerified && (showVerify || verifyCode || verifyNotice) && (
                <div
                  className="w-full flex flex-col gap-2 px-4 py-3.5 rounded-2xl"
                  style={{ background: 'hsl(var(--muted) / 0.5)' }}
                >
                  <span style={{ fontSize: 12.5, color: 'hsl(var(--muted-foreground))' }}>
                    Enter the code we emailed to finish setting up your account.
                  </span>
                  <div className="flex gap-2">
                    <input
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value)}
                      placeholder="Verification code"
                      aria-label="Verification code"
                      inputMode="text"
                      maxLength={12}
                      autoComplete="one-time-code"
                      onKeyDown={(e) => { if (e.key === 'Enter') confirmEmail(); }}
                      style={{
                        flex: 1, minWidth: 0, padding: '8px 10px', borderRadius: 10,
                        border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))',
                        color: 'hsl(var(--foreground))', fontSize: 14,
                        fontFamily: 'var(--font-mono)', letterSpacing: '0.2em', textTransform: 'uppercase',
                      }}
                    />
                    <button
                      type="button"
                      onClick={confirmEmail}
                      disabled={verifyCode.trim().length < 4}
                      style={{ padding: '8px 14px', borderRadius: 999, border: 'none', background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontSize: 13, fontWeight: 700, cursor: 'pointer', opacity: verifyCode.trim().length < 4 ? 0.6 : 1 }}
                    >
                      Confirm
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={sendVerifyCode}
                    style={{ alignSelf: 'flex-start', padding: '0', border: 'none', background: 'none', color: 'hsl(var(--primary))', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
                  >
                    Send a new code
                  </button>
                  {verifyNotice && (
                    <span role="alert" style={{ fontSize: 12.5, color: 'hsl(var(--destructive))' }}>
                      {verifyNotice}
                    </span>
                  )}
                </div>
              )}
              {email && !emailVerified && !showVerify && !verifyCode && !verifyNotice && (
                <button
                  type="button"
                  onClick={() => { haptic(8); setShowVerify(true); sendVerifyCode(); }}
                  className="w-full text-sm px-3 py-2.5 rounded-2xl"
                  style={{ background: 'hsl(var(--muted) / 0.5)', color: 'hsl(var(--foreground))', fontSize: 13, fontWeight: 600, border: '1px solid hsl(var(--border))', cursor: 'pointer' }}
                >
                  Confirm this address to get your member ID
                </button>
              )}
            </div>

            {/* Divider */}
            <div className="h-px mx-5" style={{ background: 'hsl(var(--border))' }} />

            {/* Apps — Elfak GIS Studio (separate service, opens in a new tab) */}
            <div className="p-3">
              <a
                href={gisHref()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault();
                  haptic(8);
                  setShowSheet(false);
                  void openGisStudio();
                }}
                className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-[15px] font-semibold transition-all active:scale-[0.97]"
                style={{
                  color: 'hsl(var(--primary))',
                  background: 'hsl(var(--primary) / 0.08)',
                  border: '1px dashed hsl(var(--primary) / 0.45)',
                  textDecoration: 'none',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-8 flex-shrink-0">
                  <path d="M1 6l8-3 8 3 8-3v15l-8 3-8-3-8 3z" />
                  <path d="M9 3v15M15 6v15" />
                </svg>
                <span className="flex-1 text-left">GIS Studio</span>
                <span style={{ fontSize: '11px', opacity: 0.6 }}>&#8599;</span>
              </a>
            </div>

            <SheetRow icon="📝" label={t('nav.mock')} onClick={() => go('/mock')} />
            {/* Wrong Questions had no mobile entry point at all: the route
                existed, but nothing in the sheet or the tab bar linked to it. */}
            <SheetRow icon="🔄" label={t('nav.wrong')} onClick={() => go('/quiz/practice-wrong')} />
            <SheetRow icon="🔖" label={t('nav.bookmarks')} tone="accent" onClick={() => go('/bookmarks')} />
            <SheetRow icon="📝" label={t('nav.notes')} tone="accent" onClick={() => go('/notes')} />
            {/* About is public and was only reachable by typing the URL on mobile. */}
            <SheetRow icon="ℹ️" label={t('nav.about')} onClick={() => go('/about')} />
            <SheetRow icon="📤" label={t('nav.contribute')} onClick={() => go('/contribute')} />
            <SheetRow icon="💬" label="Feedback" onClick={() => go('/feedback')} />
            {/* Admin, gated exactly like the desktop sidebar's adminOnly item. */}
            {isAdmin(userId) && (
              <SheetRow icon="⚙️" label={t('nav.admin')} tone="accent" onClick={() => go('/admin')} />
            )}

            {/* Divider */}
            <div className="h-px mx-5" style={{ background: 'hsl(var(--border))' }} />

            {/* Logout, then Settings last: the sheet is titled "Settings" and
                the final thing in it now actually opens one. */}
            <SheetRow icon="🚪" label="Log out" tone="danger" onClick={handleLogout} />
            <SheetRow icon="⚙️" label={t('nav.settings')} onClick={() => go('/settings')} last />
            </div>
            {/* Safe area bottom padding */}
            <div style={{ height: 'env(safe-area-inset-bottom, 0px)', flexShrink: 0 }} />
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
            /* A phone has no hover, so pointer intent comes from touch-down
               and from the focus a keyboard/switch user gets. Both fire before
               the tap completes, which is the same lead time the desktop
               sidebar gets from a mouse. Prefetch only: the snapshot wins if it
               is already there. */
            onPointerDown={() => { void prefetchFor(item.to); }}
            onFocus={() => { void prefetchFor(item.to); }}
            className="mobile-tab flex-1 flex flex-col items-center justify-center py-1.5 relative"
            style={({ isActive }) => ({
              color: (scrubIdx !== null ? scrubIdx === idx : isActive) ? `hsl(var(--tone-${item.tone}))` : inactiveColor,
              transition: 'transform 80ms ease-out, color 150ms ease',
            })}
          >
            {({ isActive }) => (
              <>
                <span
                  className="mobile-tab__pill flex-shrink-0"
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
                <span style={{ fontSize: '9px', fontWeight: 600, marginTop: 2, letterSpacing: '0.02em' }}>{t(item.label)}</span>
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
          <span style={{ fontSize: '9px', fontWeight: 600, marginTop: 2, letterSpacing: '0.02em' }}>{t('nav.more')}</span>
        </button>
        <LiquidLens ref={lensRef} axis="x" shape="pill" liftScale={0.24} quality={quality} reduced={reducedMotion} />
      </nav>
    </>
  );
};

export default MobileBottomNav;
