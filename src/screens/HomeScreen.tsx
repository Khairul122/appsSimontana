import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Card, Badge } from '../components/common';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { laporanService, bmkgService } from '../api';
import { formatShortDate } from '../utils';

const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();

  // Fetch laporan statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['laporan-statistics', user?.id],
    queryFn: () => laporanService.getStatistics(user?.id),
    enabled: !!user, // Only fetch when user is available
  });

  // Fetch latest earthquake
  const { data: latestGempa, isLoading: gempaLoading } = useQuery({
    queryKey: ['gempa-terbaru'],
    queryFn: () => bmkgService.getGempaTerbaru(),
    refetchInterval: 60000, // Refetch every minute
  });

  const StatCard = ({ title, value, color, onPress }: any) => (
    <TouchableOpacity
      style={[styles.statCard, { borderLeftColor: color }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Selamat Datang,</Text>
          <Text style={styles.userName}>{user?.nama || 'Warga'}</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Text style={styles.notificationIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Aksi Cepat</Text>
      <View style={styles.quickActions}>
        <Card
          elevation="small"
          padding="medium"
          style={styles.actionCard}
          onPress={() => navigation.navigate('LaporanForm' as never)}
        >
          <View style={styles.actionIconContainer}>
            <Text style={styles.actionIcon}>📝</Text>
          </View>
          <Text style={styles.actionTitle}>Lapor Bencana</Text>
          <Text style={styles.actionSubtitle}>Buat laporan baru</Text>
        </Card>

        <Card
          elevation="small"
          padding="medium"
          style={styles.actionCard}
          onPress={() => navigation.navigate('Gempa' as never)}
        >
          <View style={styles.actionIconContainer}>
            <Text style={styles.actionIcon}>🌋</Text>
          </View>
          <Text style={styles.actionTitle}>Info Gempa</Text>
          <Text style={styles.actionSubtitle}>Data terkini BMKG</Text>
        </Card>
      </View>

      {/* Statistics */}
      <Text style={styles.sectionTitle}>Statistik Laporan</Text>
      <Card elevation="small" padding="medium">
        <View style={styles.statsGrid}>
          <StatCard
            title="Total"
            value={stats?.total_laporan || 0}
            color={Colors.primary}
          />
          <StatCard
            title="Diproses"
            value={stats?.diproses || 0}
            color={Colors.info}
          />
          <StatCard
            title="Selesai"
            value={stats?.selesai || 0}
            color={Colors.success}
          />
          <StatCard
            title="Menunggu"
            value={stats?.menunggu || 0}
            color={Colors.gray[500]}
          />
        </View>
      </Card>

      {/* Latest Earthquake */}
      <Text style={styles.sectionTitle}>Gempa Terbaru</Text>
      <Card
        elevation="small"
        padding="medium"
        onPress={() => navigation.navigate('Gempa' as never)}
      >
        {gempaLoading ? (
          <Text style={styles.loadingText}>Memuat data...</Text>
        ) : latestGempa ? (
          <>
            <View style={styles.gempaHeader}>
              <Text style={styles.gempaMagnitude}>
                M {latestGempa.Magnitude}
              </Text>
              <Badge
                text={latestGempa.Dirasakan ? 'Dirasakan' : 'Tidak Dirasakan'}
                variant={latestGempa.Dirasakan ? 'warning' : 'info'}
                size="small"
              />
            </View>
            <Text style={styles.gempaLocation}>{latestGempa.Wilayah}</Text>
            <Text style={styles.gempaDate}>
              {latestGempa.Tanggal}, {latestGempa.Jam}
            </Text>
            <View style={styles.gempaDetails}>
              <Text style={styles.gempaDetailText}>
                {latestGempa.Kedalaman}
              </Text>
              {latestGempa.Potensi && (
                <Text style={styles.gempaPotensi}>
                  Potensi: {latestGempa.Potensi}
                </Text>
              )}
            </View>
          </>
        ) : (
          <Text style={styles.noDataText}>Tidak ada data gempa</Text>
        )}
      </Card>

      {/* Safety Tips */}
      <Text style={styles.sectionTitle}>Tips Keselamatan</Text>
      <Card elevation="small" padding="medium">
        <View style={styles.tipItem}>
          <Text style={styles.tipIcon}>📢</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>
              Laporkan bencana segera setelah terjadi
            </Text>
            <Text style={styles.tipText}>
              Semakin cepat dilaporkan, semakin cepat bantuan dapat diberikan
            </Text>
          </View>
        </View>
        <View style={styles.tipItem}>
          <Text style={styles.tipIcon}>📍</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>
              Sertakan lokasi yang akurat
            </Text>
            <Text style={styles.tipText}>
              Aktifkan GPS untuk lokasi yang lebih presisi
            </Text>
          </View>
        </View>
        <View style={styles.tipItem}>
          <Text style={styles.tipIcon}>📸</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>
              Dokumentasikan dengan foto/video
            </Text>
            <Text style={styles.tipText}>
              Foto membantu petugas memahami situasi dengan lebih baik
            </Text>
          </View>
        </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  greeting: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
  },
  userName: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginTop: Spacing.xs,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIcon: {
    fontSize: 20,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    marginHorizontal: Spacing.lg,
  },
  quickActions: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  actionCard: {
    flex: 1,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  actionIcon: {
    fontSize: 28,
  },
  actionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  actionSubtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
  },
  statCard: {
    width: '50%',
    padding: Spacing.md,
    borderLeftWidth: 4,
    backgroundColor: Colors.background.secondary,
    marginVertical: Spacing.xs,
  },
  statTitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  statValue: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['2xl'],
  },
  gempaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  gempaMagnitude: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['2xl'],
    color: Colors.error,
  },
  gempaLocation: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  gempaDate: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  gempaDetails: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  gempaDetailText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  gempaPotensi: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.warning,
  },
  loadingText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    textAlign: 'center',
    padding: Spacing.md,
  },
  noDataText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
    textAlign: 'center',
    padding: Spacing.md,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  tipIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  tipText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
});

export default HomeScreen;
