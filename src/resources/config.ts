// Canonical production host. The apex (bhsk.dev) 308-redirects here.
const baseURL = 'www.bhsk.dev';
const siteURL = `https://${baseURL}`;

const routes: RoutesConfig = {
  '/': true,
  '/about': true,
  '/work': true,
  '/experience': true,
  '/gallery': true,
  '/blog': true,
  '/contact': true,
};

export interface RoutesConfig {
  [key: string]: boolean;
  '/': boolean;
  '/about': boolean;
  '/work': boolean;
  '/experience': boolean;
  '/gallery': boolean;
  '/blog': boolean;
  '/contact': boolean;
}

export { routes, baseURL, siteURL };
