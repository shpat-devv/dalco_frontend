/**
 * Where the backend lives. This is the only place in the code that knows it.
 *
 * Empty means "the same address as this website". That is what you want in development: `ng serve`
 * forwards every request that starts with /api to the backend (see proxy.conf.json, which contains
 * http://localhost:5148). The browser never talks to the backend directly, so CORS is not needed.
 *
 * To call a backend on another address, use for example 'https://api.example.com' (no slash at the
 * end). The backend must then allow this website with a CORS policy.
 */
export const API_BASE_URL = '';

/** Start of every backend URL. The services build their URLs from this. */
export const API_URL = `${API_BASE_URL}/api`;
