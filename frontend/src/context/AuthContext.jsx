import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/client.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot-auth';

function readStoredAuth() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored?.token && stored?.user) return stored;
  } catch {
    // Ignore invalid local storage and start signed out.
  }
  return { user: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  function saveAuth(data) {
    const nextAuth = { user: data.user, token: data.token, role: data.user.role };
    setAuth(nextAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    return nextAuth;
  }

  async function login(credentials) {
    const response = await authApi.login(credentials);
    return saveAuth(response.data);
  }

  async function register(details) {
    const response = await authApi.register(details);
    return saveAuth(response.data);
  }

  function logout() {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  }

  return <AuthContext.Provider value={{ ...auth, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
