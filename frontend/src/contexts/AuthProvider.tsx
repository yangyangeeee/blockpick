import { startTransition, useState } from "react";
import type { ReactNode } from "react";
import * as authApi from "../api/auth";
import type { AuthUser, SignUpInput } from "../types/auth";
import { AuthContext } from "./authContext";

interface AuthProviderProps {
  children: ReactNode;
}

function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(authApi.getStoredSession);

  const logIn = async (email: string, password: string) => {
    const loggedIn = await authApi.logIn(email, password);
    setUser(loggedIn);
    return loggedIn;
  };

  const signUp = async (input: SignUpInput) => {
    const signedUp = await authApi.signUp(input);
    setUser(signedUp);
    return signedUp;
  };

  const logOut = async (onLoggedOut?: () => void) => {
    await authApi.logOut();
    startTransition(() => {
      onLoggedOut?.();
      setUser(null);
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, logIn, signUp, logOut, replaceUser: setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
