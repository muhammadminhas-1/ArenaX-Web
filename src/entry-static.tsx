import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { APK_URL, APP_VERSION, SITE_URL } from './data/app';
import pages from './data/seo-pages.json';

export { APK_URL, APP_VERSION, SITE_URL, pages };

export function renderPage(path: string) {
  return renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  );
}
