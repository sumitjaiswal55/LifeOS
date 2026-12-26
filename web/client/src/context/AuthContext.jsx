/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, clearAccessToken, refreshAccessSession, setAccessToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("initializing");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    refreshAccessSession()
      .then((session) => {
        if (active) {
          setUser(session.user);
          setStatus("authenticated");
        }
      })
      .catch(() => {
        if (active) {
          clearAccessToken();
          setUser(null);
          setStatus("unauthenticated");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const applySession = useCallback((session) => {
    setAccessToken(session.accessToken);
    setUser(session.user);
    setError("");
    setStatus("authenticated");
  }, []);

  const login = useCallback(async (credentials) => {
    setError("");
    try {
      const body = await api.post("/auth/login", credentials);
      applySession(body.data);
      return body.data.user;
    } catch (loginError) {
      setError(loginError.message);
      throw loginError;
    }
  }, [applySession]);

  const register = useCallback(async (details) => {
    setError("");
    try {
      const body = await api.post("/auth/register", details);
      applySession(body.data);
      return body.data.user;
    } catch (registerError) {
      setError(registerError.message);
      throw registerError;
    }
  }, [applySession]);

  const googleLogin = useCallback(async (credential) => {
    setError("");
    try {
      const body = await api.post("/auth/google", { credential });
      applySession(body.data);
      return body.data.user;
    } catch (googleError) {
      setError(googleError.message);
      throw googleError;
    }
  }, [applySession]);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      clearAccessToken();
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        error,
        setError,
        login,
        register,
        googleLogin,
        logout,
        isAuthenticated: status === "authenticated",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
