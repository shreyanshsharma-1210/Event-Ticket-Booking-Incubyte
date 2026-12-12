import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/ui/ToastContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { SplashLoader } from './components/brand/SplashLoader';
import { AppLayout } from './components/layout/AppLayout';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AdminRoute } from './routes/AdminRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { EventsPage } from './pages/EventsPage';
import { ExplorePage } from './pages/ExplorePage';
import { EventDetailPage } from './pages/EventDetailPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminEventsPage } from './pages/AdminEventsPage';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
      <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ep-accent-gold)]">
        404
      </p>
      <h1 className="font-display text-4xl font-semibold text-[var(--ep-text-primary)]">
        Page Not Found
      </h1>
      <p className="text-sm text-[var(--ep-text-secondary)]">
        The requested page could not be located.
      </p>
      <Link
        to="/"
        className="inline-flex h-10 items-center rounded-full bg-[var(--ep-accent)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
      >
        Return Home
      </Link>
    </div>
  );
}

export function AppRoutes() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <AppLayout>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <EventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/explore"
            element={
              <ProtectedRoute>
                <ExplorePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/:id"
            element={
              <ProtectedRoute>
                <EventDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminEventsPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </AuthProvider>
  );
}

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [exitingSplash, setExitingSplash] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let fadeTimer: number | undefined;

    const finishSplash = () => {
      if (cancelled) return;
      setExitingSplash(true);
      fadeTimer = window.setTimeout(() => {
        if (cancelled) return;
        setShowSplash(false);
      }, 280);
    };

    const waitForDomAndFonts = async () => {
      const loadReady =
        document.readyState === 'complete'
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              window.addEventListener('load', () => resolve(), { once: true });
            });

      const fontsReady =
        document.fonts && typeof document.fonts.ready?.then === 'function'
          ? document.fonts.ready.then(() => undefined)
          : Promise.resolve();

      const reducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const minDelay = reducedMotion
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            window.setTimeout(resolve, 1000);
          });

      // Safety cap so an offline/blocked font CDN never traps the user on the splash
      const safetyTimeout = new Promise<void>((resolve) => {
        window.setTimeout(resolve, 3000);
      });

      await Promise.race([Promise.all([loadReady, fontsReady, minDelay]), safetyTimeout]);
      if (cancelled) return;
      window.requestAnimationFrame(() => finishSplash());
    };

    void waitForDomAndFonts();
    return () => {
      cancelled = true;
      if (fadeTimer !== undefined) {
        window.clearTimeout(fadeTimer);
      }
    };
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            {showSplash && <SplashLoader fullscreen exiting={exitingSplash} />}
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
export default App;
