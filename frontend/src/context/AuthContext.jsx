import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('servfolio_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('servfolio_user');
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('servfolio_user');
      }
    }
    setLoading(false);
  }, [token]);

  const login = (tokenData, userData) => {
    localStorage.setItem('servfolio_token', tokenData.access_token);
    localStorage.setItem('servfolio_user', JSON.stringify(userData));
    setToken(tokenData.access_token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('servfolio_token');
    localStorage.removeItem('servfolio_user');
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!token && !!user;
  const role = user?.role || null;

  return (
    <AuthContext.Provider value={{ user, token, role, isAuthenticated, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
