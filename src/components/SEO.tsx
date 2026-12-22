import { useEffect } from 'react';
import { SITE_URL } from '../data/app';

interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  schema?: object;
  noindex?: boolean;
  breadcrumb?: string;
}

function updateOrCreateMeta(
  selector: string,
  contentAttr: string,
  value: string,
  fallbackAttrs?: { tag?: string; [key: string]: string | undefined }
) {
  let el = document.querySelector(selector);
  if (!el && fallbackAttrs) {
    const tagName = fallbackAttrs.tag || 'meta';
    el = document.createElement(tagName);
    Object.entries(fallbackAttrs).forEach(([k, v]) => {
      if (k !== 'tag' && v !== undefined) {
        el!.setAttribute(k, v);
      }
    });
    document.head.appendChild(el);
  }
  if (el) {
    el.setAttribute(contentAttr, value);
  }
}

export function SEO({ title, description, canonical, ogImage, schema, noindex, breadcrumb }: SEOProps) {
  useEffect(() => {
    document.title = title;

    // Title metas
    updateOrCreateMeta('meta[name="title"]', 'content', title, { name: 'title' });
    updateOrCreateMeta('meta[property="og:title"]', 'content', title, { property: 'og:title' });
    updateOrCreateMeta('meta[name="twitter:title"]', 'content', title, { name: 'twitter:title' });

    // Description metas
    updateOrCreateMeta('meta[name="description"]', 'content', description, { name: 'description' });
    updateOrCreateMeta('meta[property="og:description"]', 'content', description, { property: 'og:description' });
    updateOrCreateMeta('meta[name="twitter:description"]', 'content', description, { name: 'twitter:description' });

    // Canonical & URL synchronization
    if (canonical) {
      updateOrCreateMeta('link[rel="canonical"]', 'href', canonical, { tag: 'link', rel: 'canonical' });
      updateOrCreateMeta('meta[property="og:url"]', 'content', canonical, { property: 'og:url' });
      updateOrCreateMeta('meta[name="twitter:url"]', 'content', canonical, { name: 'twitter:url' });
    } else {
      document.querySelector('link[rel="canonical"]')?.remove();
    }
    updateOrCreateMeta('meta[name="robots"]', 'content', noindex ? 'noindex' : 'index, follow, max-image-preview:large', { name: 'robots' });

    // Social image synchronization
    if (ogImage) {
      updateOrCreateMeta('meta[property="og:image"]', 'content', ogImage, { property: 'og:image' });
      updateOrCreateMeta('meta[name="twitter:image"]', 'content', ogImage, { name: 'twitter:image' });
    }

  }, [title, description, canonical, ogImage, noindex]);

  const jsonLd = [
    ...(schema ? [schema] : []),
    ...(breadcrumb && canonical ? [{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ArenaX', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: breadcrumb, item: canonical },
      ],
    }] : []),
  ];
  return jsonLd.map((data, index) => (
    <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
  ));
}
