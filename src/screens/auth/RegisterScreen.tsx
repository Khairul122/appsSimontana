import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { authService } from '../../api/authService';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { WilayahPicker } from '../../components/forms/WilayahPicker';

export default function RegisterScreen() {
  const navigation = useNavigation<any>();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [noTelepon, setNoTelepon] = useState('');
  const [idDesa, setIdDesa] = useState<number | null>(null);

  const [showPassword] = useState(false);

  const handleNext = () => {
    if (!nama || !username || !email || !password || !passwordConfirmation) {
      Alert.alert('Gagal', 'Semua field di formulir pertama wajib diisi');
      return;
    }
    if (password !== passwordConfirmation) {
      Alert.alert('Gagal', 'Password konfirmasi tidak cocok');
      return;
    }
    setStep(2);
  };

  const handleRegister = async () => {
    if (!idDesa || !noTelepon) {
      Alert.alert(
        'Gagal',
        'Nomor telepon dan desa tempat tinggal wajib diisi.',
      );
      return;
    }

    try {
      setLoading(true);
      await authService.register({
        nama,
        username,
        email,
        password,
        password_confirmation: passwordConfirmation,
        role: 'Warga',
        no_telepon: noTelepon,
        id_desa: idDesa,
      });

      Alert.alert(
        'Pendaftaran Berhasil',
        'Akun Anda berhasil didaftarkan. Silakan login.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }],
      );
    } catch (error: any) {
      Alert.alert(
        'Pendaftaran Gagal',
        error.message || 'Terjadi kesalahan saat pendaftaran.',
      );
    } finally {
      setLoading(false);
    }
  };

  const renderStepOne = () => (
    <View style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Informasi Akun</Text>

      <Input
        label="Nama Lengkap *"
        placeholder="Masukkan nama sesuai KTP"
        value={nama}
        onChangeText={setNama}
        icon={<Icon name="person" size={20} color={Colors.text.tertiary} />}
      />

      <Input
        label="Username *"
        placeholder="Pilih username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        icon={<Icon name="at" size={20} color={Colors.text.tertiary} />}
      />

      <Input
        label="Email *"
        placeholder="Masukkan email aktif"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        icon={<Icon name="mail" size={20} color={Colors.text.tertiary} />}
      />

      <Input
        label="Password *"
        placeholder="Minimal 8 karakter"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        icon={
          <Icon name="lock-closed" size={20} color={Colors.text.tertiary} />
        }
      />

      <Input
        label="Konfirmasi Password *"
        placeholder="Ulangi password di atas"
        value={passwordConfirmation}
        onChangeText={setPasswordConfirmation}
        secureTextEntry={!showPassword}
        icon={
          <Icon
            name="checkmark-circle"
            size={20}
            color={Colors.text.tertiary}
          />
        }
      />

      <Button
        title="Lanjut"
        onPress={handleNext}
        variant="primary"
        fullWidth
        style={{ marginTop: Spacing.md }}
      />
    </View>
  );

  const renderStepTwo = () => (
    <View style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Data Wilayah & Kontak</Text>

      <Input
        label="Nomor Telepon / WhatsApp *"
        placeholder="Contoh: 081234567890"
        value={noTelepon}
        onChangeText={setNoTelepon}
        keyboardType="phone-pad"
        icon={<Icon name="call" size={20} color={Colors.text.tertiary} />}
      />

      <Text style={styles.inputLabel}>Pilih Wilayah Domisili *</Text>
      <View style={styles.pickerWrapper}>
        <WilayahPicker onDesaChange={desaId => setIdDesa(desaId)} />
      </View>

      <View style={styles.actionRow}>
        <Button
          title="Kembali"
          onPress={() => setStep(1)}
          variant="outline"
          style={styles.actionButtonLeft}
        />
        <Button
          title="Daftar"
          onPress={handleRegister}
          variant="success"
          loading={loading}
          style={styles.actionButtonRight}
        />
      </View>
    </View>
  );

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
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-back" size={24} color={Colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Buat Akun</Text>
          </View>

          <View style={styles.progressContainer}>
            <View
              style={[
                styles.progressDot,
                step >= 1 && styles.progressDotActive,
              ]}
            />
            <View
              style={[
                styles.progressLine,
                step >= 2 && styles.progressLineActive,
              ]}
            />
            <View
              style={[
                styles.progressDot,
                step >= 2 && styles.progressDotActive,
              ]}
            />
          </View>
          <Text style={styles.progressText}>Langkah {step} dari 2</Text>

          {step === 1 ? renderStepOne() : renderStepTwo()}

          {step === 1 && (
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Sudah punya akun? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginLink}>Masuk di sini</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </LinearGradient>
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
    paddingBottom: Spacing['4xl'],
    paddingTop: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  backButton: {
    padding: Spacing.sm,
    marginRight: Spacing.md,
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.full,
  },
  headerTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['2xl'],
    color: Colors.text.primary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.background.input,
  },
  progressDotActive: {
    backgroundColor: Colors.accent.red,
    shadowColor: Colors.accent.red,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 2,
  },
  progressLine: {
    width: 40,
    height: 3,
    backgroundColor: Colors.background.input,
    marginHorizontal: 4,
  },
  progressLineActive: {
    backgroundColor: Colors.accent.red,
  },
  progressText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  formContainer: {
    backgroundColor: Colors.background.secondary,
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border.light,
    elevation: 8,
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  inputLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.sm,
  },
  pickerWrapper: {
    marginBottom: Spacing.xl,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: Spacing.md,
  },
  actionButtonLeft: {
    flex: 1,
    marginRight: Spacing.md,
  },
  actionButtonRight: {
    flex: 1,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing['2xl'],
  },
  loginText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  loginLink: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.sm,
    color: Colors.primaryLight,
  },
});
