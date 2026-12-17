// Every page exists in English and Korean at its own URL; the URL decides
// the language and the page, so each one can be prerendered and indexed.
export const ROUTES = {
  home: { en: '/', ko: '/ko/' },
  sapErp: { en: '/salesforce-sap-erp-integration/', ko: '/ko/salesforce-sap-erp-integration/' },
};

export function langFromPath(pathname) {
  return pathname === '/ko' || pathname.startsWith('/ko/') ? 'ko' : 'en';
}

export function pageFromPath(pathname) {
  return pathname.includes('salesforce-sap-erp-integration') ? 'sapErp' : 'home';
}

export function pathFor(page, lang) {
  return (ROUTES[page] || ROUTES.home)[lang] || ROUTES.home.en;
}

// Link to a section of the home page from any page ("#projects" → "/ko/#projects" off the home page).
export function homeHref(page, lang, hash) {
  return page === 'home' ? hash : `${pathFor('home', lang)}${hash}`;
}
