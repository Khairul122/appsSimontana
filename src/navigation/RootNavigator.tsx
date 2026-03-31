import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../context/AuthContext';
import { Colors, Spacing, Typography, Layout } from '../theme';
import { SplashScreen } from '../components/common/SplashScreen';
import AppDialog from '../components/common/AppDialog';

// Types
import {
  AuthStackParamList,
  MainTabParamList,
  RootStackParamList,
} from '../types/navigation';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main Screens
import HomeScreen from '../screens/HomeScreen';
import LaporanListScreen from '../screens/laporan/LaporanListScreen';
import LaporanFormScreen from '../screens/laporan/LaporanFormScreen';
import LaporanDetailScreen from '../screens/laporan/LaporanDetailScreen';
import GempaScreen from '../screens/bmkg/GempaScreen';
import CuacaScreen from '../screens/bmkg/CuacaScreen';
import PeringatanDiniScreen from '../screens/bmkg/PeringatanDiniScreen';
import ProfileScreen from '../screens/profile/ProfileScreen'; // from Phase 5

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const HomeTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Icon name="home" size={size} color={color} />
);

const LaporanTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Icon name="document-text" size={size} color={color} />
);

const GempaTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Icon name="pulse" size={size} color={color} />
);

const CuacaTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Icon name="partly-sunny" size={size} color={color} />
);

const ProfileTabIcon = ({ color, size }: { color: string; size: number }) => (
  <Icon name="person" size={size} color={color} />
);

// Auth Stack Navigator
const AuthNavigator = () => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
};

// Main Tab Navigator
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.text.tertiary,
        tabBarStyle: {
          backgroundColor: Colors.background.secondary,
          borderTopColor: Colors.border.light,
          height: Layout.tabBarHeight,
          paddingBottom: Spacing.sm,
          paddingTop: Spacing.xs,
          elevation: 10,
          shadowColor: Colors.shadow.default,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontFamily: Typography.fontFamily.medium,
          fontSize: Typography.fontSize.xs,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Beranda',
          tabBarIcon: HomeTabIcon,
        }}
      />
      <Tab.Screen
        name="Laporan"
        component={LaporanListScreen}
        options={{
          tabBarLabel: 'Laporan',
          tabBarIcon: LaporanTabIcon,
        }}
      />
      <Tab.Screen
        name="Gempa"
        component={GempaScreen}
        options={{
          tabBarLabel: 'Gempa',
          tabBarIcon: GempaTabIcon,
        }}
      />
      <Tab.Screen
        name="Cuaca"
        component={CuacaScreen}
        options={{
          tabBarLabel: 'Cuaca',
          tabBarIcon: CuacaTabIcon,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profil',
          tabBarIcon: ProfileTabIcon,
        }}
      />
    </Tab.Navigator>
  );
};

// Root Navigator
const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, justLoggedIn, clearJustLoggedIn } =
    useAuth();
  const [showSplash, setShowSplash] = useState(true);

  if (isLoading || showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <View style={styles.container}>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            headerStyle: { backgroundColor: Colors.background.primary },
            headerTintColor: Colors.text.primary,
            headerTitleStyle: { fontFamily: Typography.fontFamily.semibold },
          }}
        >
          {!isAuthenticated ? (
            <Stack.Screen name="Auth" component={AuthNavigator} />
          ) : (
            <>
              <Stack.Screen name="Main" component={MainTabNavigator} />
              <Stack.Screen
                name="LaporanForm"
                component={LaporanFormScreen}
                options={{
                  presentation: 'card',
                  headerShown: true,
                  title: 'Buat Laporan',
                }}
              />
              <Stack.Screen
                name="LaporanDetail"
                component={LaporanDetailScreen}
                options={{
                  presentation: 'card',
                  headerShown: true,
                  title: 'Detail Laporan',
                }}
              />
              <Stack.Screen
                name="PeringatanDini"
                component={PeringatanDiniScreen}
                options={{
                  presentation: 'card',
                  headerShown: true,
                  title: 'Peringatan Dini Cuaca',
                }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>

      <AppDialog
        visible={justLoggedIn}
        title="Login Berhasil"
        message="Selamat datang kembali di SIMONTANA."
        variant="success"
        onCancel={clearJustLoggedIn}
        onConfirm={clearJustLoggedIn}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default RootNavigator;
