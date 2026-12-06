import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi, customerAuthApi } from '../api/api';
import api from '../api/client';

const AuthContext = createContext(null);

function getSavedUser() {
  try {
    const saved = localStorage.getItem('smartresto_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem('smartresto_user');
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(getSavedUser);
  const [token, setToken] = useState(() => localStorage.getItem('smartresto_token') || null);
  const [loading, setLoading] = useState(false);

  const clearAuthStorage = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('smartresto_token');
    localStorage.removeItem('smartresto_user');
    queryClient.clear();
  };

  // Validate persisted token on initial load so stale/revoked tokens cannot auto-login
  useEffect(() => {
    if (!token) {
      if (user) {
        clearAuthStorage();
      }
      return;
    }

    let isMounted = true;
    authApi
      .me()
      .then((res) => {
        if (!isMounted) return;
        const freshUser = res.data?.user;
        if (freshUser) {
          setUser(freshUser);
          localStorage.setItem('smartresto_user', JSON.stringify(freshUser));
        } else {
          clearAuthStorage();
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err.response?.status === 401 || err.response?.status === 403) {
          clearAuthStorage();
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const persistAuth = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('smartresto_token', authToken);
    localStorage.setItem('smartresto_user', JSON.stringify(userData));
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      const { user: userData, token: authToken } = res.data;
      persistAuth(userData, authToken);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login gagal. Periksa email & password.',
      };
    } finally {
      setLoading(false);
    }
  };

  const loginCustomer = async (phone, password) => {
    setLoading(true);
    try {
      const res = await customerAuthApi.login({ phone, password });
      const { user: userData, token: authToken } = res.data;
      persistAuth(userData, authToken);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.errors?.phone?.[0] ||
          err.response?.data?.message ||
          'Login gagal. Periksa nomor telepon & password.',
      };
    } finally {
      setLoading(false);
    }
  };

  const registerCustomer = async (name, phone, password, passwordConfirmation) => {
    setLoading(true);
    try {
      const res = await customerAuthApi.register({
        name,
        phone,
        password,
        password_confirmation: passwordConfirmation,
      });
      const { user: userData, token: authToken } = res.data;
      persistAuth(userData, authToken);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registrasi gagal. Periksa data Anda.',
        errors: err.response?.data?.errors || {},
      };
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (!token) return null;
    try {
      const res = await authApi.me();
      const userData = res.data.user;
      setUser(userData);
      localStorage.setItem('smartresto_user', JSON.stringify(userData));
      return userData;
    } catch {
      return null;
    }
  };

  const updateUserLocal = (userData) => {
    setUser(userData);
    localStorage.setItem('smartresto_user', JSON.stringify(userData));
  };

  const logout = async () => {
    const activeToken = token || localStorage.getItem('smartresto_token');
    clearAuthStorage();

    if (activeToken) {
      try {
        await api.post(
          '/auth/logout',
          {},
          { headers: { Authorization: `Bearer ${activeToken}` } }
        );
      } catch (e) {
        console.error('Logout revoke error:', e);
      }
    }
  };

  const isAdmin = user?.role === 'admin';
  const isKasir = user?.role === 'kasir' || user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        loginCustomer,
        registerCustomer,
        refreshProfile,
        updateUserLocal,
        logout,
        loading,
        isAdmin,
        isKasir,
        isCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
