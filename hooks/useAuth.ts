import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../types/authService';

export function useAuth() {
  const [authState, setAuthState] = useState({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false
  });

// hooks/useAuth.ts
useEffect(() => {
  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const userString = await AsyncStorage.getItem('user');
      
      console.log('Token exists:', !!token); // Debug
      console.log('User exists:', !!userString); // Debug

      setAuthState({
        user: userString ? JSON.parse(userString) : null,
        token,
        isLoading: false,
        isAuthenticated: !!token
      });
    } catch (error) {
      console.error('Auth check error:', error);
      setAuthState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false
      });
    }
  };

  checkAuth();
}, []);

   const login = async (email: string, password: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const { access_token, user } = await authService.login({ email, password });
      
      await Promise.all([
        AsyncStorage.setItem('access_token', access_token),
        AsyncStorage.setItem('user', JSON.stringify(user))
      ]);

      setAuthState({
        user,
        token: access_token,
        isLoading: false,
        isAuthenticated: true
      });

      return true;
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error };
    }
  };

   const logout = async () => {
    try {
      await AsyncStorage.multiRemove(['access_token', 'user']);
      setAuthState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false
      });
      return true;
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return {
    ...authState,
    login,
    logout  // Make sure this is included in the return object
  };
}