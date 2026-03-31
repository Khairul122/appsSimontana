import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../../context/AuthContext';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import AppDialog from '../../components/common/AppDialog';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loginDialog, setLoginDialog] = useState<{
    visible: boolean;
    title: string;
    message: string;
    variant: 'info' | 'success' | 'warning' | 'error';
  }>({
    visible: false,
    title: '',
    message: '',
    variant: 'info',
  });

  const navigation = useNavigation<any>();
  const { login, clearJustLoggedIn } = useAuth();

  const handleLogin = async () => {
    if (!username || !password) {
      const message = 'Username dan password wajib diisi';
      setErrorMsg(message);
      setLoginDialog({
        visible: true,
        title: 'Login Gagal',
        message,
        variant: 'warning',
      });
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      clearJustLoggedIn();
      await login({ username, password });
    } catch (error: any) {
      const message =
        error.message || 'Login gagal. Periksa kembali username dan password.';
      setErrorMsg(message);
      setLoginDialog({
        visible: true,
        title: 'Login Gagal',
        message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <LinearGradient colors={['#FFF7ED', '#E0F2FE']} style={styles.gradientBg}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerContainer}>
            <View style={styles.logoContainer}>
              <Icon
                name="shield-checkmark"
                size={64}
                color={Colors.accent.red}
              />
            </View>
            <Text style={styles.appName}>SIMONTANA</Text>
            <Text style={styles.tagline}>
              Sistem Informasi Manajemen Bencana
            </Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.welcomeText}>Masuk ke Akun Anda</Text>

            {errorMsg ? (
              <View style={styles.errorBanner}>
                <Icon name="warning" size={16} color={Colors.accent.red} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            <Input
              label="Username"
              placeholder="Masukkan username Anda"
              value={username}
              onChangeText={setUsername}
              icon={
                <Icon
                  name="person-outline"
                  size={20}
                  color={Colors.text.tertiary}
                />
              }
              autoCapitalize="none"
            />

            <Input
              label="Password"
              placeholder="Masukkan password Anda"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              icon={
                <Icon
                  name="lock-closed-outline"
                  size={20}
                  color={Colors.text.tertiary}
                />
              }
              rightIcon={
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Icon
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={Colors.text.tertiary}
                  />
                </TouchableOpacity>
              }
            />

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>Lupa Password?</Text>
            </TouchableOpacity>

            <Button
              title="Masuk"
              onPress={handleLogin}
              loading={loading}
              fullWidth
              variant="primary"
              style={styles.loginBtn}
            />

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Belum punya akun? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.registerLink}>Daftar Sekarang</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>

      <AppDialog
        visible={loginDialog.visible}
        title={loginDialog.title}
        message={loginDialog.message}
        variant={loginDialog.variant}
        onCancel={() => setLoginDialog(prev => ({ ...prev, visible: false }))}
        onConfirm={() => setLoginDialog(prev => ({ ...prev, visible: false }))}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientBg: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Layout.screenPadding.horizontal,
    justifyContent: 'center',
    paddingBottom: Spacing['4xl'],
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
    marginTop: Spacing['2xl'],
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(249, 115, 22, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.4)',
  },
  appName: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['3xl'],
    color: Colors.text.primary,
    letterSpacing: 2,
    marginBottom: 4,
  },
  tagline: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    letterSpacing: 0.5,
  },
  formContainer: {
    backgroundColor: Colors.background.secondary,
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border.light,
    elevation: 10,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  welcomeText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(215, 38, 56, 0.1)',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(215, 38, 56, 0.3)',
  },
  errorText: {
    flex: 1,
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.accent.red,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.xl,
    marginTop: -Spacing.sm,
  },
  forgotPasswordText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
  loginBtn: {
    marginBottom: Spacing.xl,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  registerLink: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.sm,
    color: Colors.primaryLight,
  },
});
