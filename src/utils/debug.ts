import { getPlatformInfo } from './platform';

/**
 * Debug utility to check network configuration
 * Call this from your app to see current platform settings
 */
export const debugNetworkConfig = () => {
  if (__DEV__) {
    const info = getPlatformInfo();

    console.log('╔════════════════════════════════════════╗');
    console.log('║   SIMONTA BENCANA - Network Debug     ║');
    console.log('╚════════════════════════════════════════╝');
    console.log('');
    console.log('📱 Platform Information:');
    console.log('   OS:', info.OS);
    console.log('   Version:', info.version);
    console.log('   Mode:', info.isDev ? 'Development' : 'Production');
    console.log('   Device Type:', info.isPhysical ? 'Physical' : 'Emulator');
    console.log('');
    console.log('🌐 Network Configuration:');
    console.log('   Recommended API URL:', info.recommendedUrl);
    console.log('');
    console.log('💡 Tips:');
    if (info.isAndroid && !info.isPhysical) {
      console.log('   ✓ Running on Android Emulator');
      console.log('   ✓ Using 10.0.2.2 to access host machine');
    } else if (info.isIOS && !info.isPhysical) {
      console.log('   ✓ Running on iOS Simulator');
      console.log('   ✓ Can use localhost to access host machine');
    } else {
      console.log('   ⚠️  Running on Physical Device');
      console.log('   ⚠️  Make sure your device and computer are on the same WiFi');
      console.log('   ⚠️  Use your computer\'s IP address instead of localhost');
      console.log('   ⚠️  Check NETWORK_GUIDE.md for more info');
    }
    console.log('');
    console.log('═════════════════════════════════════════');
    console.log('');
  }
};

/**
 * Log API requests in development
 */
export const logApiRequest = (url: string, method: string, data?: any) => {
  if (__DEV__) {
    console.log('🌐 API Request:');
    console.log('   Method:', method);
    console.log('   URL:', url);
    if (data) {
      console.log('   Data:', JSON.stringify(data, null, 2));
    }
  }
};

/**
 * Log API responses in development
 */
export const logApiResponse = (url: string, response: any) => {
  if (__DEV__) {
    console.log('✅ API Response:');
    console.log('   URL:', url);
    console.log('   Status:', 'Success');
    console.log('   Data:', JSON.stringify(response, null, 2));
  }
};

/**
 * Log API errors in development
 */
export const logApiError = (url: string, error: any) => {
  if (__DEV__) {
    console.log('❌ API Error:');
    console.log('   URL:', url);
    console.log('   Error:', error.message || 'Unknown error');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
};
