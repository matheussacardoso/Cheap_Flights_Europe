/**
 * Production build settings. The Docker image's nginx serves the app and proxies `/api/` to the
 * backend, so the browser talks to one origin and needs no CORS.
 */
export const environment = {
  apiBaseUrl: '/api',
};
