import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

/**
 * Router basename for this app.
 *
 * The two apps are served from one origin under their own prefixes (`/desktop/`
 * and `/mobile/`), and every route in this file is written as a bare path such
 * as `/questions`. Without a basename the router compared the full URL - so
 * `/desktop/questions` matched nothing, fell through to the `*` catch-all, and
 * redirected to `/`. The effect was that every deep link, on both apps, landed
 * on the home page: bookmarks, shared links, a refresh on any route, and every
 * offline navigation.
 *
 * `import.meta.env.BASE_URL` is Vite's own `base` setting - the same value the
 * build uses for asset URLs and the one already correct for this. It is `/` in
 * dev, so the basename is empty there and local routing is unchanged.
 */
const BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, '');

import React, { useState, useEffect, useRef, Suspense, useCallback, useMemo } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useDisplayHz, hzDuration } from '@/utils/displayHz';
import { routeRank } from '@/utils/routeDirection';
import { Toaster, toast } from 'react-hot-toast';
// Route screens load lazily so first paint only downloads Login + shell.
// Vendor libs ride in their own long-cached chunks (see vite.config.ts).
const QuestionList = React.lazy(() => import('./components/QuestionList'));
const QuestionsBank = React.lazy(() => import('./components/QuestionsBank'));
const Bookmarks = React.lazy(() => import('./components/Bookmarks'));
const Notes = React.lazy(() => import('./components/Notes'));
const QuestionDetail = React.lazy(() => import('./components/QuestionDetail'));
const QuizTaker = React.lazy(() => import('./components/QuizTaker'));
const MockExam = React.lazy(() => import('./components/MockExam'));
const Contribute = React.lazy(() => import('./components/Contribute'));
const ResultsScreen = React.lazy(() => import('./components/ResultsScreen'));
const ProgressTracker = React.lazy(() => import('./components/ProgressTracker'));
const AdminUpload = React.lazy(() => import('./components/AdminUpload'));
const Settings = React.lazy(() => import('./components/Settings'));
const Login = React.lazy(() => import('./components/Login'));
const About = React.lazy(() => import('./components/About'));
const PrivacyPolicy = React.lazy(() => import('./components/PrivacyPolicy'));
const TermsOfService = React.lazy(() => import('./components/TermsOfService'));
const CookiePolicy = React.lazy(() => import('./components/CookiePolicy'));
const FeedbackPage = React.lazy(() => import('./components/FeedbackPage'));
import Header from './components/Header';
import RouteSkeleton from './components/RouteSkeleton';
import DesktopSidebar from './components/DesktopSidebar';
import MobileBottomNav from './components/MobileBottomNav';
import OfflineBanner from './components/OfflineBanner';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import { clearAllPages, setSnapshotOwner } from '@/utils/pageStore';
import { AuthContext } from './context/AuthContext';
import { authLogin } from './services/api';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { SoundProvider } from './context/SoundContext';
import { isAdmin } from './config/admin';

/** Every route change starts at the top — never resume mid-page scroll. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } catch {
      window.scrollTo(0, 0);
    }
    // Belt and suspenders: some browsers keep scroll on documentElement/body
    // when overflow-x is constrained.
    try {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch {}
  }, [pathname]);
  return null;
}

function warmBankOnce() {
  try {
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      import('@/utils/bankStore').then(async (m) => {
        if (m.bankSize() > 0) return;
        const api = await import('./services/api');
        await m.ensureBank(
          (skip, limit) => api.fetchQuestions({ skip, limit }),
          () => api.fetchQuestionsCount().then((r) => r.count)
        ).catch(() => {});
      }).catch(() => {});
    };
    if ('requestIdleCallback' in window) (window as any).requestIdleCallback(run, { timeout: 8000 });
    else setTimeout(run, 2500);
  } catch { /* warmup is advisory */ }
}


/* Route change transition: a quick push-fade, Apple-style. Transform and
   opacity only so the compositor carries every frame at 60fps+; content
   cross-fades while sliding 12px, fast enough to read as instant (180ms at
   60Hz, scaled down on faster panels). Skipped entirely under
   prefers-reduced-motion via the app MotionConfig, and skipped for quiz/exam
   routes where any motion during a timed paper would be a distraction. */
/* Left-to-right order of the nav; pages slide the way the lens travels. */
const NAV_ORDER = ['/', '/quiz', '/mock', '/questions', '/quiz/practice-wrong', '/results', '/progress', '/bookmarks', '/notes', '/contribute', '/admin', '/about', '/settings'] as const;

const routeVariants = {
  initial: (d: number) => ({ opacity: 0, x: 26 * d, scale: 0.995 }),
  animate: { opacity: 1, x: 0, scale: 1 },
  exit: (d: number) => ({ opacity: 0, x: -18 * d, scale: 0.998 }),
};

function RouteTransition({ pathname, children }: { pathname: string; children: React.ReactNode }) {
  const hz = useDisplayHz();
  const exam = pathname.startsWith('/quiz') || pathname.startsWith('/mock');
  const rank = routeRank(pathname, NAV_ORDER);
  const prevRank = useRef(rank);
  const dir = useRef(1);
  if (rank !== prevRank.current) {
    if (rank >= 0 && prevRank.current >= 0) dir.current = rank > prevRank.current ? 1 : -1;
    prevRank.current = rank;
  }
  if (exam) return <>{children}</>;
  return (
    <AnimatePresence mode="wait" initial={false} custom={dir.current}>
      <motion.div
        key={pathname}
        custom={dir.current}
        variants={routeVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: hzDuration(hz, 0.22), ease: [0.32, 0.72, 0, 1] }}
        style={{ willChange: 'transform, opacity' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

function AppShell() {
  const [userId, setUserId] = useState<string>(() => localStorage.getItem('userId') || '');
  const [sessionToken, setSessionTokenState] = useState<string>(() => localStorage.getItem('fpsc-session') || '');

  // Bank warmup: fill session memory once signed in (see warmBankOnce).
  useEffect(() => { if (userId) warmBankOnce(); }, [userId]);

  // One-time upgrade: exchange a legacy stored password for a session token,
  // then delete the password so plaintext credentials are never persisted.
  useEffect(() => {
    const legacy = localStorage.getItem('password');
    if (userId && legacy && !localStorage.getItem('fpsc-session')) {
      authLogin(userId, legacy)
        .then((r) => {
          if (r.session_token) {
            localStorage.setItem('fpsc-session', r.session_token);
            setSessionTokenState(r.session_token);
          }
        })
        .catch(() => {})
        .finally(() => {
          localStorage.removeItem('password');
        });
    } else {
      localStorage.removeItem('password');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const location = useLocation();

  const isLogin = location.pathname === '/login';
  const isQuiz = location.pathname.startsWith('/quiz');
  const showLayout = userId && !isLogin;

  // Stable identities. AppShell re-renders on every route change, and an
  // unstable `logout` used to invalidate every useCallback that depended on it.
  const logout = useCallback(() => {
    localStorage.removeItem('userId');
    localStorage.removeItem('password');
    localStorage.removeItem('fpsc-session');
    localStorage.removeItem('fpsc-sso-token');
    // Drop every cached page before the identity goes. The store is a module
    // level Map that outlives the login, so without this the next person to sign
    // in on a shared device rendered the previous account's home stats,
    // progress and bookmarks from memory until a reload. clearAllPages() existed
    // and was documented "(sign-out)" with no caller; this is that caller.
    clearAllPages();
    setUserId('');
    setSessionTokenState('');
  }, []);

  // Warm every section's snapshot as soon as there is an identity, wherever the
  // user happens to land. It used to be fired only by the home page, so opening
  // /progress or /quiz directly (a bookmark, a refresh, a shared link) warmed
  // nothing and those pages fetched everything on mount.
  //
  // Route code is preloaded too, not just data. Every screen below the fold is
  // React.lazy, so the first visit to /quiz downloaded 7 chunks before anything
  // could mount: click-to-paint measured 38ms of React with ZERO data fetches,
  // and the rest of the user's wait was JavaScript arriving over the wire.
  // Prefetching the chunks at idle moves that download to the home load the
  // user is already waiting through. requestIdleCallback with a setTimeout
  // fallback, lowest priority, never competing with interaction.
  useEffect(() => {
    if (!userId) return;
    const idle = (fn: () => void): void => {
      try {
        const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
        if (typeof w.requestIdleCallback === 'function') { w.requestIdleCallback(fn, { timeout: 8000 }); return; }
      } catch { /* fall through */ }
      setTimeout(fn, 2500);
    };
    idle(() => {
      // The five screens behind every daily tap. Admin + legal pages stay lazy:
      // prefetching what the user may never open wastes their data.
      void import('./components/QuizTaker').catch(() => {});
      void import('./components/ProgressTracker').catch(() => {});
      void import('./components/Bookmarks').catch(() => {});
      void import('./components/ResultsScreen').catch(() => {});
      void import('./components/QuestionsBank').catch(() => {});
    });
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void (async () => {
      try {
        // The sidebar prewarms on pointer intent and must know who is signed
        // in without reaching into context itself.
        const { configurePrewarm } = await import('@/utils/routePrewarm');
        configurePrewarm(() => userId);
        const m = await import('@/utils/sessionWarm');
        if (cancelled) return;
        m.warmSession(userId);
      } catch { /* warmer never blocks the app */ }
    })();
    return () => { cancelled = true; };
  }, [userId]);

  const handleSetUserId = useCallback((id: string) => {
    // Also re-point the snapshot store at whoever is signing in. That makes the
    // wipe independent of which sign-out path ran, so a missed one cannot leak.
    setSnapshotOwner(id);
    setUserId(id);
    if (id) localStorage.setItem('userId', id);
    else localStorage.removeItem('userId');
  }, []);

  const handleSetSessionToken = useCallback((token: string) => {
    setSessionTokenState(token);
    if (token) localStorage.setItem('fpsc-session', token);
    else localStorage.removeItem('fpsc-session');
  }, []);

  // Memoized so a route change (which re-renders AppShell) does not hand all 15
  // consumers a new object when none of the fields actually changed.
  const authValue = useMemo(
    () => ({ userId, sessionToken, setUserId: handleSetUserId, setSessionToken: handleSetSessionToken, logout }),
    [userId, sessionToken, handleSetUserId, handleSetSessionToken, logout]
  );

  return (
    <AuthContext.Provider value={authValue}>
      {/* Skip navigation link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <SessionExpiryListener />
      <Toaster
        position="bottom-center"
        containerStyle={{ bottom: 76 }}
        toastOptions={{
          duration: 2000,
          style: {
            background: 'hsl(var(--card))',
            color: 'hsl(var(--card-foreground))',
            border: '1px solid hsl(var(--border))',
            fontFamily: 'var(--font-sans)',
          },
        }}
      />

      <div className="min-h-screen bg-background">
        {/* Desktop Sidebar — hidden on mobile via its own CSS */}
        {showLayout && <DesktopSidebar />}

        {/* Header on every screen including quiz: date, time, and user.
            The sidebar already navigates in quiz mode, so this adds no new
            exit path; it keeps time and identity visible during papers. */}
        {!isLogin && <Header />}

        {/* Main Content — ml-[280px] only on lg+ when sidebar is visible */}
        <main
          id="main-content"
          className={isLogin ? '' : showLayout ? 'pb-20 lg:pb-0 lg:ml-[280px]' : 'pb-20 lg:pb-0'}
        >
          <div
            className={
              isLogin ? '' : showLayout ? (isQuiz ? '' : 'pb-8') : 'py-2'
            }
            style={
              showLayout
                ? { paddingLeft: 'var(--page-gutter)', paddingRight: 'var(--page-gutter)', paddingTop: 'calc(var(--header-h) + 4px)' }
                : { paddingLeft: 'var(--page-gutter)', paddingRight: 'var(--page-gutter)' }
            }
          >
            <ErrorBoundary key={location.pathname}>
            <Suspense
              fallback={<RouteSkeleton />}
            >
            <RouteTransition pathname={location.pathname}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={userId ? <QuestionList /> : <Navigate to="/login" replace />} />
              <Route path="/questions" element={userId ? <QuestionsBank /> : <Navigate to="/login" replace />} />
              <Route path="/bookmarks" element={userId ? <Bookmarks /> : <Navigate to="/login" replace />} />
              <Route path="/notes" element={userId ? <Notes /> : <Navigate to="/login" replace />} />
              <Route path="/question/:id" element={userId ? <QuestionDetail /> : <Navigate to="/login" replace />} />
              <Route path="/quiz" element={userId ? <QuizTaker /> : <Navigate to="/login" replace />} />
              <Route path="/mock" element={userId ? <MockExam /> : <Navigate to="/login" replace />} />
              <Route path="/contribute" element={userId ? <Contribute /> : <Navigate to="/login" replace />} />
              <Route path="/quiz/practice-wrong" element={userId ? <QuizTaker /> : <Navigate to="/login" replace />} />
              <Route path="/results" element={userId ? <ResultsScreen /> : <Navigate to="/login" replace />} />
              <Route path="/progress" element={userId ? <ProgressTracker /> : <Navigate to="/login" replace />} />
              <Route path="/admin" element={userId && isAdmin(userId) ? <AdminUpload /> : <Navigate to="/" replace />} />
              <Route path="/settings" element={userId ? <Settings /> : <Navigate to="/login" replace />} />
              <Route path="/about" element={<About />} />
              {/* Legal pages: public, lazy, and outside auth like /about. */}
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/cookies" element={<CookiePolicy />} />
              <Route path="/feedback" element={userId ? <FeedbackPage /> : <Navigate to="/login" replace />} />
              <Route path="*" element={userId ? <Navigate to="/" replace /> : <Navigate to="/login" replace />} />
            </Routes>
            </RouteTransition>
            </Suspense>
            </ErrorBoundary>
          </div>
        </main>

        {/* Footer — on every page of the app, quiz included. Only the login screen
            omits it: that is a focused auth screen, not a page of the app. */}
        {!isLogin && (
          <div className={showLayout ? 'site-footer-wrap' : ''}>
            <Footer />
          </div>
        )}

        {/* Mobile Bottom Navigation — visible only on < lg */}
        {showLayout && <MobileBottomNav />}

        {/* Offline status + auto-sync */}
        {showLayout && <OfflineBanner />}
      </div>
    </AuthContext.Provider>
  );
}

function App() {
  return (
    <BrowserRouter basename={BASENAME}>
      <ScrollToTop />
      <MotionConfig reducedMotion="user">
      <ThemeProvider>
      <LanguageProvider>
        <SoundProvider>
          <AppShell />
        </SoundProvider>
      </LanguageProvider>
      </ThemeProvider>
      </MotionConfig>
    </BrowserRouter>
  );
}

export default App;

/* A 401/403 from the API means the stored session is dead. The interceptor in
   services/api clears it and emits this event; we tell the user instead of
   leaving them on a silently empty page. */
function SessionExpiryListener() {
  useEffect(() => {
    const onExpired = () => toast('Your session expired. Please sign in again.', { duration: 4000 });
    window.addEventListener('fpsc-session-expired', onExpired);
    return () => window.removeEventListener('fpsc-session-expired', onExpired);
  }, []);
  return null;
}
