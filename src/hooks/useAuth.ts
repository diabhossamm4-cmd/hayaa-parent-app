/**
 * useAuth Hook - Authentication Hook
 */

import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  login,
  logout,
  forgotPassword,
  resetPassword,
  loadUserFromStorage,
  clearError,
  clearAuth,
  selectAuth,
  selectUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAuthError,
} from '../store/slices/authSlice';
import { tokenStorage } from '../utils/storage';
import { clearCachedToken } from '../api/client';
import { registerFcmToken, unregisterFcmToken } from './useFcmToken';

// Local auth types (inlined from shared types)
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  email: string;
  code: string;
  newPassword: string;
}

export const useAuth = () => {
  const dispatch = useAppDispatch();

  // Selectors
  const auth = useAppSelector(selectAuth);
  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);

  // Actions
  const handleLogin = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        const result = await dispatch(login(credentials)).unwrap();
        // Role check — this app is for parents only
        const user = result?.user;
        const isParent = user?.isParent === true || user?.role === 'parent';
        if (user && !isParent) {
          await tokenStorage.clearTokens();
          clearCachedToken();
          dispatch(clearAuth());
          return { success: false, error: 'هذا التطبيق مخصص للوالدين فقط' };
        }
        registerFcmToken().catch(() => {});
        return { success: true };
      } catch (error: any) {
        return { success: false, error: error || 'فشل تسجيل الدخول' };
      }
    },
    [dispatch]
  );

  const handleLogout = useCallback(async () => {
    try {
      await unregisterFcmToken().catch(() => {});
      await dispatch(logout()).unwrap();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error || 'فشل تسجيل الخروج' };
    }
  }, [dispatch]);

  const handleForgotPassword = useCallback(
    async (data: ForgotPasswordData) => {
      try {
        await dispatch(forgotPassword(data)).unwrap();
        return { success: true };
      } catch (error: any) {
        return { success: false, error: error || 'فشل إرسال رابط استعادة كلمة المرور' };
      }
    },
    [dispatch]
  );

  const handleResetPassword = useCallback(
    async (data: ResetPasswordData) => {
      try {
        await dispatch(resetPassword(data)).unwrap();
        return { success: true };
      } catch (error: any) {
        return { success: false, error: error || 'فشل إعادة تعيين كلمة المرور' };
      }
    },
    [dispatch]
  );

  const loadUser = useCallback(async () => {
    try {
      await dispatch(loadUserFromStorage()).unwrap();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error || 'فشل تحميل بيانات المستخدم' };
    }
  }, [dispatch]);

  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    auth,
    user,
    isAuthenticated,
    isLoading,
    error,

    // Actions
    login: handleLogin,
    logout: handleLogout,
    forgotPassword: handleForgotPassword,
    resetPassword: handleResetPassword,
    loadUser,
    clearError: clearAuthError,
  };
};
