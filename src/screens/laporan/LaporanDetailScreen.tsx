import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Card, Badge, Loading, Button } from '../../components/common';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { useQuery } from '@tanstack/react-query';
import { laporanService } from '../../api';
import { Laporan } from '../../types';
import { useRoute, useNavigation } from '@react-navigation/native';
import { formatFullDate, getStatusColor } from '../../utils';

const LaporanDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id } = route.params as { id: number };

  const { data: laporan, isLoading } = useQuery({
    queryKey: ['laporan-detail', id],
    queryFn: () => laporanService.getLaporanDetail(id),
  });

  const { data: riwayat } = useQuery({
    queryKey: ['laporan-riwayat', id],
    queryFn: () => laporanService.getRiwayat(id),
    enabled: !!id,
  });

  if (isLoading) {
    return <Loading text="Memuat detail laporan..." fullScreen />;
  }

  if (!laporan) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Laporan tidak ditemukan</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Badge */}
      <View style={styles.statusSection}>
        <Badge
          text={laporan.status}
          variant={laporan.status === 'Selesai' ? 'success' : laporan.status === 'Diproses' ? 'info' : 'warning'}
          size="large"
        />
        {laporan.is_verified && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedIcon}>✅</Text>
            <Text style={styles.verifiedText}>Terverifikasi</Text>
          </View>
        )}
      </View>

      {/* Main Info Card */}
      <Card elevation="small" padding="large">
        <Text style={styles.title}>{laporan.judul}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaIcon}>📅</Text>
          <Text style={styles.metaText}>{formatFullDate(laporan.created_at)}</Text>
        </View>

        {laporan.kategori_bencana && (
          <View style={styles.metaRow}>
            <Text style={styles.metaIcon}>🏷️</Text>
            <Text style={styles.metaText}>{laporan.kategori_bencana.nama}</Text>
          </View>
        )}

        {laporan.warga && (
          <View style={styles.metaRow}>
            <Text style={styles.metaIcon}>👤</Text>
            <Text style={styles.metaText}>{laporan.warga.nama}</Text>
          </View>
        )}
      </Card>

      {/* Description Card */}
      <Card elevation="small" padding="large">
        <Text style={styles.sectionTitle}>Deskripsi</Text>
        <Text style={styles.description}>{laporan.deskripsi}</Text>
      </Card>

      {/* Location Card */}
      {laporan.latitude && laporan.longitude && (
        <Card elevation="small" padding="large">
          <Text style={styles.sectionTitle}>Lokasi</Text>
          <View style={styles.locationInfo}>
            <Text style={styles.locationIcon}>📍</Text>
            <View style={styles.locationDetails}>
              <Text style={styles.locationText}>
                Latitude: {laporan.latitude}
              </Text>
              <Text style={styles.locationText}>
                Longitude: {laporan.longitude}
              </Text>
            </View>
          </View>
        </Card>
      )}

      {/* Photo Card */}
      {laporan.foto && (
        <Card elevation="small" padding="large">
          <Text style={styles.sectionTitle}>Foto</Text>
          <View style={styles.photoContainer}>
            <Text style={styles.photoText}>📷 Foto tersedia</Text>
            {/* TODO: Implement image viewing with react-native-image-viewing */}
          </View>
        </Card>
      )}

      {/* Status History Card */}
      {riwayat && riwayat.length > 0 && (
        <Card elevation="small" padding="large">
          <Text style={styles.sectionTitle}>Riwayat Status</Text>
          {riwayat.map((item, index) => (
            <View
              key={item.id}
              style={[
                styles.riwayatItem,
                index === riwayat.length - 1 && styles.riwayatItemLast,
              ]}
            >
              <View style={styles.riwayatDot} />
              <View style={styles.riwayatContent}>
                <Text style={styles.riwayatStatus}>{item.status_baru}</Text>
                <Text style={styles.riwayatDate}>
                  {formatFullDate(item.created_at)}
                </Text>
                {item.catatan && (
                  <Text style={styles.riwayatCatatan}>{item.catatan}</Text>
                )}
              </View>
            </View>
          ))}
        </Card>
      )}

      {/* Action Buttons */}
      <Card elevation="small" padding="medium">
        <Button
          title="Edit Laporan"
          onPress={() => {
            Alert.alert('Info', 'Fitur edit akan diimplementasikan');
          }}
          variant="outline"
          style={styles.actionButton}
        />
      </Card>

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
  statusSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight + '30',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  verifiedIcon: {
    fontSize: 16,
    marginRight: Spacing.xs,
  },
  verifiedText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.successDark,
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  metaIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
    width: 20,
  },
  metaText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    flex: 1,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  description: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    lineHeight: 24,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  locationIcon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  locationDetails: {
    flex: 1,
  },
  locationText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  photoContainer: {
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.md,
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  photoText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
  },
  riwayatItem: {
    flexDirection: 'row',
    paddingBottom: Spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: Colors.border.light,
    paddingLeft: Spacing.md,
    marginLeft: Spacing.sm,
  },
  riwayatItemLast: {
    paddingBottom: 0,
    borderLeftColor: 'transparent',
  },
  riwayatDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    position: 'absolute',
    left: -7,
    top: 4,
  },
  riwayatContent: {
    flex: 1,
  },
  riwayatStatus: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  riwayatDate: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginBottom: Spacing.xs,
  },
  riwayatCatatan: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontStyle: 'italic',
  },
  actionButton: {
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    textAlign: 'center',
    padding: Spacing.xl,
  },
});

export default LaporanDetailScreen;
