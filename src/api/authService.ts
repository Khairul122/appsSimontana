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
  /**
   * Login user
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<{ data: AuthResponse }>(
        API_ROUTES.AUTH.LOGIN,
        credentials,
      );

      const authData = unwrapApiData<AuthResponse>(response);

      // Validate response data before saving
      if (!authData || !authData.token || !authData.user) {
        throw new Error('Invalid response from server');
      }

      // Save tokens and user data (JWT backend doesn't issue a separate refresh token in this implementation)
      await SafeStorage.multiSet([
        [STORAGE_KEYS.ACCESS_TOKEN, authData.token],
        [STORAGE_KEYS.USER_DATA, JSON.stringify(authData.user)],
      ]);

      return authData;
    } catch (error: any) {
      // Enhance error message
      if (error.message === 'Invalid response from server') {
        throw error;
      }
      throw error;
    }
  }

  /**
   * Register new user
   * NOTE: Does NOT auto-login. User must login manually after registration.
   * Backend returns user data without token.
   */
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    try {
      const response = await apiClient.post<{ data: RegisterResponse }>(
        API_ROUTES.AUTH.REGISTER,
        userData,
      );

      const registerData = unwrapApiData<RegisterResponse>(response);

      // Validate response data
      if (!registerData || !registerData.id || !registerData.username) {
        throw new Error('Invalid response from server');
      }

      // DO NOT auto-login after registration
      // User must login manually with their credentials

      return registerData;
    } catch (error: any) {
      // Enhance error message
      if (error.message === 'Invalid response from server') {
        throw error;
      }
      throw error;
    }
  }

  /**
   * Logout user
   * Response: { success: true, message: "Logout berhasil" }
   */
  async logout(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<{
        success: boolean;
        message: string;
      }>(API_ROUTES.AUTH.LOGOUT);

      // Return the response directly since apiClient.post returns the Axios Response Data
      return response;
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API call failed:', error);
      // Return default response
      return {
        success: true,
        message: 'Logout berhasil (offline)',
      };
    } finally {
      // Always clear local storage
      await SafeStorage.multiRemove([
        STORAGE_KEYS.ACCESS_TOKEN,
        STORAGE_KEYS.USER_DATA,
      ]);
    }
  }

  /**
   * Get current user info
   */
  async getCurrentUser(): Promise<User> {
    try {
      const response = await apiClient.get<{ data: User }>(API_ROUTES.AUTH.ME);
      const userData = unwrapApiData<User>(response);

      // Update cached user data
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
      // API expects the access token to be in the Authorization header.
      // We don't need to pass `{ refresh_token }` payload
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

  /**
   * Check token validity
   */
  async checkToken(): Promise<{ success: boolean; data?: any }> {
    try {
      // Just hits an endpoint to verify if token is valid
      const response = await apiClient.get<{ success: boolean; data: any }>(
        API_ROUTES.AUTH.CHECK_TOKEN,
      );
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get available roles
   */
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

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await SafeStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      return !!token;
    } catch {
      return false;
    }
  }

  /**
   * Get cached user data
   */
  async getCachedUser(): Promise<User | null> {
    try {
      const userData = await SafeStorage.getItem(STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch {
      return null;
    }
  }

  /**
   * Get access token
   */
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
