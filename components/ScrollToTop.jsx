import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { resetScrollPosition } from '../utils/scroll';

/** New pages start at the top; section navigation stays smooth and accessible. */
export default function ScrollToTop() {
  const { pathname, state } = useLocation();
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    const wasCatalogue = previousPath.current.startsWith('/academy/courses');
    const isCatalogue = pathname.startsWith('/academy/courses');
    previousPath.current = pathname;

    if (wasCatalogue && isCatalogue && state?.scrollToCourses) return;

    const hash = window.location.hash;
    let target = null;
    try { target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; }
    catch { /* A malformed fragment should not prevent normal page navigation. */ }
    if (target) resetScrollPosition(window.scrollY + target.getBoundingClientRect().top - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0));
    else resetScrollPosition();

    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector('h1') || document.querySelector('main');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, state]);

  return null;
}
