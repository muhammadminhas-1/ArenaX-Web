import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = new URL('../dist/', import.meta.url);
const escape = (value) => value.replace(/[&"<>]/g, (char) => ({
  '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;',
})[char]);

const vite = await createServer({ root, server: { middlewareMode: true, ws: false }, appType: 'custom' });
try {
  const { APK_URL, APP_VERSION, SITE_URL, pages, renderPage } = await vite.ssrLoadModule('/src/entry-static.tsx');
  const template = await readFile(new URL('index.html', dist), 'utf8');
  const graphPattern = /(<script type="application\/ld\+json">)\s*([\s\S]*?)\s*(<\/script>)/;
  const graph = JSON.parse(template.match(graphPattern)[2]);
  const app = graph['@graph'].find((entity) => entity['@type'] === 'MobileApplication');
  Object.assign(app, { softwareVersion: APP_VERSION, downloadUrl: APK_URL, installUrl: `${SITE_URL}/download` });
  const base = template.replace(graphPattern, (_, start, _json, end) => `${start}${JSON.stringify(graph)}${end}`);

  function set(html, pattern, value) {
    if (!pattern.test(html)) throw new Error(`Missing metadata matching ${pattern}`);
    return html.replace(pattern, (_, start, end) => `${start}${escape(value)}${end}`);
  }

  for (const [path, page] of Object.entries(pages)) {
    const url = `${SITE_URL}${path}`;
    let html = set(base, /(<title>)[^<]*(<\/title>)/, page.title);
    for (const [pattern, value] of [
      [/(<meta name="title" content=")[^"]*(")/, page.title],
      [/(<meta name="description"\s+content=")[^"]*(")/, page.description],
      [/(<link rel="canonical" href=")[^"]*(")/, url],
      [/(<meta property="og:url" content=")[^"]*(")/, url],
      [/(<meta property="og:title" content=")[^"]*(")/, page.title],
      [/(<meta property="og:description"\s+content=")[^"]*(")/, page.description],
      [/(<meta name="twitter:url" content=")[^"]*(")/, url],
      [/(<meta name="twitter:title" content=")[^"]*(")/, page.title],
      [/(<meta name="twitter:description"\s+content=")[^"]*(")/, page.description],
    ]) {
      html = set(html, pattern, value);
    }
    html = html.replace('<div id="root"></div>', () => `<div id="root">${renderPage(path)}</div>`);
    await writeFile(new URL(path === '/' ? 'index.html' : `${path.slice(1)}.html`, dist), html);
  }

  const urls = Object.keys(pages).map((path) => `  <url><loc>${escape(SITE_URL + path)}</loc></url>`).join('\n');
  await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  console.log(`Prerendered ${Object.keys(pages).length} pages and generated sitemap.xml`);
} finally {
  await vite.close();
}
