import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ user: null, token: null, role: null });

  function login({ email, name, role }) {
    const chosenRole = role || 'patient';
    setAuth({ user: { name: name || email || 'MediSlot User', email }, token: 'demo-token', role: chosenRole });
  }

  function logout() {
    setAuth({ user: null, token: null, role: null });
  }

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
