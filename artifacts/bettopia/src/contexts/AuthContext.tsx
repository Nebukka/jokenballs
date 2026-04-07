import React, { createContext, useContext, useState, useEffect } from "react";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { useGetMe } from "@workspace/api-client-react";
import type { User } from "@workspace/api-client-react";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  refreshUser: () => void;
  updateUser: (patch: Partial<User>) => void;
  deltaBalance: (delta: number) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Keep a module-level ref so setAuthTokenGetter can always read the current token
let _currentToken: string | null = localStorage.getItem("bettopia_token");

// Wire up the auth token getter immediately so all API calls include the token
setAuthTokenGetter(() => _currentToken);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("bettopia_token"));
  const [user, setUser] = useState<User | null>(null);

  const { data: meData, isLoading, refetch } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  useEffect(() => {
    if (meData) {
      setUser(meData as User);
    }
  }, [meData]);

  const login = (newUser: User, newToken: string) => {
    localStorage.setItem("bettopia_token", newToken);
    _currentToken = newToken;
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("bettopia_token");
    _currentToken = null;
    setToken(null);
    setUser(null);
  };

  const refreshUser = () => {
    refetch().then((res) => {
      if (res.data) setUser(res.data as User);
    });
  };

  const updateUser = (patch: Partial<User>) => {
    setUser((prev) => prev ? { ...prev, ...patch } : prev);
  };

  const deltaBalance = (delta: number) => {
    setUser((prev) => prev ? { ...prev, balance: (prev.balance ?? 0) + delta } : prev);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, refreshUser, updateUser, deltaBalance, isAuthenticated: !!user, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
