"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { env } from "@/config/env";
import { refreshTokens } from "@/lib/api";
import { decodeToken, isTokenExpired, type Role } from "@/lib/auth/jwt";
import { tokenStorage } from "@/lib/auth/token-storage";
import { logout as logoutRequest } from "@/features/auth/api/auth-api";

export interface SessionUser {
  id: string;
  role: Role;
  email?: string;
  name?: string;
}

interface AuthContextValue {
  user: SessionUser | null;
  /** False until the first read of the cookies has finished. */
  ready: boolean;
  /** Re-read the session from the stored token (call after login/register). */
  sync: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readUser(): SessionUser | null {
  const claims = decodeToken(tokenStorage.getAccessToken());
  if (!claims) return null;
  return {
    id: claims.sub,
    role: claims.role,
    email: claims.email,
    name: claims.name,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  const sync = useCallback(() => setUser(readUser()), []);

  useEffect(() => {
    let active = true;
    async function init() {
      const access = tokenStorage.getAccessToken();
      if (
        tokenStorage.getRefreshToken() &&
        isTokenExpired(access, env.refreshLeewaySeconds)
      ) {
        await refreshTokens();
      }
      if (!active) return;
      setUser(readUser());
      setReady(true);
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    await logoutRequest();
    queryClient.clear();
    setUser(null);
    router.replace("/login");
  }, [queryClient, router]);

  const value = useMemo(
    () => ({ user, ready, sync, signOut }),
    [user, ready, sync, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
