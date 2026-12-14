/**
 * Auth Slice - Authentication State Management
 */

import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from '../index';
import i18n from "../../locales/i18n.config";
import { authApi } from "../../api/auth";
import { tokenStorage, userStorage } from "../../utils/storage";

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

export interface User {
  id: string;
  email: string;
  name?: string | { ar?: string; en?: string };
  first_name?: string | { ar?: string; en?: string };
  last_name?: string | { ar?: string; en?: string };
  phone: string;
  role?: "trainer" | "parent" | "admin";
  isParent?: boolean;
  isAdmin?: boolean;
  isTrainer?: boolean;
  avatar?: string;
  profileImage?: string;
  image?: string;
  location?: string;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: AuthState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

/**
 * Async Thunks (Actions)
 */

// Login
export const login = createAsyncThunk(
  "auth/login",
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await authApi.login(credentials);

      
      // Normalize response data to handle different API structures
      // API might return { data: { token: "...", user: {...} } } or { tokens: {...}, user: {...} }
      const responseData = (response as any).data || response;
      const user = responseData.user || (response as any).user;
      const accessToken =
        responseData.token ||
        responseData.tokens?.accessToken ||
        (response as any).tokens?.accessToken;
      const refreshToken =
        responseData.refreshToken ||
        responseData.tokens?.refreshToken ||
        (response as any).tokens?.refreshToken;

      // Validate essential data
      if (!user || !accessToken) {
        console.error(
          "Invalid response structure - missing user or token:",
          response,
        );
        return rejectWithValue(i18n.t("auth.errors.invalidResponse"));
      }

      // Save tokens to secure storage
      if (accessToken && typeof accessToken === "string") {
        await tokenStorage.saveTokens(accessToken, refreshToken);
      }

      // Save user to storage
      await userStorage.saveUser(user);

      // Return normalized data structure expected by the reducer
      return { user, tokens: { accessToken, refreshToken } };
    } catch (error: any) {
      console.error("Login error:", error);
      return rejectWithValue(error.message || i18n.t("auth.errors.loginError"));
    }
  },
);

// Logout
export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authApi.logout();
      // Clear tokens and user data
      await tokenStorage.clearTokens();
      await userStorage.clearUser();
    } catch (error: any) {
      return rejectWithValue(
        error.message || i18n.t("auth.errors.logoutError"),
      );
    }
  },
);

// Forgot Password
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (data: ForgotPasswordData, { rejectWithValue }) => {
    try {
      await authApi.forgotPassword(data);
    } catch (error: any) {
      return rejectWithValue(
        error.message || i18n.t("auth.errors.forgotPasswordError"),
      );
    }
  },
);

// Reset Password
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (data: ResetPasswordData, { rejectWithValue }) => {
    try {
      await authApi.resetPassword(data);
    } catch (error: any) {
      return rejectWithValue(
        error.message || i18n.t("auth.errors.resetPasswordError"),
      );
    }
  },
);

// Load user from storage (on app start)
export const loadUserFromStorage = createAsyncThunk(
  "auth/loadUserFromStorage",
  async (_, { rejectWithValue }) => {
    try {
      const [accessToken, refreshToken, user] = await Promise.all([
        tokenStorage.getAccessToken(),
        tokenStorage.getRefreshToken(),
        userStorage.getUser<User>(),
      ]);

      if (!accessToken || !user) {
        throw new Error(i18n.t("auth.errors.noSavedData"));
      }

      return {
        user,
        tokens: {
          accessToken,
          refreshToken: refreshToken ?? undefined,
        },
      };
    } catch (error: any) {
      return rejectWithValue(
        error.message ,
      );
    }
  },
);

// Upload Profile Picture
export const uploadProfilePicture = createAsyncThunk(
  "auth/uploadProfilePicture",
  async (imageBase64: string, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const user = state.auth.user;
      const nameEn = typeof user?.name === 'object' ? (user.name as any)?.en : user?.name;
      const nameAr = typeof user?.name === 'object' ? (user.name as any)?.ar : undefined;
      const response = await authApi.editProfile({
        image: imageBase64,
        nameEn: nameEn || undefined,
        nameAr: nameAr || undefined,
      });
      await userStorage.saveUser(response.user);
      return response.user;
    } catch (error: any) {
      return rejectWithValue(
        error.message || i18n.t("auth.errors.uploadImageError"),
      );
    }
  },
);

// Update Password
export const updatePassword = createAsyncThunk(
  "auth/updatePassword",
  async (
    data: { currentPassword: string; newPassword: string },
    { rejectWithValue }
  ) => {
    try {
      await authApi.updatePassword(data);
    } catch (error: any) {
      return rejectWithValue(
        error.message || i18n.t("auth.errors.updatePasswordError"),
      );
    }
  },
);

// Edit Profile
export const editProfile = createAsyncThunk(
  "auth/editProfile",
  async (
    data: { nameEn?: string; nameAr?: string; phone?: string; image?: string },
    { rejectWithValue }
  ) => {
    try {
      const { user: updatedUser } = await authApi.editProfile(data);
      // Preserve the name as object if we sent nameEn/nameAr (backend returns string only)
      if (data.nameEn || data.nameAr) {
        (updatedUser as any).name = {
          en: data.nameEn || data.nameAr,
          ar: data.nameAr || data.nameEn,
        };
      }
      // Save updated user to storage
      await userStorage.saveUser(updatedUser);
      return updatedUser;
    } catch (error: any) {
      return rejectWithValue(
        error.message || i18n.t("auth.errors.editProfileError"),
      );
    }
  },
);

// Get Profile
export const getProfile = createAsyncThunk(
  "auth/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      const { user } = await authApi.getProfile();
      await userStorage.saveUser(user);
      return user;
    } catch (error: any) {
      return rejectWithValue(
        error.message || i18n.t("auth.errors.getProfileError"),
      );
    }
  },
);

// Delete Account
export const deleteAccount = createAsyncThunk(
  "auth/deleteAccount",
  async (_, { rejectWithValue }) => {
    try {
      await authApi.deleteAccount();
      await tokenStorage.clearTokens();
      await userStorage.clearUser();
    } catch (error: any) {
      return rejectWithValue(
        error.message || i18n.t("auth.errors.deleteAccountError"),
      );
    }
  },
);

/**
 * Auth Slice
 */
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
    // Set user
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    // Clear auth state
    clearAuth: (state) => {
      state.user = null;
      state.tokens = null;
      state.isAuthenticated = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
        state.error = null;

        // Update token cache
        import("../../api/client").then(({ updateCachedToken }) => {
          updateCachedToken(action.payload.tokens.accessToken);
        });
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Logout
    builder
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
        state.error = null;

        // Clear token cache
        import("../../api/client").then(({ clearCachedToken }) => {
          clearCachedToken();
        });
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        // Still clear auth even if logout fails
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
      });

    // Forgot Password
    builder
      .addCase(forgotPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Reset Password
    builder
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Load user from storage
    builder
      .addCase(loadUserFromStorage.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadUserFromStorage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loadUserFromStorage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });

    // Upload Profile Picture
    builder
      .addCase(uploadProfilePicture.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadProfilePicture.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(uploadProfilePicture.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update Password
    builder
      .addCase(updatePassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePassword.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Edit Profile
    builder
      .addCase(editProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(editProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload
          ? { ...state.user, ...action.payload }
          : state.user;
        state.error = null;
      })
      .addCase(editProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Profile
    builder
      .addCase(getProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        // Merge with existing user to avoid losing fields not returned by API
        state.user = action.payload
          ? { ...state.user, ...action.payload }
          : state.user;
        state.error = null;
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete Account
    builder
      .addCase(deleteAccount.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteAccount.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(deleteAccount.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const { clearError, setUser, clearAuth } = authSlice.actions;

// Export reducer
export default authSlice.reducer;

// Selectors
export const selectAuth = (state: RootState) => state.auth;
export const selectUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated;
export const selectAuthLoading = (state: RootState) =>
  state.auth.isLoading;
export const selectAuthError = (state: RootState) => state.auth.error;
