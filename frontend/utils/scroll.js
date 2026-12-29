let scrollController = null;

export function setScrollController(controller) {
  scrollController = controller;
}

/** Keep header clearance consistent for links, filtering and pagination. */
export function scrollToSection(element, { onComplete } = {}) {
  if (!element) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (scrollController && !reduceMotion) {
    // Lenis reads the element's CSS scroll-margin and the root's scroll-padding.
    scrollController.scrollTo(element, { onComplete });
  } else {
    element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    if (reduceMotion) onComplete?.();
  }
}

/** Cancel any old-page momentum before restoring a route's position. */
export function resetScrollPosition(top = 0) {
  if (scrollController) scrollController.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, left: 0, behavior: 'instant' });
}

/** Logo/home actions ease back to the top using the same scrolling settings. */
export function scrollToPageTop() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (scrollController && !reduceMotion) scrollController.scrollTo(0);
  else window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
}
