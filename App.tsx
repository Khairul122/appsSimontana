/**
 * SIMONTA BENCANA - Sistem Informasi Monitoring Bencana
 * Aplikasi React Native untuk Pelaporan dan Monitoring Bencana
 *
 * @format
 */

import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { QueryProvider } from './src/context/QueryProvider';
import RootNavigator from './src/navigation/RootNavigator';
import { Colors } from './src/theme';

function App() {
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <AuthProvider>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={Colors.white}
          />
          <RootNavigator />
        </AuthProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
