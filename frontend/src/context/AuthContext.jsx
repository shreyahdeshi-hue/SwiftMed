import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  clearStoredToken,
  getCurrentUserApi,
  getStoredToken,
  loginUserApi,
  registerPatientApi,
  setStoredToken,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return null;
    }

    try {
      const res = await getCurrentUserApi();
      setUser(res.data?.user || null);
      setProfile(res.data?.profile || null);
      return res.data;
    } catch {
      clearStoredToken();
      setUser(null);
      setProfile(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const res = await loginUserApi(credentials);
    const token = res.data?.token;
    if (token) {
      setStoredToken(token);
      setUser(res.data.user);
      await refreshUser();
    }
    return res.data;
  };

  const registerPatient = async (payload) => {
    const res = await registerPatientApi(payload);
    const token = res.data?.token;
    if (token) {
      setStoredToken(token);
      setUser(res.data.user);
      setProfile(res.data.patient || null);
    }
    return res.data;
  };

  const logout = () => {
    clearStoredToken();
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        registerPatient,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
