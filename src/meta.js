import sap from './data/sap-erp.json';

// Per page and language: <title>, meta description and share-card text.
// Used at build time (scripts/prerender.mjs) and when switching language in the browser.
export const META = {
  home: {
    en: {
      title: 'CodeNomad | Yoonsuk Chang — Salesforce & SAP/ERP integration',
      description:
        'Yoonsuk Chang (CodeNomad) connects Salesforce to SAP, ERP and dealer systems. One developer designs and builds the integration: interfaces, data migration, UAT and go-live, in Korean or English.',
      ogDescription: 'I connect Salesforce to SAP, ERP and dealer systems, and build it myself from design to go-live.',
      ogImage: '/og-en.png',
      ogImageAlt: 'CodeNomad — I connect Salesforce to SAP, ERP and dealer systems.',
    },
    ko: {
      title: 'CodeNomad | 장윤석 — 세일즈포스·SAP/ERP 연동',
      description:
        'CodeNomad 장윤석은 세일즈포스를 SAP·ERP·딜러 시스템과 연결합니다. 인터페이스 설계·개발, 데이터 이관, UAT, 오픈까지 개발자 한 명이 한국어·영어로 진행합니다.',
      ogDescription: '세일즈포스를 SAP·ERP·딜러 시스템과 연결합니다. 설계한 사람이 오픈까지 직접 개발합니다.',
      ogImage: '/og-ko.png',
      ogImageAlt: 'CodeNomad — 세일즈포스를 SAP·ERP·딜러 시스템과 연결합니다.',
    },
  },
  sapErp: {
    en: {
      title: sap.meta.title.en,
      description: sap.meta.description.en,
      ogDescription: sap.meta.description.en,
      ogImage: '/og-en.png',
      ogImageAlt: 'CodeNomad — Salesforce–SAP/ERP integration',
    },
    ko: {
      title: sap.meta.title.ko,
      description: sap.meta.description.ko,
      ogDescription: sap.meta.description.ko,
      ogImage: '/og-ko.png',
      ogImageAlt: 'CodeNomad — 세일즈포스–SAP·ERP 연동',
    },
  },
};

export const TITLES = Object.fromEntries(
  Object.entries(META).map(([page, langs]) => [page, { en: langs.en.title, ko: langs.ko.title }])
);
