import { Platform } from 'react-native';

export const getApiBaseUrl = (customIp?: string): string => {
  if (customIp) {
    return `http://${customIp}:8000/api/v1`;
  }

  if (Platform.OS === 'android' && !Platform.isTesting) {
    const isEmulator = __DEV__;

    if (isEmulator) {
      return 'http://10.0.2.2:8000/api/v1';
    }
  }

  if (Platform.OS === 'ios' && __DEV__) {
    return 'http://localhost:8000/api/v1';
  }

  return 'http://localhost:8000/api/v1';
};

export const isEmulator = (): boolean => {
  return __DEV__;
};

export const isPhysicalDevice = (): boolean => {
  return !__DEV__;
};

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
