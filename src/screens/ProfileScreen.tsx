import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Card, Button, Badge } from '../components/common';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { AppAlert } from '../utils';

interface MenuItemProps {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon, label, value, onPress }) => (
  <TouchableOpacity
    style={styles.menuItem}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={styles.menuLeft}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <Text style={styles.menuLabel}>{label}</Text>
    </View>
    <View style={styles.menuRight}>
      {value && <Text style={styles.menuValue}>{value}</Text>}
      <Text style={styles.menuArrow}>›</Text>
    </View>
  </TouchableOpacity>
);

const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    AppAlert.logoutConfirm(async () => {
      try {
        await logout();
        AppAlert.success(
          'Sesi Berakhir',
          'Anda telah berhasil keluar dari sistem.',
        );
      } catch (error) {
        AppAlert.error('Keluar Gagal', error);
      }
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header Card */}
      <Card elevation="medium" padding="large">
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {user?.nama?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{user?.nama || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email || ''}</Text>
            <Badge
              text={user?.role || 'Warga'}
              variant="info"
              size="small"
              style={styles.roleBadge}
            />
          </View>
        </View>
      </Card>

      {/* Personal Information */}
      <Text style={styles.sectionTitle}>Informasi Pribadi</Text>
      <Card elevation="small" padding="medium">
        <MenuItem icon="👤" label="Nama Lengkap" value={user?.nama || '-'} />
        <MenuItem icon="📧" label="Email" value={user?.email || '-'} />
        <MenuItem
          icon="📱"
          label="Nomor Telepon"
          value={user?.no_telepon || 'Belum diisi'}
        />
        <MenuItem
          icon="📍"
          label="Alamat"
          value={user?.alamat || 'Belum diisi'}
        />
      </Card>

      {/* Account Settings */}
      <Text style={styles.sectionTitle}>Pengaturan Akun</Text>
      <Card elevation="small" padding="medium">
        <MenuItem
          icon="🔒"
          label="Ubah Password"
          onPress={() =>
            AppAlert.info(
              'Informasi Fitur',
              'Fitur pengubahan kata sandi sedang dalam tahap pengembangan.',
            )
          }
        />
        <MenuItem
          icon="✏️"
          label="Edit Profil"
          onPress={() =>
            AppAlert.info(
              'Informasi Fitur',
              'Fitur penyuntingan profil sedang dalam tahap pengembangan.',
            )
          }
        />
        <MenuItem
          icon="🌐"
          label="Bahasa"
          value="Indonesia"
          onPress={() =>
            AppAlert.info(
              'Informasi Fitur',
              'Fitur multi-bahasa sedang dalam tahap pengembangan.',
            )
          }
        />
      </Card>

      {/* App Information */}
      <Text style={styles.sectionTitle}>Informasi Aplikasi</Text>
      <Card elevation="small" padding="medium">
        <MenuItem icon="ℹ️" label="Versi Aplikasi" value="2.0.0" />
        <MenuItem
          icon="📄"
          label="Kebijakan Privasi"
          onPress={() =>
            AppAlert.info(
              'Informasi',
              'Halaman kebijakan privasi sedang dalam tahap pengembangan.',
            )
          }
        />
        <MenuItem
          icon="📜"
          label="Syarat & Ketentuan"
          onPress={() =>
            AppAlert.info(
              'Informasi',
              'Halaman syarat dan ketentuan sedang dalam tahap pengembangan.',
            )
          }
        />
        <MenuItem
          icon="💬"
          label="Hubungi Kami"
          onPress={() =>
            AppAlert.info(
              'Informasi',
              'Halaman layanan kontak sedang dalam tahap pengembangan.',
            )
          }
        />
      </Card>

      {/* Logout Button */}
      <Card elevation="small" padding="medium">
        <Button
          title="🚪 Keluar"
          onPress={handleLogout}
          variant="danger"
          fullWidth
          size="large"
        />
      </Card>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>SIMONTA BENCANA</Text>
        <Text style={styles.footerText}>Versi 2.0.0</Text>
        <Text style={styles.footerText}>© 2025</Text>
      </View>

      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  content: {
    padding: Spacing.lg,
  },
  profileHeader: {
    alignItems: 'center',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['4xl'],
    color: Colors.text.primary,
  },
  profileInfo: {
    alignItems: 'center',
  },
  userName: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  userEmail: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  roleBadge: {
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  menuLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuValue: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginRight: Spacing.sm,
  },
  menuArrow: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.tertiary,
  },
  footer: {
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  footerText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
});

export default ProfileScreen;
