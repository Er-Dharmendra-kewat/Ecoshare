import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get("/auth/me")
      .then((response) => {
        if (active) setUser(response.user);
      })
      .catch((requestError) => {
        if (active && requestError.status !== 401) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/auth/login", credentials);
      setUser(response.user);
      return response.user;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/auth/register", formData);
      return response;
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    let requestError;
    try {
      await api.post("/auth/logout");
    } catch (error) {
      requestError = error;
    } finally {
      setUser(null);
    }
    if (requestError) throw requestError;
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.user);
      return response.user;
    } catch (requestError) {
      if (requestError.status === 401) setUser(null);
      setError(requestError.message);
      throw requestError;
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token: null,
      isAuthenticated: Boolean(user),
      role: user?.role || null,
      loading,
      initializing,
      error,
      login,
      register,
      logout,
      refreshUser,
      session: { user, token: null },
      signOut: logout,
    }),
    [user, loading, initializing, error, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}

export const useSession = useAuth;
