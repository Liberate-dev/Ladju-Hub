import React, { createContext, useContext, useState, useCallback } from 'react';
import { apiService } from '../services/apiService';

const AuthContext = createContext(null);

const AUTH_TOKEN_KEY = 'ladju_mitra_token';
const AUTH_USER_KEY = 'ladju_mitra_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem(AUTH_TOKEN_KEY) || null;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Daftar akun mitra per unit bisnis (1 user = 1 meja kerja)
  const demoAccounts = [
    {
      username: 'mitra_bengkel',
      role: 'WORKSHOP',
      label: 'Bengkel Motor',
      name: 'Mas Budi',
      desc: 'Kelola antrean servis motor, stepper pengerjaan & panggil konfirmasi pemilik.'
    },
    {
      username: 'mitra_logistik',
      role: 'LOGISTICS',
      label: 'Toko Bangunan & Logistik',
      name: 'Pak Yanto',
      desc: 'Kelola bongkar muat semen/material truk ekspedisi & cek Surat Jalan (DO).'
    },
    {
      username: 'mitra_dapoerku',
      role: 'DAPOERKU',
      label: 'Dapoerku & Jus Buah',
      name: 'Bu Siti',
      desc: 'Kelola pesanan kuliner hangat & jus segar, proses masak dan antar ke kursi.'
    },
    {
      username: 'mitra_ritel',
      role: 'DISTRICT',
      label: 'Toko Ritel & Bangunan',
      name: 'Mas Dimas',
      desc: 'Kelola pesanan perkakas, galon mineral, ayam & telur untuk dimuat ke bagasi.'
    },
    {
      username: 'admin_kawasan',
      role: 'ADMIN_ALL',
      label: 'Pengelola Kawasan (Admin)',
      name: 'Keluarga Ladju',
      desc: 'Akses penuh ke seluruh unit kerja + pantauan metrik sinergi ekonomi kawasan.'
    }
  ];

  const login = useCallback(async (username, password) => {
    setIsLoading(true);
    setAuthError(null);

    try {
      const result = await apiService.loginMitra(username, password);

      if (result?.offline) {
        // Fallback lokal apabila .env Supabase belum dikonfigurasi
        const foundDemo = demoAccounts.find(
          (d) => d.username.toLowerCase() === username.trim().toLowerCase()
        );
        if (foundDemo && password === 'ladju123') {
          const fallbackUser = {
            id: `LOCAL-${foundDemo.role}`,
            username: foundDemo.username,
            fullName: foundDemo.name,
            unitRole: foundDemo.role,
            unitName: foundDemo.label
          };
          const fallbackToken = `local-token-${Date.now()}`;
          setToken(fallbackToken);
          setUser(fallbackUser);
          localStorage.setItem(AUTH_TOKEN_KEY, fallbackToken);
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(fallbackUser));
          setIsLoading(false);
          return { success: true };
        }
        throw new Error('Username atau kata sandi tidak valid.');
      }

      setToken(result.token);
      setUser(result.user);
      localStorage.setItem(AUTH_TOKEN_KEY, result.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
      setIsLoading(false);
      return { success: true };
    } catch (err) {
      setAuthError(err.message || 'Kredensial tidak valid.');
      setIsLoading(false);
      return { success: false, message: err.message };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        authError,
        login,
        logout,
        demoAccounts
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
