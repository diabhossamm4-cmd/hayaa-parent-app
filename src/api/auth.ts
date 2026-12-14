/**
 * Authentication API Endpoints
 * Real API calls for authentication operations
 * Based on OpenAPI spec - uses multipart/form-data
 */

import apiClient from "./client";

// Local auth types (moved from shared types file)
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
  name: string;
  phone: string;
  role: "trainer" | "parent" | "admin";
  avatar?: string;
  profileImage?: string;
  location?: string;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

/**
 * Auth API Response Types
 */
export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export interface ProfileResponse {
  user: User;
}


/**
 * Auth API Endpoints
 */
export const authApi = {
  /**
   * Login
   * POST /login
   * Content-Type: multipart/form-data
   */
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post<any, any>("/login", {
      email: credentials.email,
      password: credentials.password,
    });
    // Sends JSON with Content-Type: application/json (axios default)

    // Backend response structure:
    // { success: true, message: "login successfully", data: { token: "...", user: {...} } }
    // Note: Axios interceptor already returns response.data, so response = { success, message, data }

    if (response.success && response.data) {
      const { token, user } = response.data;
      return {
        user: user,
        tokens: {
          accessToken: token,
          refreshToken: "", // Backend doesn't provide refresh token
        },
      };
    }

    // Fallback for other response structures
    if (response.data?.token) {
      return {
        user: response.data.user,
        tokens: {
          accessToken: response.data.token,
          refreshToken: "",
        },
      };
    }

    // If response has token directly (different backend structure)
    if (response.token) {
      return {
        user: response.user,
        tokens: {
          accessToken: response.token,
          refreshToken: "",
        },
      };
    }

    throw new Error(
      response.message || "Login failed - unexpected response format",
    );
  },

  /**
   * Get User Profile
   * GET /profile
   */
  getProfile: async (): Promise<ProfileResponse> => {
    const response = await apiClient.get<any, any>("/profile");

    // Handle response structure: { success, data: { user: {...} } }
    if (response.success && response.data?.user && typeof response.data.user === 'object') {
      return { user: response.data.user };
    }
    // Fallback: { success, data: {...} }
    if (response.success && response.data && typeof response.data === 'object') {
      return { user: response.data };
    }
    if (response.user && typeof response.user === 'object') {
      return { user: response.user };
    }
    return response;
  },

  /**
   * Edit Profile
   * POST /edit/profile
   * Content-Type: application/json
   * Fields: name {en, ar}, phone, image (optional base64 string)
   */
  editProfile: async (data: {
    nameEn?: string;
    nameAr?: string;
    phone?: string;
    image?: string; // base64 data URI
  }): Promise<ProfileResponse> => {
    const nameEn = data.nameEn || data.nameAr || '';
    const nameAr = data.nameAr || data.nameEn || '';

    const body: any = {
      name: { en: nameEn, ar: nameAr },
      ...(data.phone ? { phone: data.phone } : {}),
      ...(data.image ? { image: data.image } : {}),
    };

    const response = await apiClient.post<any, any>("/edit/profile", body);

    if (response.success && response.data?.user && typeof response.data.user === 'object') {
      return { user: response.data.user };
    }
    if (response.success && response.data && typeof response.data === 'object') {
      return { user: response.data };
    }
    return response;
  },

  /**
   * Logout
   * POST /logout (optional - can be client-side only)
   */
  logout: async (): Promise<void> => {
    return Promise.resolve();
  },

  storeFcmToken: async (token: string, deviceType: 'android' | 'ios'): Promise<void> => {
    await apiClient.post('/device/fcm-token', { token, device_type: deviceType });
  },

  deleteFcmToken: async (token: string): Promise<void> => {
    await apiClient.delete('/device/fcm-token', { data: { token } });
  },

  /**
   * Forgot Password - Send Reset Email
   * POST /reset/password/email
   * Content-Type: multipart/form-data
   */
  forgotPassword: async (data: ForgotPasswordData): Promise<void> => {
    await apiClient.post("/reset/password/email", { email: data.email });
  },

  /**
   * Reset Password
   * POST /reset/password
   * Content-Type: multipart/form-data
   * Fields: token, password, password_confirmation
   */
  resetPassword: async (data: ResetPasswordData): Promise<void> => {
    await apiClient.post("/reset/password", {
      token: data.code,
      password: data.newPassword,
      password_confirmation: data.newPassword,
    });
  },

  /**
   * Verify Token
   * Uses GET /profile to verify
   */
  verifyToken: async (): Promise<{ valid: boolean; user?: User }> => {
    try {
      const response = await authApi.getProfile();
      return {
        valid: true,
        user: response.user,
      };
    } catch (error) {
      return {
        valid: false,
      };
    }
  },

  /**
   * Update Password
   * POST /update/password
   * Content-Type: multipart/form-data
   * Fields: current_password, new_password, new_password_confirmation
   */
  updatePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> => {
    await apiClient.post("/update/password", {
      current_password: data.currentPassword,
      new_password: data.newPassword,
      new_password_confirmation: data.newPassword,
    });
  },

  /**
   * Refresh Token
   * POST /refresh
   */
  refreshToken: async (): Promise<{ token: string }> => {
    const response = await apiClient.post<any, any>("/refresh");
    return response;
  },

  /**
   * Delete Account
   * DELETE /account (if endpoint exists)
   */
  deleteAccount: async (): Promise<void> => {
    await apiClient.delete("/account");
  },
};

export default authApi;
