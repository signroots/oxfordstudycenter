import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { setScrollController, scrollToSection } from '../utils/scroll';

/** Gentle wheel inertia; touch, keyboard and nested panels keep native scrolling. */
export default function useSmoothScrolling() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let controller = null;
    let lockObserver = null;
    const dispose = () => {
      lockObserver?.disconnect();
      lockObserver = null;
      setScrollController(null);
      controller?.destroy();
      controller = null;
    };
    const configure = () => {
      dispose();
      if (preference.matches) return;
      controller = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        syncTouch: false,
        duration: 1.15,
        wheelMultiplier: 0.72,
        easing: progress => 1 - Math.pow(1 - progress, 3),
        stopInertiaOnNavigate: true,
        prevent: node => node.matches('[role="dialog"], textarea, select, .ow-review blockquote, .ow-nav, [data-lenis-prevent]'),
      });
      setScrollController(controller);
      const syncLock = () => {
        const locked = ['hidden', 'clip'].includes(getComputedStyle(document.body).overflowY);
        if (locked && !controller.isStopped) controller.stop();
        else if (!locked && controller.isStopped) controller.start();
      };
      lockObserver = new MutationObserver(syncLock);
      lockObserver.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
      syncLock();
    };
    const anchorClick = event => {
      if (!controller || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
      let target;
      try { target = document.getElementById(decodeURIComponent(url.hash.slice(1))); }
      catch { return; }
      if (!target) return;
      event.preventDefault();
      if (location.hash !== url.hash) history.pushState(history.state, '', url.hash);
      scrollToSection(target, { onComplete: () => {
        if (!target.isConnected) return;
        const addedTabindex = !target.hasAttribute('tabindex');
        if (addedTabindex) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        if (addedTabindex) target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      } });
    };
    configure();
    preference.addEventListener('change', configure);
    document.addEventListener('click', anchorClick);
    return () => {
      preference.removeEventListener('change', configure);
      document.removeEventListener('click', anchorClick);
      dispose();
    };
  }, []);
}
