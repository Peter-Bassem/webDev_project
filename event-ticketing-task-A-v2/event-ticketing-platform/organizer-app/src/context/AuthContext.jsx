import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    const token = localStorage.getItem("organizer_token");
    const devBypass = localStorage.getItem("organizer_dev_bypass") === "true";

    if (!token && !devBypass) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get("/auth/me");
      if (data.user.role !== "organizer") logout();
      else setUser(data.user);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password, expectedRole: "organizer" });
    localStorage.removeItem("organizer_dev_bypass");
    localStorage.setItem("organizer_token", data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post("/auth/register", { name, email, password, role: "organizer" });
    localStorage.removeItem("organizer_dev_bypass");
    localStorage.setItem("organizer_token", data.token);
    setUser(data.user);
    return data.user;
  };

  const enableDevBypass = async () => {
    const { data } = await api.post("/auth/dev-login", { role: "organizer" });
    localStorage.setItem("organizer_token", data.token);
    localStorage.setItem("organizer_dev_bypass", "true");
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("organizer_token");
    localStorage.removeItem("organizer_dev_bypass");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, enableDevBypass }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
