/**
 * Address of the backend during development and in tests. Empty means "the same address as this
 * website": `ng serve` forwards every request that starts with /api to the backend (see
 * proxy.conf.json). The browser never talks to the backend directly, so CORS is not needed.
 *
 * `npm run build` uses api-base-url.production.ts instead (see "fileReplacements" in angular.json).
 */
export const API_BASE_URL = '';
