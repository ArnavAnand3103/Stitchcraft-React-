"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "@/services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authService.me();
      setUser((prev) => {
        if (
          prev &&
          data.user &&
          prev._id === data.user._id &&
          prev.role === data.user.role &&
          prev.approvalStatus === data.user.approvalStatus &&
          prev.settings?.theme === data.user.settings?.theme
        ) {
          return prev;
        }
        return data.user;
      });
      return data.user;
    } catch {
      localStorage.removeItem("stitchcraft_token");
      setUser((prev) => (prev ? null : prev));
      return null;
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  // Re-validate session whenever this tab becomes visible again.
  // This handles the case where another tab logs in/out as a different user,
  // which overwrites the shared cookie — on tab focus we re-read from server.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshUser();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [refreshUser]);

  useEffect(() => {
    const onExpired = () => {
      localStorage.removeItem("stitchcraft_token");
      setUser(null);
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  // Apply saved theme to <html> on every page, every time user/settings changes
  useEffect(() => {
    const theme = user?.settings?.theme;
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [user?.settings?.theme]);

  const login = useCallback(async (payload) => {
    const data = await authService.login(payload);
    if (data.token) {
      localStorage.setItem("stitchcraft_token", data.token);
    }
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      localStorage.removeItem("stitchcraft_token");
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: !!user, login, logout, refreshUser, setUser }),
    [user, loading, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
