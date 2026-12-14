/**
 * Axios Client with Interceptors
 * Handles authentication, language, and error responses
 */

import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import i18n from "../locales/i18n.config";
import { tokenStorage, userStorage } from "../utils/storage";

// API Base URL - Update with your actual backend URL
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

// Token cache to avoid reading SecureStore on every request
let cachedAccessToken: string | null = null;

// Prevent multiple simultaneous refresh calls
let isRefreshing = false;
let failedQueue: { resolve: (token: string) => void; reject: (error: any) => void }[] = [];

// Prevent multiple simultaneous 401 redirects
let isRedirecting = false;

const processQueue = (error: any, token: string | null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

export const updateCachedToken = (token: string | null) => {
  cachedAccessToken = token;
};

export const clearCachedToken = () => {
  cachedAccessToken = null;
};

/**
 * Create Axios instance
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/**
 * Request Interceptor
 * Attaches Authorization token and Accept-Language header
 */
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      // Get current language
      const language = i18n.language || "en";
      config.headers["Accept-Language"] = language;

      // Use cached token, only read from SecureStore if cache is empty
      if (!cachedAccessToken) {
        cachedAccessToken = await tokenStorage.getAccessToken();
      }

      if (cachedAccessToken) {
        config.headers["Authorization"] = `Bearer ${cachedAccessToken}`;
      }
      if (config.url?.includes("login")) {
        config.headers["Authorization"] = ``;
      }

      // Force JSON content-type on all requests as requested
      config.headers["Content-Type"] = "application/json";

      return config;
    } catch (error) {
      console.error("Request interceptor error:", error);
      return config;
    }
  },
  (error) => {
    return Promise.reject(error);
  },
);

/**
 * Response Interceptor
 * Returns response.data directly and handles errors
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Return only the data from successful responses
    return response.data;
  },
  async (error: AxiosError) => {
    // Handle 401 Unauthorized - redirect to login immediately (no refresh retry)
    if (error.response?.status === 401) {
      const responseData: any = error.response?.data;
      const errorMsg = responseData?.message || "";

      const isPendingAccount =
        errorMsg.toLowerCase().includes("pending") ||
        errorMsg.toLowerCase().includes("waiting") ||
        errorMsg.toLowerCase().includes("approval");

      if (!isPendingAccount && !isRedirecting) {
        isRedirecting = true;
        try {
          await tokenStorage.clearTokens();
          clearCachedToken();
          const { store } = await import("../store");
          const { clearAuth } = await import("../store/slices/authSlice");
          store.dispatch(clearAuth());
        } catch (err) {
          console.error("Error clearing token on 401:", err);
        } finally {
          setTimeout(() => { isRedirecting = false; }, 2000);
        }
      }
      return Promise.reject(error);
    }

    // Handle error responses
    const errorMessage = getErrorMessage(error);

    // Show user-friendly error message (optional - can be handled by components instead)
    // Alert.alert('Error', errorMessage);

    return Promise.reject({
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
    });
  },
);

/**
 * Extract user-friendly error message from error response
 */
function getErrorMessage(error: AxiosError): string {
  if (error.response) {
    // Server responded with error status
    const data: any = error.response.data;
    
    // Log full error for debugging
    console.log("API Error Response:", JSON.stringify(data, null, 2));

    if (data?.message) {
      return data.message;
    }

    if (data?.error) {
      return typeof data.error === 'string' ? data.error : JSON.stringify(data.error);
    }

    if (data?.errors) {
      if (Array.isArray(data.errors)) {
        return data.errors.join(", ");
      }
      // Handle object errors like { "image": ["The image is required."] }
      if (typeof data.errors === 'object') {
        const errorMessages = Object.values(data.errors).flat();
        return errorMessages.join(", ");
      }
    }

    // Default messages based on status code
    switch (error.response.status) {
      case 400:
        return "Invalid request. Please check your input.";
      case 401:
        return "Authentication failed. Please login again.";
      case 403:
        return "You do not have permission to perform this action.";
      case 404:
        return "Resource not found.";
      case 422:
        return "Validation error. Please check your input.";
      case 500:
        return "Server error. Please try again later.";
      case 503:
        return "Service temporarily unavailable. Please try again later.";
      default:
        return `Request failed with status ${error.response.status}`;
    }
  // } else if (error.request) {
    // Request was made but no response received
    // return "Network error. Please check your internet connection.";
  } else {
    // Something else happened
    console.error("Unexpected error:", error);
    return error.message || "An unexpected error occurred.";
  }
}

/**
 * Upload file helper (for multipart/form-data)
 * Note: Do NOT set Content-Type manually - Axios/RN handles it automatically with boundary
 */
export const uploadFile = async (url: string, formData: FormData) => {
  console.log("Uploading to:", url);
  return apiClient.post(url, formData);
  // Interceptor handles Content-Type removal automatically (data instanceof FormData)
};

/** DEBUG ONLY - Test basic connectivity to the API host */
export const testConnectivity = async (): Promise<{ ok: boolean; status?: number; error?: string; code?: string }> => {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL?.replace('/api/v1', '') || '';
  try {
    const result = await axios.get(`${baseUrl}/`, { timeout: 5000 });
    console.log("CONNECTIVITY OK:", result.status);
    return { ok: true, status: result.status };
  } catch (e: any) {
    const info = { message: e.message, code: e.code, status: e.response?.status };
    console.error("CONNECTIVITY FAIL:", JSON.stringify(info));
    return { ok: false, error: e.message, code: e.code };
  }
};

export default apiClient;
