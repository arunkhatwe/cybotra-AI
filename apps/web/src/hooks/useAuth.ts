"use client";

import { useState, useEffect, useCallback } from "react";
import { User } from "@/types";
import api from "@/services/api";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("authToken")
            : null;
        if (token) {
          const response = await api.getCurrentUser();
          setUser(response.data);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch user data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setError(null);
      const response = await api.login(email, password);
      setUser(response.data.user);
      return response;
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Login failed";
      setError(errorMsg);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
      setUser(null);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Logout failed";
      setError(errorMsg);
    }
  }, []);

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      try {
        setError(null);
        const response = await api.register(email, password, name);
        setUser(response.data.user);
        return response;
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Registration failed";
        setError(errorMsg);
        throw err;
      }
    },
    []
  );

  return {
    user,
    loading,
    error,
    login,
    logout,
    register,
    isAuthenticated: !!user,
  };
}
