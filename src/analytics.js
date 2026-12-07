import ReactGA from 'react-ga4';

const GA_ID = 'G-XMMVLVEP6P';

let ready = false;
const queue = [];

// gtag.js is ~700 ms of main-thread work on a mid-range phone, so it loads
// on the visitor's first interaction (scroll, tap, key) or after 6 seconds,
// whichever comes first. Events fired before that are queued.
const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
const FALLBACK_DELAY_MS = 6000;

export function startAnalytics() {
  if (typeof window === 'undefined' || ready) return;

  let timer;
  const init = () => {
    if (ready) return;
    ready = true;
    clearTimeout(timer);
    INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, init));
    ReactGA.initialize(GA_ID);
    ReactGA.send({ hitType: 'pageview', page: window.location.pathname });
    queue.splice(0).forEach(([name, params]) => ReactGA.event(name, params));
  };

  INTERACTION_EVENTS.forEach((type) => window.addEventListener(type, init, { once: true, passive: true }));
  timer = setTimeout(init, FALLBACK_DELAY_MS);
}

export function track(name, params = {}) {
  if (typeof window === 'undefined') return;
  if (ready) ReactGA.event(name, params);
  else queue.push([name, params]);
}

export function trackPageview(path) {
  if (ready) ReactGA.send({ hitType: 'pageview', page: path });
}

// One delegated listener for every element marked data-track="event_name",
// plus all mailto: links (counted as contact_email_click).
export function installClickTracking() {
  if (typeof document === 'undefined') return;
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('[data-track], a[href^="mailto:"]');
    if (!el) return;
    const lang = document.documentElement.lang || 'en';
    if (el.dataset.track) track(el.dataset.track, { lang });
    if (el.getAttribute('href')?.startsWith('mailto:')) track('contact_email_click', { lang });
  });
}
