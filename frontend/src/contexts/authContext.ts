import { createContext } from "react";
import type { AuthUser, SignUpInput } from "../types/auth";

export interface AuthContextValue {
  user: AuthUser | null;
  logIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (input: SignUpInput) => Promise<AuthUser>;
  logOut: (onLoggedOut?: () => void) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
