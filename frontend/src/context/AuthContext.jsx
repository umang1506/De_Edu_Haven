import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userMap, setUserMap] = useState({}); // Cache for usernames {id: {username, avatar}}

  useEffect(() => {
    if (token) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchMe = async () => {
    try {
      const res = await api.get('/auth/me/');
      setUser(res.data);
    } catch (err) {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (newToken, username, userId) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const ensureUser = async (userId) => {
    if (userMap[userId]) return userMap[userId];
    try {
      const res = await api.get(`/auth/users/${userId}/`);
      setUserMap(prev => ({ ...prev, [userId]: res.data }));
      return res.data;
    } catch (err) {
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, fetchMe, loading, userMap, ensureUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
