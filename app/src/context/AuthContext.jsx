import React, { createContext, useContext, useEffect, useState } from "react";
import {
  api,
  loadAccessToken,
  setAccessToken,
  clearAccessToken,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let mounted = true;
    // Safety fallback: agar backend respond na kare to 5 sec baad loader band ho jayega
    const safetyTimer = setTimeout(() => {
      if (mounted) setLoading(false);
    }, 5000);

    async function bootstrapAuth() {
      try {
        const token = await loadAccessToken();
        if (!token) {
          // Bina token ke server call ki zaroorat nahi — seedha Login screen dikhao
          return;
        }
        const res = await api.get("/auth/me");
        if (mounted) setUser(res?.data?.user || res?.data || null);
      } catch {
        await clearAccessToken();
        if (mounted) setUser(null);
      } finally {
        clearTimeout(safetyTimer);
        if (mounted) setLoading(false);
      }
    }

    bootstrapAuth();
    return () => {
      mounted = false;
      clearTimeout(safetyTimer);
    };
  }, []);

  const login = async (email, password) => {
    setAuthError("");
    const res = await api.post("/auth/login", { email, password });
    const data = res?.data || res;
    if (data?.accessToken) {
      await setAccessToken(data.accessToken);
    }
    setUser(data?.user || { email });
    return data;
  };

  const register = async (name, email, password) => {
    setAuthError("");
    const res = await api.post("/auth/register", { name, email, password });
    const data = res?.data || res;
    if (data?.accessToken) {
      await setAccessToken(data.accessToken);
    }
    setUser(data?.user || { name, email });
    return data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Logout ke time network error ignore karo
    } finally {
      await clearAccessToken();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        setAuthError,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}