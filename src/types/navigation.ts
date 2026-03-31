import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Laporan: undefined;
  Cuaca: undefined;
  Gempa: undefined;
  Profile: undefined;
};

export type LaporanStackParamList = {
  LaporanList: undefined;
  LaporanForm: undefined;
  LaporanDetail: { id: number };
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  LaporanForm: undefined;
  LaporanDetail: { id: number };
  PeringatanDini: undefined;
  WilayahPicker: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
