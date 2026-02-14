import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VerifyTokenResponse } from '../api/auth';

const TOKEN_KEY = '@rizon_token';
const USER_KEY = '@rizon_user';

type User = { id: string; email: string };

type AuthState = {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  isRestored: boolean;
};

type AuthContextValue = AuthState & {
  setSession: (data: VerifyTokenResponse) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    user: null,
    isLoading: true,
    isRestored: false,
  });

  const setSession = useCallback(async (data: VerifyTokenResponse) => {
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setState({
      token: data.token,
      user: data.user,
      isLoading: false,
      isRestored: true,
    });
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    setState({ token: null, user: null, isLoading: false, isRestored: true });
  }, []);

  const restoreSession = useCallback(async () => {
    setState((s) => ({ ...s, isLoading: true }));
    try {
      const [token, userJson] = await Promise.all([
        AsyncStorage.getItem(TOKEN_KEY),
        AsyncStorage.getItem(USER_KEY),
      ]);
      if (token && userJson) {
        const user = JSON.parse(userJson) as User;
        setState({ token, user, isLoading: false, isRestored: true });
      } else {
        setState({ token: null, user: null, isLoading: false, isRestored: true });
      }
    } catch {
      setState({ token: null, user: null, isLoading: false, isRestored: true });
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const value: AuthContextValue = {
    ...state,
    setSession,
    logout,
    restoreSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
