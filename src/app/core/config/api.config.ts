import { API_BASE_URL } from './api-base-url';

/**
 * Start of every backend URL. The services build their URLs from this. The address itself is in
 * api-base-url.ts (development) and api-base-url.production.ts (the deployed website).
 */
export const API_URL = `${API_BASE_URL}/api`;
