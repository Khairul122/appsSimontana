import React from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Badge, Loading, EmptyState, Button } from '../../components/common';
import { Colors, Typography, Spacing } from '../../theme';
import { useQuery } from '@tanstack/react-query';
import { laporanService } from '../../api';
import { Laporan } from '../../types';
import { formatDate, getStatusColor, getStatusBackgroundColor } from '../../utils';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';

const LaporanListScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['laporans', user?.id],
    queryFn: () => laporanService.getLaporans(1, 20, user?.id),
    enabled: !!user, // Only fetch when user is available
  });

  const renderLaporanItem = ({ item }: { item: Laporan }) => (
    <Card
      elevation="small"
      padding="medium"
      onPress={() => navigation.navigate('LaporanDetail' as never, { id: item.id } as never)}
    >
      <View style={styles.laporanHeader}>
        <Text style={styles.laporanTitle} numberOfLines={1}>
          {item.judul}
        </Text>
        <Badge
          text={item.status}
          variant={item.status === 'Selesai' ? 'success' : item.status === 'Diproses' ? 'info' : 'warning'}
          size="small"
        />
      </View>

      <Text style={styles.laporanDescription} numberOfLines={2}>
        {item.deskripsi}
      </Text>

      <View style={styles.laporanFooter}>
        <View style={styles.laporanMeta}>
          <Text style={styles.metaIcon}>📅</Text>
          <Text style={styles.metaText}>{formatDate(item.created_at)}</Text>
        </View>

        {item.kategori_bencana && (
          <View style={styles.laporanMeta}>
            <Text style={styles.metaIcon}>🏷️</Text>
            <Text style={styles.metaText}>{item.kategori_bencana.nama}</Text>
          </View>
        )}
      </View>

      {item.is_verified && (
        <View style={styles.verifiedBadge}>
          <Text style={styles.verifiedIcon}>✅</Text>
          <Text style={styles.verifiedText}>Terverifikasi</Text>
        </View>
      )}
    </Card>
  );

  const renderEmptyState = () => (
    <EmptyState
      title="Belum Ada Laporan"
      message="Anda belum membuat laporan bencana. Mulai laporkan bencana yang terjadi di sekitar Anda."
      actionLabel="Buat Laporan"
      onAction={() => navigation.navigate('LaporanForm' as never)}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Laporan Saya</Text>
        <Text style={styles.headerSubtitle}>Kelola laporan bencana Anda</Text>
      </View>

      {isLoading ? (
        <Loading text="Memuat laporan..." />
      ) : data?.data && data.data.length > 0 ? (
        <FlatList
          data={data.data}
          renderItem={renderLaporanItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={[Colors.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      ) : (
        renderEmptyState()
      )}

      {/* Floating Action Button */}
      <View style={styles.fabContainer}>
        <Button
          title="+ Buat Laporan"
          onPress={() => navigation.navigate('LaporanForm' as never)}
          size="large"
          style={styles.fab}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  header: {
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  headerTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
  },
  headerSubtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  laporanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  laporanTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  laporanDescription: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
    lineHeight: 20,
  },
  laporanFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  laporanMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  metaIcon: {
    fontSize: 14,
  },
  metaText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  verifiedIcon: {
    fontSize: 16,
    marginRight: Spacing.xs,
  },
  verifiedText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.success,
  },
  fabContainer: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: Spacing.lg,
    right: Spacing.lg,
  },
  fab: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default LaporanListScreen;
