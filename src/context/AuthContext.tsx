import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  ReactNode,
} from 'react';
import {
  User,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
} from '../types';
import { authService } from '../api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  justLoggedIn: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<RegisterResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearJustLoggedIn: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  // Load user from storage on app start
  useEffect(() => {
    loadUserFromStorage();
  }, []);

  const loadUserFromStorage = async () => {
    try {
      const userData = await authService.getCachedUser();
      const isAuth = await authService.isAuthenticated();

      if (userData && isAuth) {
        try {
          // Verify token with backend
          await authService.checkToken();
          setUser(userData);
        } catch {
          // Token is invalid/expired
          console.log('Token check failed, logging out');
          await authService.logout();
          setUser(null);
        }
      }
    } catch (err) {
      console.error('Error loading user from storage:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginRequest) => {
    try {
      const authData = await authService.login(credentials);
      setUser(authData.user);
      setJustLoggedIn(true);
    } catch (error) {
      throw error;
    }
  };

  const register = async (
    userData: RegisterRequest,
  ): Promise<RegisterResponse> => {
    try {
      const registerData = await authService.register(userData);

      // DO NOT auto-login after registration
      // User must login manually with their credentials
      // This is expected behavior since backend doesn't return token on registration

      return registerData;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      const response = await authService.logout();
      console.log('Logout response:', response.message);
      setUser(null);
      setJustLoggedIn(false);
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local state even if API call fails
      setUser(null);
      setJustLoggedIn(false);
    }
  };

  const clearJustLoggedIn = () => {
    setJustLoggedIn(false);
  };

  const refreshUser = async () => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('Error refreshing user:', error);
      // If refresh fails, clear user data
      await logout();
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    justLoggedIn,
    login,
    register,
    logout,
    refreshUser,
    clearJustLoggedIn,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
