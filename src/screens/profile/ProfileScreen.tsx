import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { GradientCard } from '../../components/common/GradientCard';
import Icon from 'react-native-vector-icons/Ionicons';
import { apiClient } from '../../api/apiClient';
import { API_ROUTES } from '../../constants';
import AppDialog from '../../components/common/AppDialog';

export const ProfileScreen = () => {
  const { user, logout, refreshUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [dialogState, setDialogState] = useState<{
    visible: boolean;
    title: string;
    message: string;
    variant: 'info' | 'success' | 'warning' | 'error';
    onConfirm?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
    variant: 'info',
  });

  const [nama, setNama] = useState(user?.nama || '');
  const [telepon, setTelepon] = useState(user?.no_telepon || '');
  const [alamat, setAlamat] = useState(user?.alamat || '');

  const showInfoDialog = (
    title: string,
    message: string,
    variant: 'info' | 'success' | 'warning' | 'error' = 'info',
    onConfirm?: () => void,
  ) => {
    setDialogState({
      visible: true,
      title,
      message,
      variant,
      onConfirm,
    });
  };

  const hideInfoDialog = () => {
    setDialogState(prev => ({ ...prev, visible: false }));
  };

  const handleLogout = async () => {
    setShowLogoutConfirm(false);
    showInfoDialog(
      'Logout Berhasil',
      'Anda akan keluar dari aplikasi.',
      'success',
      async () => {
        hideInfoDialog();
        await logout();
      },
    );
  };

  const handleSave = async () => {
    if (!nama.trim()) {
      showInfoDialog('Data Tidak Valid', 'Nama tidak boleh kosong', 'warning');
      return;
    }

    try {
      setIsSaving(true);

      // Call update profile endpoint (assuming PUT /users/profile)
      await apiClient.put(API_ROUTES.USERS.PROFILE, {
        nama,
        no_telepon: telepon,
        alamat,
      });

      // Refresh user data in AuthContext
      await refreshUser();

      setIsEditing(false);
      showInfoDialog('Sukses', 'Profil berhasil diperbarui', 'success');
    } catch (error: any) {
      showInfoDialog(
        'Gagal',
        error?.message || 'Gagal memperbarui profil',
        'error',
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return (
      <ActivityIndicator
        color={Colors.primary}
        style={styles.loadingIndicator}
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <GradientCard variant="hero" padding="large">
        <View style={styles.headerContent}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user.nama.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.userName}>{user.nama}</Text>
            <Text style={styles.userRole}>{user.role}</Text>
          </View>
        </View>
      </GradientCard>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Informasi Pribadi</Text>
          <Button
            title={isEditing ? 'Batal' : 'Edit Profil'}
            variant="ghost"
            size="small"
            icon={
              <Icon
                name={isEditing ? 'close' : 'pencil'}
                size={16}
                color={Colors.primary}
              />
            }
            onPress={() => {
              if (isEditing) {
                // reset
                setNama(user?.nama || '');
                setTelepon(user?.no_telepon || '');
                setAlamat(user?.alamat || '');
              }
              setIsEditing(!isEditing);
            }}
          />
        </View>

        <View style={styles.card}>
          <Input
            label="Email"
            value={user.email}
            onChangeText={() => {}}
            editable={false}
            placeholder="- "
            keyboardType="email-address"
          />
          <Input
            label="Nama Lengkap"
            value={nama}
            onChangeText={setNama}
            editable={isEditing}
            placeholder="Masukkan nama lengkap"
          />
          <Input
            label="Nomor Telepon"
            value={telepon}
            onChangeText={setTelepon}
            editable={isEditing}
            placeholder="Masukkan nomor telepon"
            keyboardType="phone-pad"
          />
          <Input
            label="Alamat Lengkap"
            value={alamat}
            onChangeText={setAlamat}
            editable={isEditing}
            placeholder="Masukkan alamat lengkap"
            multiline
            numberOfLines={3}
          />

          {isEditing && (
            <Button
              title="Simpan Perubahan"
              variant="success"
              fullWidth
              loading={isSaving}
              onPress={handleSave}
              style={{ marginTop: Spacing.md }}
            />
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pengaturan Akun</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.actionRow}
            onPress={() => setShowLogoutConfirm(true)}
          >
            <View style={styles.actionLeft}>
              <View
                style={[
                  styles.iconWrapper,
                  { backgroundColor: Colors.accent.red + '20' },
                ]}
              >
                <Icon name="log-out" size={20} color={Colors.accent.red} />
              </View>
              <Text style={[styles.actionText, { color: Colors.accent.red }]}>
                Keluar (Logout)
              </Text>
            </View>
            <Icon
              name="chevron-forward"
              size={20}
              color={Colors.text.tertiary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <AppDialog
        visible={showLogoutConfirm}
        title="Konfirmasi Logout"
        message="Apakah Anda yakin ingin keluar dari aplikasi?"
        variant="warning"
        showCancel
        confirmText="Logout"
        cancelText="Batal"
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
      />

      <AppDialog
        visible={dialogState.visible}
        title={dialogState.title}
        message={dialogState.message}
        variant={dialogState.variant}
        confirmText="OK"
        onCancel={hideInfoDialog}
        onConfirm={() => {
          if (dialogState.onConfirm) {
            dialogState.onConfirm();
            return;
          }
          hideInfoDialog();
        }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollContent: {
    padding: Layout.screenPadding.horizontal,
    paddingBottom: Spacing['4xl'],
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
    borderWidth: 2,
    borderColor: Colors.border.focus,
  },
  avatarText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['2xl'],
    color: Colors.text.primary,
  },
  headerTextContainer: {
    flex: 1,
  },
  userName: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  userRole: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.accent.safe,
  },
  section: {
    marginTop: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  card: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  actionText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.light,
    marginVertical: Spacing.md,
  },
  loadingIndicator: {
    flex: 1,
  },
});

export default ProfileScreen;
