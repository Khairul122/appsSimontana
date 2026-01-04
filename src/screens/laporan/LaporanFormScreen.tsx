import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Input, Button, Card } from '../../components/common';
import { Colors, Typography, Spacing } from '../../theme';
import { useMutation, useQuery } from '@tanstack/react-query';
import { laporanService, kategoriBencanaService } from '../../api';
import { CreateLaporanRequest, KategoriBencana } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { AppAlert } from '../../utils';

const LaporanFormScreen: React.FC = () => {
  const navigation = useNavigation();

  const [formData, setFormData] = useState<CreateLaporanRequest>({
    judul: '',
    deskripsi: '',
    kategori_bencana_id: 0,
    latitude: 0,
    longitude: 0,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CreateLaporanRequest, string>>>({});
  const [selectedKategori, setSelectedKategori] = useState<KategoriBencana | null>(null);

  // Fetch kategori bencana
  const { data: kategoriList, isLoading: kategoriLoading, error: kategoriError } = useQuery({
    queryKey: ['kategori-bencana'],
    queryFn: () => kategoriBencanaService.getKategoriBencana(),
  });

  // Create laporan mutation
  const createLaporanMutation = useMutation({
    mutationFn: (data: CreateLaporanRequest) => laporanService.createLaporan(data),
    onSuccess: () => {
      AppAlert.success(
        'Laporan Berhasil Dikirim',
        'Laporan kejadian bencana telah berhasil disampaikan. Terima kasih atas partisipasi Anda dalam pelaporan bencana.',
        () => {
          navigation.goBack();
        }
      );
    },
    onError: (error: any) => {
      AppAlert.error('Pengiriman Laporan Gagal', error);
    },
  });

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CreateLaporanRequest, string>> = {};

    if (!formData.judul) {
      newErrors.judul = 'Judul laporan wajib diisi';
    }

    if (!formData.deskripsi) {
      newErrors.deskripsi = 'Deskripsi laporan wajib diisi';
    } else if (formData.deskripsi.length < 10) {
      newErrors.deskripsi = 'Deskripsi minimal 10 karakter';
    }

    if (formData.kategori_bencana_id === 0) {
      newErrors.kategori_bencana_id = 'Kategori bencana wajib dipilih';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    createLaporanMutation.mutate(formData);
  };

  const handleSelectKategori = (kategori: KategoriBencana) => {
    setSelectedKategori(kategori);
    setFormData({ ...formData, kategori_bencana_id: kategori.id });
  };

  const handleGetLocation = () => {
    // TODO: Implement GPS location fetching
    AppAlert.info(
      'Informasi Fitur',
      'Fitur penentuan lokasi otomatis sedang dalam tahap pengembangan. Untuk sementara, silakan isi koordinat lokasi secara manual.'
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Buat Laporan Bencana</Text>
      <Text style={styles.subtitle}>
        Laporkan bencana yang terjadi di sekitar Anda
      </Text>

      <Card elevation="small" padding="medium">
        {/* Judul Laporan */}
        <Input
          label="Judul Laporan *"
          value={formData.judul}
          onChangeText={(text) => setFormData({ ...formData, judul: text })}
          placeholder="Contoh: Banjir di Desa Sukamaju"
          error={errors.judul}
        />

        {/* Kategori Bencana */}
        <Text style={styles.label}>Kategori Bencana *</Text>
        {kategoriLoading ? (
          <Text style={styles.loadingText}>Memuat daftar kategori...</Text>
        ) : kategoriError ? (
          <Text style={styles.errorText}>Gagal memuat kategori. Silakan refresh halaman.</Text>
        ) : !kategoriList || kategoriList.length === 0 ? (
          <Text style={styles.errorText}>Tidak ada kategori bencana tersedia.</Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.kategoriContainer}
          >
            {kategoriList.map((kategori) => (
              <TouchableOpacity
                key={kategori.id}
                style={[
                  styles.kategoriItem,
                  selectedKategori?.id === kategori.id && styles.kategoriItemSelected,
                ]}
                onPress={() => handleSelectKategori(kategori)}
              >
                <Text style={styles.kategoriIcon}>
                  {kategori.icon || '⚠️'}
                </Text>
                <Text
                  style={[
                    styles.kategoriName,
                    selectedKategori?.id === kategori.id && styles.kategoriNameSelected,
                  ]}
                >
                  {kategori.nama}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        {errors.kategori_bencana_id && (
          <Text style={styles.errorText}>{errors.kategori_bencana_id}</Text>
        )}

        {/* Deskripsi */}
        <Input
          label="Deskripsi Kejadian *"
          value={formData.deskripsi}
          onChangeText={(text) => setFormData({ ...formData, deskripsi: text })}
          placeholder="Jelaskan detail kejadian bencana..."
          error={errors.deskripsi}
          multiline
          numberOfLines={5}
        />

        {/* Lokasi */}
        <View style={styles.locationSection}>
          <Text style={styles.label}>Lokasi Kejadian</Text>
          <Button
            title="📍 Gunakan Lokasi Saat Ini"
            onPress={handleGetLocation}
            variant="outline"
            size="medium"
          />
          {formData.latitude !== 0 && formData.longitude !== 0 && (
            <Text style={styles.locationText}>
              Lat: {formData.latitude}, Long: {formData.longitude}
            </Text>
          )}
        </View>

        {/* Submit Button */}
        <Button
          title="Kirim Laporan"
          onPress={handleSubmit}
          loading={createLaporanMutation.isPending}
          fullWidth
          size="large"
          style={styles.submitButton}
        />
      </Card>

      <Card elevation="small" padding="medium" backgroundColor={Colors.infoLight + '20'}>
        <Text style={styles.tipTitle}>💡 Tips:</Text>
        <Text style={styles.tipText}>
          • Pastikan informasi yang Anda berikan akurat
        </Text>
        <Text style={styles.tipText}>
          • Sertakan foto jika memungkinkan untuk dokumentasi
        </Text>
        <Text style={styles.tipText}>
          • Aktifkan GPS untuk lokasi yang lebih akurat
        </Text>
      </Card>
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
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['2xl'],
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    marginBottom: Spacing.lg,
  },
  label: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  loadingText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginBottom: Spacing.md,
  },
  kategoriContainer: {
    marginBottom: Spacing.md,
  },
  kategoriItem: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
    borderRadius: 8,
    backgroundColor: Colors.background.input,
    borderWidth: 1,
    borderColor: Colors.border.default,
    alignItems: 'center',
    minWidth: 100,
  },
  kategoriItemSelected: {
    backgroundColor: Colors.primaryLight + '20',
    borderColor: Colors.primary,
  },
  kategoriIcon: {
    fontSize: 24,
    marginBottom: Spacing.xs,
  },
  kategoriName: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    textAlign: 'center',
  },
  kategoriNameSelected: {
    color: Colors.primary,
  },
  locationSection: {
    marginVertical: Spacing.md,
  },
  locationText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.success,
    marginTop: Spacing.sm,
  },
  submitButton: {
    marginTop: Spacing.lg,
  },
  tipTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.infoDark,
    marginBottom: Spacing.xs,
  },
  tipText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: Spacing.xs,
  },
  errorText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
  },
});

export default LaporanFormScreen;
