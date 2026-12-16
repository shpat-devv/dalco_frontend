import { Service } from '@angular/core';
import { AuthTokens } from '../../models/auth.model';

/** The localStorage key the tokens are saved under. */
export const TOKEN_STORAGE_KEY = 'dalco.tokens';

/**
 * Saves the login tokens in the browser, so the user is still logged in after a page reload.
 *
 * The tokens are always read from localStorage, never from a copy in memory. Another browser tab may
 * have replaced them in the meantime.
 */
@Service()
export class TokenStorageService {
  read(): AuthTokens | null {
    const savedTokens = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (savedTokens === null) {
      return null;
    }

    try {
      return JSON.parse(savedTokens) as AuthTokens;
    } catch {
      // The saved text is damaged. Treat the user as logged out.
      this.clear();
      return null;
    }
  }

  save(tokens: AuthTokens): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
  }

  clear(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}
