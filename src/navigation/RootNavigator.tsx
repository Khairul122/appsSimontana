import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { Colors, Spacing } from '../theme';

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
import ProfileScreen from '../screens/ProfileScreen';

// Types
type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  LaporanForm: undefined;
  LaporanDetail: { id: number };
};

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type MainTabParamList = {
  Home: undefined;
  Laporan: undefined;
  Gempa: undefined;
  Cuaca: undefined;
  Profile: undefined;
};

type LaporanStackParamList = {
  LaporanList: undefined;
  LaporanForm: undefined;
  LaporanDetail: { id: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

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
          paddingBottom: Spacing.sm,
          paddingTop: Spacing.sm,
          height: 60,
          borderTopWidth: 1,
          borderTopColor: Colors.border.light,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Beranda',
          // tabBarIcon: ({ color, size }) => (
          //   <Icon name="home" size={size} color={color} />
          // ),
        }}
      />
      <Tab.Screen
        name="Laporan"
        component={LaporanListScreen}
        options={{
          tabBarLabel: 'Laporan',
          // tabBarIcon: ({ color, size }) => (
          //   <Icon name="document-text" size={size} color={color} />
          // ),
        }}
      />
      <Tab.Screen
        name="Gempa"
        component={GempaScreen}
        options={{
          tabBarLabel: 'Gempa',
          // tabBarIcon: ({ color, size }) => (
          //   <Icon name="earthquake" size={size} color={color} />
          // ),
        }}
      />
      <Tab.Screen
        name="Cuaca"
        component={CuacaScreen}
        options={{
          tabBarLabel: 'Cuaca',
          // tabBarIcon: ({ color, size }) => (
          //   <Icon name="cloud" size={size} color={color} />
          // ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profil',
          // tabBarIcon: ({ color, size }) => (
          //   <Icon name="person" size={size} color={color} />
          // ),
        }}
      />
    </Tab.Navigator>
  );
};

// Root Navigator
const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    // You can show a splash screen here
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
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
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
