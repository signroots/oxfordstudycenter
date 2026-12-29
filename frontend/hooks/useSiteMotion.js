import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from 'gsap';

const INTRO = '.ow-hero-copy, .ow-page-hero-content > div:first-child, .ow-course-detail-copy';
const VISUAL = '.ow-hero-visual, .ow-page-emblem, .ow-course-detail-image';
const CONTENT = [
  '[data-reveal]', '.ow-section-heading', '.ow-certifications', '.ow-trust-strip', '.ow-catalogue-toolbar', '.ow-collection-toolbar',
  '.ow-reading-layout > article', '.ow-info-card', '.ow-about-intro > div',
  '.ow-form-card', '.ow-contact-note', '.ow-contact-details',
  '.ow-verification-card', '.ow-verification-guide', '.ow-document-card',
  '.ow-article',
].join(', ');
const CARDS = [
  '.ow-school-card', '.ow-course-card', '.ow-review', '.ow-editorial-card',
  '.ow-gallery-card', '.ow-pathway-card', '.ow-instructor-card', '.ow-founder-card',
  '.ow-showcase-item', '.ow-steps > li', '.ow-benefit',
].join(', ');
const TARGETS = [INTRO, VISUAL, CONTENT, CARDS].join(', ');

/**
 * One motion scope per page. Native observers handle both viewport entry and
 * asynchronously loaded cards; all GSAP work is reverted on route changes.
 */
export default function useSiteMotion(scope) {
  const { pathname } = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hadClass = root.classList.contains('ow-smooth-scroll');
    const update = () => root.classList.toggle('ow-smooth-scroll', !preference.matches);
    let headerFrame = 0;
    const updateHeader = () => {
      headerFrame = 0;
      scope.current?.querySelector('.ow-header')?.classList.toggle('is-scrolled', window.scrollY > 16);
    };
    const onScroll = () => { if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader); };
    update();
    updateHeader();
    window.addEventListener('scroll', onScroll, { passive: true });
    preference.addEventListener('change', update);
    return () => {
      preference.removeEventListener('change', update);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(headerFrame);
      root.classList.toggle('ow-smooth-scroll', hadClass);
    };
  }, [scope]);

  useLayoutEffect(() => {
    const root = scope.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const seen = new WeakSet();
      const tracked = new Set();
      const running = new Map();
      const pending = new Set();
      let frame = 0;
      const context = gsap.context(() => {}, root);

      const finish = element => {
        element.classList.remove('ow-motion-revealing');
        element.dataset.owMotion = 'complete';
        running.delete(element);
      };

      context.add('reveal', (element, delay = 0) => {
        if (!root.contains(element)) return;
        element.dataset.owMotion = 'revealing';
        element.classList.add('ow-motion-revealing');
        const intro = element.matches(INTRO);
        const targets = intro ? [...element.children].filter(child => child.matches('h1, p, .ow-actions, .ow-hero-footnote, .ow-course-facts, .ow-article-meta')) : element;
        // Focused controls should never move while someone is using them.
        const active = document.activeElement;
        if (active?.matches('a[href], button, input, select, textarea, [tabindex="0"]') && element.contains(active)) { finish(element); return; }
        const tween = gsap.fromTo(targets,
          { opacity: 0, y: window.innerWidth <= 540 ? 12 : 18 },
          {
            opacity: 1, y: 0,
            duration: element.matches(VISUAL) ? .65 : .48,
            delay, stagger: intro ? .055 : 0,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
            onComplete: () => finish(element),
          },
        );
        running.set(element, tween);
      });

      const observer = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting);
        visible.forEach((entry, index) => {
          observer.unobserve(entry.target);
          context.reveal(entry.target, entry.target.matches(CARDS) ? Math.min(index * .055, .165) : 0);
        });
      }, { threshold: .08, rootMargin: '0px 0px -24px 0px' });

      const register = element => {
        if (seen.has(element) || !root.contains(element)) return;
        seen.add(element);
        // Animate one container, rather than stacking nested entrance effects.
        if (element.parentElement?.closest('[data-ow-motion]')) return;
        tracked.add(element);
        element.dataset.owMotion = 'pending';
        const rect = element.getBoundingClientRect();
        if ((element.matches(INTRO) || element.matches(VISUAL)) && rect.top < innerHeight && rect.bottom > 0) {
          context.reveal(element, element.matches(VISUAL) ? .1 : 0);
        } else observer.observe(element);
      };
      const scan = node => {
        if (!(node instanceof Element)) return;
        if (node.matches(TARGETS)) register(node);
        node.querySelectorAll(TARGETS).forEach(register);
      };
      scan(root);

      const mutations = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(node => {
          if (node instanceof Element) pending.add(node);
        }));
        if (!pending.size || frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          pending.forEach(scan);
          pending.clear();
        });
      });
      mutations.observe(root, { childList: true, subtree: true });

      const focus = event => {
        if (!event.target.matches('a[href], button, input, select, textarea, [tabindex="0"]')) return;
        for (const element of tracked) {
          if (!element.contains(event.target)) continue;
          observer.unobserve(element);
          const tween = running.get(element);
          if (tween) tween.progress(1);
          else finish(element);
        }
      };
      root.addEventListener('focusin', focus);

      return () => {
        observer.disconnect();
        mutations.disconnect();
        cancelAnimationFrame(frame);
        root.removeEventListener('focusin', focus);
        context.revert();
        tracked.forEach(element => {
          element.classList.remove('ow-motion-revealing');
          delete element.dataset.owMotion;
        });
        pending.clear();
        running.clear();
      };
    });

    return () => media.revert();
  }, [pathname, scope]);

}
