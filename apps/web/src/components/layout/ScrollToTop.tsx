import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Resets scroll position to (0, 0) immediately on route pathname changes,
 * including link navigation and browser back/forward transitions.
 */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      const resetScroll = () => {
        try {
          window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        } catch {
          // jsdom throws not implemented for window.scrollTo
        }
        if (typeof document !== 'undefined') {
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
      };

      resetScroll();
      const raf = window.requestAnimationFrame(resetScroll);
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, [pathname]);

  return null;
}
