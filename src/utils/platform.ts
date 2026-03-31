import { Platform } from 'react-native';

/**
 * Get the correct API base URL based on platform
 *
 * Android Emulator: 10.0.2.2 (special IP to host machine)
 * iOS Simulator: localhost (shares network with host)
 * Physical Device: Need to provide actual IP address
 */

export const getApiBaseUrl = (customIp?: string): string => {
  // If custom IP provided (for physical device)
  if (customIp) {
    return `http://${customIp}:8000/api/v1`;
  }

  // Android Emulator
  if (Platform.OS === 'android' && !Platform.isTesting) {
    // Check if running on emulator
    const isEmulator = __DEV__; // Running in development mode

    if (isEmulator) {
      return 'http://10.0.2.2:8000/api/v1';
    }
  }

  // iOS Simulator (can use localhost)
  if (Platform.OS === 'ios' && __DEV__) {
    return 'http://localhost:8000/api/v1';
  }

  // Default fallback (should be overridden with actual IP for physical devices)
  return 'http://localhost:8000/api/v1';
};

/**
 * Check if running on emulator
 */
export const isEmulator = (): boolean => {
  return __DEV__;
};

/**
 * Check if running on physical device
 */
export const isPhysicalDevice = (): boolean => {
  return !__DEV__;
};

/**
 * Get platform info for debugging
 */
export const getPlatformInfo = () => {
  return {
    OS: Platform.OS,
    isDev: __DEV__,
    isAndroid: Platform.OS === 'android',
    isIOS: Platform.OS === 'ios',
    version: Platform.Version,
    isEmulator: isEmulator(),
    isPhysical: isPhysicalDevice(),
    recommendedUrl: getApiBaseUrl(),
  };
};
