import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios';
import { SafeStorage } from '../utils/storage';
import { API_ROUTES, STORAGE_KEYS } from '../constants';
import { ApiError } from '../types';
import {
  logApiRequest,
  logApiResponse,
  logApiError,
  debugNetworkConfig,
} from '../utils';

declare const process:
  | {
      env?: Record<string, string | undefined>;
    }
  | undefined;

// Debug network configuration on app start
debugNetworkConfig();

// Get API base URL from environment
const API_BASE_URL =
  process?.env?.API_BASE_URL || 'http://10.48.91.79:8000/api/v1';
const API_TIMEOUT = parseInt(process?.env?.API_TIMEOUT || '30000', 10);

const isObject = (value: unknown): value is Record<string, any> => {
  return typeof value === 'object' && value !== null;
};

export const unwrapApiData = <T>(payload: any): T => {
  if (isObject(payload) && 'data' in payload) {
    return payload.data as T;
  }
  return payload as T;
};

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (reason?: any) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private processQueue(error: any, token: string | null = null): void {
    this.failedQueue.forEach(prom => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });

    this.failedQueue = [];
  }

  private setupInterceptors(): void {
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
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
      },
    );

    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean;
        };

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then(token => {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
                return this.client(originalRequest);
              })
              .catch(err => {
                return Promise.reject(err);
              });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const accessToken = await SafeStorage.getItem(
              STORAGE_KEYS.ACCESS_TOKEN,
            );

            if (accessToken) {
              const response = await this.client.post(
                API_ROUTES.AUTH.REFRESH,
                {},
                {
                  headers: {
                    Authorization: `Bearer ${accessToken}`,
                  },
                  skipAuth: true,
                } as any,
              );

              const token = response.data?.data?.token || response.data?.token;

              if (!token) {
                throw new Error('Invalid refresh token response');
              }

              await SafeStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);

              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }

              this.processQueue(null, token);

              return this.client(originalRequest);
            }
          } catch (refreshError) {
            this.processQueue(refreshError, null);

            await SafeStorage.multiRemove([
              STORAGE_KEYS.ACCESS_TOKEN,
              STORAGE_KEYS.USER_DATA,
            ]);

            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        const apiError: ApiError = {
          message:
            (error.response?.data as any)?.message ||
            (error as any)?.message ||
            'Terjadi kesalahan. Silakan coba lagi.',
          code: (error.response?.data as any)?.code,
          errors: (error.response?.data as any)?.errors,
          status: error.response?.status,
        };

        return Promise.reject(apiError);
      },
    );
  }

  async get<T>(
    url: string,
    params?: any,
    options?: { skipAuth?: boolean },
  ): Promise<T> {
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

  async post<T>(
    url: string,
    data?: any,
    options?: { skipAuth?: boolean },
  ): Promise<T> {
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

  async put<T>(
    url: string,
    data?: any,
    options?: { skipAuth?: boolean },
  ): Promise<T> {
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

  async patch<T>(
    url: string,
    data?: any,
    options?: { skipAuth?: boolean },
  ): Promise<T> {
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

  async upload<T>(
    url: string,
    formData: FormData,
    onProgress?: (progress: number) => void,
  ): Promise<T> {
    const response = await this.client.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: progressEvent => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          onProgress(progress);
        }
      },
    });
    return response.data;
  }

  getInstance(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
