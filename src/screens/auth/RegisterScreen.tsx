import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, Card, Dropdown } from '../../components/common';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { RegisterRequest, Provinsi, Kabupaten, Kecamatan, Desa } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { AppAlert } from '../../utils';
import { useQuery } from '@tanstack/react-query';
import { wilayahService } from '../../api';

const RegisterScreen: React.FC = () => {
  const { register } = useAuth();
  const navigation = useNavigation();

  // Form data state
  const [formData, setFormData] = useState<RegisterRequest>({
    nama: '',
    username: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'Warga',
    no_telepon: '',
    alamat: '',
    id_desa: undefined,
  });

  // Wilayah selection state
  const [selectedProvinsi, setSelectedProvinsi] = useState<number | undefined>();
  const [selectedKabupaten, setSelectedKabupaten] = useState<number | undefined>();
  const [selectedKecamatan, setSelectedKecamatan] = useState<number | undefined>();
  const [selectedDesa, setSelectedDesa] = useState<number | undefined>();

  const [errors, setErrors] = useState<Partial<Record<keyof RegisterRequest, string>>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Fetch data wilayah
  const { data: provinsiList } = useQuery({
    queryKey: ['provinsi'],
    queryFn: () => wilayahService.getProvinsi(),
  });

  const { data: kabupatenList, refetch: refetchKabupaten } = useQuery({
    queryKey: ['kabupaten', selectedProvinsi],
    queryFn: () => selectedProvinsi ? wilayahService.getKabupaten(selectedProvinsi) : Promise.resolve([]),
    enabled: !!selectedProvinsi,
  });

  const { data: kecamatanList, refetch: refetchKecamatan } = useQuery({
    queryKey: ['kecamatan', selectedKabupaten],
    queryFn: () => selectedKabupaten ? wilayahService.getKecamatan(selectedKabupaten) : Promise.resolve([]),
    enabled: !!selectedKabupaten,
  });

  const { data: desaList, refetch: refetchDesa } = useQuery({
    queryKey: ['desa', selectedKecamatan],
    queryFn: () => selectedKecamatan ? wilayahService.getDesa(selectedKecamatan) : Promise.resolve([]),
    enabled: !!selectedKecamatan,
  });

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof RegisterRequest, string>> = {};

    if (!formData.nama) {
      newErrors.nama = 'Nama wajib diisi';
    }

    if (!formData.username) {
      newErrors.username = 'Username wajib diisi';
    }

    if (!formData.email) {
      newErrors.email = 'Email wajib diisi';
    }

    if (!formData.password) {
      newErrors.password = 'Password wajib diisi';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
    }

    if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Konfirmasi password tidak cocok';
    }

    if (!formData.id_desa) {
      newErrors.id_desa = 'Desa wajib dipilih';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handler functions for wilayah selection
  const handleProvinsiSelect = (value: number) => {
    setSelectedProvinsi(value);
    setSelectedKabupaten(undefined);
    setSelectedKecamatan(undefined);
    setSelectedDesa(undefined);
    setFormData({ ...formData, id_desa: undefined });
  };

  const handleKabupatenSelect = (value: number) => {
    setSelectedKabupaten(value);
    setSelectedKecamatan(undefined);
    setSelectedDesa(undefined);
    setFormData({ ...formData, id_desa: undefined });
  };

  const handleKecamatanSelect = (value: number) => {
    setSelectedKecamatan(value);
    setSelectedDesa(undefined);
    setFormData({ ...formData, id_desa: undefined });
  };

  const handleDesaSelect = (value: number) => {
    setSelectedDesa(value);
    setFormData({ ...formData, id_desa: value });
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const registerData = await register(formData);

      // Show success message
      AppAlert.success(
        'Pendaftaran Berhasil',
        `Akun dengan username "${registerData.username}" telah berhasil dibuat. Silakan masuk dengan kata sandi Anda.`,
        () => {
          // Navigate to Login screen
          navigation.navigate('Login' as never);
        }
      );
    } catch (error: any) {
      // Show detailed error message
      AppAlert.error('Pendaftaran Gagal', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Daftar Akun</Text>
          <Text style={styles.subtitle}>Buat akun untuk melaporkan bencana</Text>
        </View>

        {/* Register Form */}
        <Card elevation="medium" padding="large">
          <Input
            label="Nama Lengkap"
            value={formData.nama}
            onChangeText={(text) => setFormData({ ...formData, nama: text })}
            placeholder="Masukkan nama lengkap"
            error={errors.nama}
            autoCapitalize="words"
          />

          <Input
            label="Username"
            value={formData.username}
            onChangeText={(text) => setFormData({ ...formData, username: text })}
            placeholder="Masukkan username"
            error={errors.username}
            autoCapitalize="none"
          />

          <Input
            label="Email"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            placeholder="contoh@email.com"
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Nomor Telepon"
            value={formData.no_telepon}
            onChangeText={(text) => setFormData({ ...formData, no_telepon: text })}
            placeholder="08123456789"
            keyboardType="phone-pad"
          />

          <Input
            label="Alamat"
            value={formData.alamat}
            onChangeText={(text) => setFormData({ ...formData, alamat: text })}
            placeholder="Masukkan alamat lengkap"
            multiline
            numberOfLines={3}
          />

          {/* Form Wilayah */}
          <Text style={styles.sectionTitle}>Wilayah</Text>

          <Dropdown
            label="Provinsi"
            placeholder="Pilih Provinsi"
            items={provinsiList?.map((item) => ({ label: item.nama, value: item.id })) || []}
            value={selectedProvinsi}
            onSelect={handleProvinsiSelect}
            error={!selectedProvinsi && errors.id_desa ? 'Provinsi wajib dipilih' : undefined}
            disabled={!provinsiList || provinsiList.length === 0}
          />

          <Dropdown
            label="Kabupaten/Kota"
            placeholder="Pilih Kabupaten/Kota"
            items={kabupatenList?.map((item) => ({ label: item.nama, value: item.id })) || []}
            value={selectedKabupaten}
            onSelect={handleKabupatenSelect}
            error={!selectedKabupaten && selectedProvinsi && errors.id_desa ? 'Kabupaten wajib dipilih' : undefined}
            disabled={!selectedProvinsi || !kabupatenList || kabupatenList.length === 0}
          />

          <Dropdown
            label="Kecamatan"
            placeholder="Pilih Kecamatan"
            items={kecamatanList?.map((item) => ({ label: item.nama, value: item.id })) || []}
            value={selectedKecamatan}
            onSelect={handleKecamatanSelect}
            error={!selectedKecamatan && selectedKabupaten && errors.id_desa ? 'Kecamatan wajib dipilih' : undefined}
            disabled={!selectedKabupaten || !kecamatanList || kecamatanList.length === 0}
          />

          <Dropdown
            label="Desa/Kelurahan"
            placeholder="Pilih Desa/Kelurahan"
            items={desaList?.map((item) => ({ label: item.nama, value: item.id })) || []}
            value={selectedDesa}
            onSelect={handleDesaSelect}
            error={errors.id_desa}
            disabled={!selectedKecamatan || !desaList || desaList.length === 0}
          />

          <Input
            label="Kata Sandi"
            value={formData.password}
            onChangeText={(text) => setFormData({ ...formData, password: text })}
            placeholder="Minimal 6 karakter"
            secureTextEntry
            error={errors.password}
          />

          <Input
            label="Konfirmasi Kata Sandi"
            value={formData.password_confirmation}
            onChangeText={(text) =>
              setFormData({ ...formData, password_confirmation: text })
            }
            placeholder="Ulangi kata sandi"
            secureTextEntry
            error={errors.password_confirmation}
          />

          <Button
            title="Daftar"
            onPress={handleRegister}
            loading={isLoading}
            fullWidth
            size="large"
          />
        </Card>

        {/* Login Button */}
        <Button
          title="Sudah Memiliki Akun? Masuk"
          onPress={() => navigation.navigate('Login' as never)}
          variant="outline"
          size="large"
          fullWidth
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  headerSection: {
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['3xl'],
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
});

export default RegisterScreen;
