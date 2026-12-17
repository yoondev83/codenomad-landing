import ReactGA from 'react-ga4';

const GA_ID = 'G-XMMVLVEP6P';

let ready = false;
const queue = [];

// Which page an event came from, so enquiries can be compared by page.
function pageType() {
  if (typeof window === 'undefined') return 'home';
  return window.location.pathname.includes('salesforce-sap-erp-integration') ? 'sap_erp_integration' : 'home';
}

function withContext(params) {
  return {
    page_type: pageType(),
    lang: (typeof document !== 'undefined' && document.documentElement.lang) || 'en',
    ...params,
  };
}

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
  const full = withContext(params);
  if (ready) ReactGA.event(name, full);
  else queue.push([name, full]);
}

export function trackPageview(path) {
  if (ready) ReactGA.send({ hitType: 'pageview', page: path });
}

// Where on the page a click happened: header, footer, or the id of the section.
function locationOf(el) {
  if (el.dataset.trackLocation) return el.dataset.trackLocation;
  if (el.closest('#site-menu')) return 'mobile_menu';
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  return el.closest('section[id]')?.id || 'page';
}

// One delegated listener: elements marked data-track="event_name" and all
// mailto: links (contact_email_click), each with the click location.
export function installClickTracking() {
  if (typeof document === 'undefined') return;
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('[data-track], a[href^="mailto:"]');
    if (!el) return;
    const location = locationOf(el);
    if (el.dataset.track) track(el.dataset.track, { location });
    if (el.getAttribute('href')?.startsWith('mailto:')) track('contact_email_click', { location });
  });
}
