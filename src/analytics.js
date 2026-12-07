import ReactGA from 'react-ga4';

const GA_ID = 'G-XMMVLVEP6P';

let ready = false;
const queue = [];

// GA loads after the page is idle so it doesn't hold up the first render.
// Events fired before that are queued and sent once it is ready.
export function startAnalytics() {
  if (typeof window === 'undefined' || ready) return;

  const init = () => {
    ReactGA.initialize(GA_ID);
    ready = true;
    ReactGA.send({ hitType: 'pageview', page: window.location.pathname });
    queue.splice(0).forEach(([name, params]) => ReactGA.event(name, params));
  };

  const schedule = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(init, { timeout: 4000 });
    } else {
      setTimeout(init, 2000);
    }
  };

  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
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
