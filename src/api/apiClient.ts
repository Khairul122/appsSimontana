import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { SafeStorage } from '../utils/storage';
import { API_ROUTES, STORAGE_KEYS } from '../constants';
import { ApiError } from '../types';
import { logApiRequest, logApiResponse, logApiError, debugNetworkConfig } from '../utils';

// Debug network configuration on app start
debugNetworkConfig();

// Get API base URL from environment
const API_BASE_URL = process.env.API_BASE_URL || 'http://10.0.2.2:8000/api';
const API_TIMEOUT = parseInt(process.env.API_TIMEOUT || '30000', 10);

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        // Check if this is a public endpoint (no auth required)
        const skipAuth = (config as any).skipAuth === true;

        if (!skipAuth) {
          const token = await SafeStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Handle 401 Unauthorized - Token expired
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            // Try to refresh token
            const refreshToken = await SafeStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

            if (refreshToken) {
              const response = await this.client.post(API_ROUTES.AUTH.REFRESH, {
                refresh_token: refreshToken,
              });

              const token = response.data?.data?.token;

              // Validate token exists before saving
              if (!token) {
                throw new Error('Invalid refresh token response');
              }

              // Save new token
              await SafeStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);

              // Update authorization header
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }

              // Retry original request
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, clear tokens and redirect to login
            await SafeStorage.multiRemove([
              STORAGE_KEYS.ACCESS_TOKEN,
              STORAGE_KEYS.REFRESH_TOKEN,
              STORAGE_KEYS.USER_DATA,
            ]);
            // You can emit an event here to trigger logout navigation
            return Promise.reject(refreshError);
          }
        }

        // Handle other errors
        const apiError: ApiError = {
          message: (error.response?.data as any)?.message || 'Terjadi kesalahan. Silakan coba lagi.',
          errors: (error.response?.data as any)?.errors,
          status: error.response?.status,
        };

        return Promise.reject(apiError);
      }
    );
  }

  // Generic GET request
  async get<T>(url: string, params?: any, options?: { skipAuth?: boolean }): Promise<T> {
    const fullUrl = API_BASE_URL + url;
    logApiRequest(fullUrl, 'GET', params);

    try {
      const response = await this.client.get<T>(url, {
        params,
        ...options,
      } as any);
      logApiResponse(fullUrl, response.data);
      return response.data;
    } catch (error) {
      logApiError(fullUrl, error);
      throw error;
    }
  }

  // Generic POST request
  async post<T>(url: string, data?: any, options?: { skipAuth?: boolean }): Promise<T> {
    const fullUrl = API_BASE_URL + url;
    logApiRequest(fullUrl, 'POST', data);

    try {
      const response = await this.client.post<T>(url, data, options as any);
      logApiResponse(fullUrl, response.data);
      return response.data;
    } catch (error) {
      logApiError(fullUrl, error);
      throw error;
    }
  }

  // Generic PUT request
  async put<T>(url: string, data?: any, options?: { skipAuth?: boolean }): Promise<T> {
    const fullUrl = API_BASE_URL + url;
    logApiRequest(fullUrl, 'PUT', data);

    try {
      const response = await this.client.put<T>(url, data, options as any);
      logApiResponse(fullUrl, response.data);
      return response.data;
    } catch (error) {
      logApiError(fullUrl, error);
      throw error;
    }
  }

  // Generic PATCH request
  async patch<T>(url: string, data?: any, options?: { skipAuth?: boolean }): Promise<T> {
    const fullUrl = API_BASE_URL + url;
    logApiRequest(fullUrl, 'PATCH', data);

    try {
      const response = await this.client.patch<T>(url, data, options as any);
      logApiResponse(fullUrl, response.data);
      return response.data;
    } catch (error) {
      logApiError(fullUrl, error);
      throw error;
    }
  }

  // Generic DELETE request
  async delete<T>(url: string, options?: { skipAuth?: boolean }): Promise<T> {
    const fullUrl = API_BASE_URL + url;
    logApiRequest(fullUrl, 'DELETE');

    try {
      const response = await this.client.delete<T>(url, options as any);
      logApiResponse(fullUrl, response.data);
      return response.data;
    } catch (error) {
      logApiError(fullUrl, error);
      throw error;
    }
  }

  // Upload file with progress
  async upload<T>(url: string, formData: FormData, onProgress?: (progress: number) => void): Promise<T> {
    const response = await this.client.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  }

  // Get the raw axios instance for custom requests
  getInstance(): AxiosInstance {
    return this.client;
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
export default apiClient;
