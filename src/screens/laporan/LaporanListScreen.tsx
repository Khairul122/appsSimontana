import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import { useLaporans } from '../../hooks/useLaporan';
import { useAuth } from '../../context/AuthContext';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import { Laporan } from '../../types';
import { format, isValid, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

const STATUS_FILTERS = [
  'Draft',
  'Menunggu Verifikasi',
  'Diverifikasi',
  'Diproses',
  'Selesai',
  'Ditolak',
];

export default function LaporanListScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState('Draft');

  const statusParam = activeFilter;
  const { data, isLoading, isError, refetch, isRefetching } = useLaporans({
    status: statusParam,
    userId: user?.id,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Menunggu':
        return Colors.accent.amber;
      case 'Menunggu Verifikasi':
        return Colors.accent.amber;
      case 'Draft':
        return Colors.status.draft;
      case 'Diproses':
        return Colors.status.info;
      case 'Selesai':
        return Colors.status.success;
      case 'Ditolak':
        return Colors.status.error;
      case 'Tindak Lanjut':
        return Colors.primaryLight;
      default:
        return Colors.text.tertiary;
    }
  };

  const getKeparahanBadgeVariant = (keparahan?: string) => {
    switch (keparahan?.toLowerCase()) {
      case 'kritis':
        return 'kritis';
      case 'tinggi':
        return 'tinggi';
      case 'sedang':
        return 'sedang';
      case 'rendah':
        return 'rendah';
      default:
        return 'info';
    }
  };

  const getLaporanDateLabel = (item: Laporan): string => {
    const source = item as unknown as Record<string, unknown>;
    const candidates = [
      source.waktu_laporan,
      source.waktuLaporan,
      source.created_at,
      source.createdAt,
      source.updated_at,
      source.updatedAt,
      source.tanggal,
      source.waktu_kejadian,
    ];

    const rawDate = candidates.find(
      value => typeof value === 'string' && value.trim().length > 0,
    ) as string | undefined;

    if (!rawDate) {
      return '-';
    }

    const normalizedDate = rawDate.includes(' ')
      ? rawDate.replace(' ', 'T')
      : rawDate;
    const dateObj = parseISO(normalizedDate);

    if (isValid(dateObj)) {
      return format(dateObj, 'dd MMM yyyy', { locale: id });
    }

    const fallbackDate = new Date(rawDate);
    return isValid(fallbackDate)
      ? format(fallbackDate, 'dd MMM yyyy', { locale: id })
      : '-';
  };

  const renderFilterChips = () => (
    <View style={styles.filterContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
      >
        {STATUS_FILTERS.map(filter => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterChip,
              activeFilter === filter && styles.filterChipActive,
            ]}
            onPress={() => setActiveFilter(filter)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterText,
                activeFilter === filter && styles.filterTextActive,
              ]}
            >
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderLaporanCard = ({ item }: { item: Laporan }) => {
    const statusColor = getStatusColor(item.status);
    const formattedDate = getLaporanDateLabel(item);
    const lokasi =
      item.administrative_area || item.alamat_lengkap || item.alamat || '-';

    return (
      <TouchableOpacity
        style={[styles.card, { borderLeftColor: statusColor }]}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('LaporanDetail', { id: item.id })}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.kategoriText}>
            {item.kategori_bencana?.nama || 'Bencana'}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + '20' },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <Text style={styles.titleText} numberOfLines={2}>
          {item.judul_laporan}
        </Text>

        <View style={styles.footerItem}>
          <Icon
            name="location-outline"
            size={14}
            color={Colors.text.tertiary}
          />
          <Text style={styles.footerText} numberOfLines={1}>
            {lokasi}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.footerItem}>
            <Icon name="time-outline" size={14} color={Colors.text.tertiary} />
            <Text style={styles.footerText}>{formattedDate}</Text>
          </View>

          {item.tingkat_keparahan && (
            <Badge
              variant={getKeparahanBadgeVariant(item.tingkat_keparahan)}
              text={item.tingkat_keparahan.toUpperCase()}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Laporan Bencana</Text>
        <Text style={styles.headerSubtitle}>
          Pantau status laporan terkini di wilayah Anda
        </Text>
      </View>

      {renderFilterChips()}

      {isLoading ? (
        <View style={styles.listContainer}>
          <SkeletonLoader height={140} style={{ marginBottom: Spacing.md }} />
          <SkeletonLoader height={140} style={{ marginBottom: Spacing.md }} />
          <SkeletonLoader height={140} />
        </View>
      ) : isError ? (
        <EmptyState
          icon="warning-outline"
          title="Gagal Memuat"
          message="Terjadi kesalahan saat mengambil daftar laporan."
        />
      ) : (
        <FlatList
          data={data?.data || []}
          keyExtractor={item => item.id.toString()}
          renderItem={renderLaporanCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={[Colors.accent.red]}
              tintColor={Colors.accent.red}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="document-text-outline"
              title="Tidak Ada Laporan"
              message={`Belum ada laporan bencana dengan status '${activeFilter}'.`}
            />
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('LaporanForm')}
      >
        <Icon name="add" size={32} color={Colors.text.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    paddingTop: Spacing.xl,
    paddingHorizontal: Layout.screenPadding.horizontal,
    backgroundColor: Colors.background.secondary,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  filterContainer: {
    backgroundColor: Colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
    paddingBottom: Spacing.md,
  },
  filterScroll: {
    paddingHorizontal: Layout.screenPadding.horizontal,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border.default,
    backgroundColor: Colors.background.input,
  },
  filterChipActive: {
    backgroundColor: Colors.accent.red + '20',
    borderColor: Colors.accent.red,
  },
  filterText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
  filterTextActive: {
    color: Colors.accent.red,
    fontFamily: Typography.fontFamily.bold,
  },
  listContainer: {
    padding: Layout.screenPadding.horizontal,
    paddingVertical: Spacing.md,
    paddingBottom: Spacing['4xl'] * 2, // Extra padding for FAB
  },
  card: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  kategoriText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  statusText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xs,
  },
  titleText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    lineHeight: 22,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.dark,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.accent.red,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: Colors.accent.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
});
