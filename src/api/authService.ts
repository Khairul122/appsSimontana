import { apiClient } from './apiClient';
import { unwrapApiData } from './apiClient';
import { API_ROUTES } from '../constants';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  RegisterResponse,
  RefreshTokenResponse,
  User,
} from '../types';
import { SafeStorage } from '../utils/storage';
import { STORAGE_KEYS } from '../constants';

class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<{ data: AuthResponse }>(
        API_ROUTES.AUTH.LOGIN,
        credentials,
      );

      const authData = unwrapApiData<AuthResponse>(response);

      if (!authData || !authData.token || !authData.user) {
        throw new Error('Invalid response from server');
      }

      await SafeStorage.multiSet([
        [STORAGE_KEYS.ACCESS_TOKEN, authData.token],
        [STORAGE_KEYS.USER_DATA, JSON.stringify(authData.user)],
      ]);

      return authData;
    } catch (error: any) {
      if (error.message === 'Invalid response from server') {
        throw error;
      }
      throw error;
    }
  }

  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    try {
      const response = await apiClient.post<{ data: RegisterResponse }>(
        API_ROUTES.AUTH.REGISTER,
        userData,
      );

      const registerData = unwrapApiData<RegisterResponse>(response);

      if (!registerData || !registerData.id || !registerData.username) {
        throw new Error('Invalid response from server');
      }

      return registerData;
    } catch (error: any) {
      if (error.message === 'Invalid response from server') {
        throw error;
      }
      throw error;
    }
  }

  async logout(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{
        success: boolean;
        message: string;
      }>(API_ROUTES.AUTH.LOGOUT);

      return response;
    } catch (error) {
      console.error('Logout API call failed:', error);
      return {
        success: true,
        message: 'Logout berhasil (offline)',
      };
    } finally {
      await SafeStorage.multiRemove([
        STORAGE_KEYS.ACCESS_TOKEN,
        STORAGE_KEYS.USER_DATA,
      ]);
    }
  }

  async getCurrentUser(): Promise<User> {
    try {
      const response = await apiClient.get<{ data: User }>(API_ROUTES.AUTH.ME);
      const userData = unwrapApiData<User>(response);

      await SafeStorage.setItem(
        STORAGE_KEYS.USER_DATA,
        JSON.stringify(userData),
      );

      return userData;
    } catch (error) {
      throw error;
    }
  }

  async refreshToken(): Promise<RefreshTokenResponse> {
    try {
      const response = await apiClient.post<{ data: RefreshTokenResponse }>(
        API_ROUTES.AUTH.REFRESH,
      );

      const tokenData = unwrapApiData<RefreshTokenResponse>(response);

      if (tokenData && tokenData.token) {
        await SafeStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokenData.token);
      }

      return tokenData;
    } catch (error) {
      throw error;
    }
  }

  async checkToken(): Promise<{ success: boolean; data?: any }> {
    try {
      const response = await apiClient.get<{ success: boolean; data: any }>(
        API_ROUTES.AUTH.CHECK_TOKEN,
      );
      return response;
    } catch (error) {
      throw error;
    }
  }

  async getRoles(): Promise<string[]> {
    try {
      const response = await apiClient.get<{ data: string[] }>(
        API_ROUTES.AUTH.ROLES,
      );
      return unwrapApiData<string[]>(response);
    } catch (error) {
      throw error;
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await SafeStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      return !!token;
    } catch {
      return false;
    }
  }

  async getCachedUser(): Promise<User | null> {
    try {
      const userData = await SafeStorage.getItem(STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch {
      return null;
    }
  }

  async getAccessToken(): Promise<string | null> {
    try {
      return await SafeStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    } catch {
      return null;
    }
  }
}

export const authService = new AuthService();
export default authService;
