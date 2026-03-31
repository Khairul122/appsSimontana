import { authService } from '../../src/api/authService';
import { apiClient } from '../../src/api/apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock dependencies
jest.mock('../../src/api/apiClient', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
  },
  unwrapApiData: (payload: any) => payload?.data ?? payload,
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    setItem: jest.fn(),
    removeItem: jest.fn(),
    getItem: jest.fn(),
    multiSet: jest.fn(),
    multiGet: jest.fn(),
    multiRemove: jest.fn(),
  },
}));

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('login should store ACCESS_TOKEN and return user data', async () => {
    const mockAuthResponse = {
      data: {
        token: 'mock-jwt-token-123',
        token_type: 'Bearer',
        expires_in: 3600,
        user: { id: 1, nama: 'John Doe', role: 'Warga' },
      },
    };

    (apiClient.post as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

    const result = await authService.login({
      username: 'johndoe',
      password: 'password123',
    });

    // Should hit login endpoint
    expect(apiClient.post).toHaveBeenCalledWith('/auth/login', {
      username: 'johndoe',
      password: 'password123',
    });

    expect(AsyncStorage.multiSet).toHaveBeenCalledWith([
      ['@simonta_access_token', 'mock-jwt-token-123'],
      ['@simonta_user_data', JSON.stringify(mockAuthResponse.data.user)],
    ]);

    // Should return the AuthResponse
    expect(result).toEqual(mockAuthResponse.data);
  });

  it('logout should remove ACCESS_TOKEN', async () => {
    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      success: true,
      message: 'Logged out',
    });

    await authService.logout();

    expect(apiClient.post).toHaveBeenCalledWith('/auth/logout');
    expect(AsyncStorage.multiRemove).toHaveBeenCalledWith([
      '@simonta_access_token',
      '@simonta_user_data',
    ]);
  });
});
