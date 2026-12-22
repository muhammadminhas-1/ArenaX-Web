import PAGES from './seo-pages.json';
import { SITE_URL } from './app';

/**
 * Titles and descriptions for every page live in seo-pages.json, so the app and the build step
 * (scripts/prerender-meta.mjs, which writes a page-specific <head> for each route) read the same text.
 */
export type SeoPath = keyof typeof PAGES;

export function seoFor(path: SeoPath) {
  const page = PAGES[path];
  return { title: page.title, description: page.description, canonical: `${SITE_URL}${path}`, breadcrumb: path === '/' ? undefined : page.crumb };
}

/** Structured questions and answers from the same copy displayed on the page. */
export function faqSchema(items: readonly { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
