/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }: any) => children,
}));

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: () => {
    const Screen = ({ children }: any) => children || null;
    const Navigator = ({ children }: any) => children || null;
    return { Screen, Navigator };
  },
}));

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => {
    const Screen = ({ children }: any) => children || null;
    const Navigator = ({ children }: any) => children || null;
    return { Screen, Navigator };
  },
}));

jest.mock('react-native-vector-icons/Ionicons', () => 'Icon');
jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('react-native-geolocation-service', () => ({
  getCurrentPosition: jest.fn(),
}));
jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(),
  launchImageLibrary: jest.fn(),
}));
jest.mock('react-native-fs', () => ({
  stat: jest.fn(async () => ({ size: 1024 * 1024 })),
}));
jest.mock('react-native-compressor', () => ({
  Image: {
    compress: jest.fn(async (uri: string) => uri),
  },
  Video: {
    compress: jest.fn(async (uri: string) => uri),
  },
}));
jest.mock('react-native-webview', () => ({
  WebView: 'WebView',
}));

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
