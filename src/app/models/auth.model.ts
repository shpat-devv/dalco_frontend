/** Body of POST /api/user/login. */
export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

/** Body of POST /api/user/register. */
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

/** Returned by login and refresh. The dates are ISO strings. */
export interface AuthTokens {
  /** Sent with every request. Only valid for a few minutes. */
  accessToken: string;
  accessTokenExpiresAt: string;
  /** Used once to get a new pair of tokens when the access token has expired. */
  refreshToken: string;
  refreshTokenExpiresAt: string;
}
