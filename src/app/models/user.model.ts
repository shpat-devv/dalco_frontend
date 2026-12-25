/** A user as returned by the backend (UserResponse). */
export interface User {
  id: number;
  username: string;
  email: string;
  /** "User" or "Admin". The backend currently has no rules that depend on it. */
  role: string;
  /** False until the user opens the link in the verification email. */
  emailVerified: boolean;
}
