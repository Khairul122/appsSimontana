import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Card, Badge, Loading, Button } from '../../components/common';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { useQuery } from '@tanstack/react-query';
import { bmkgService } from '../../api';
import { Gempa } from '../../types';
import { formatFullDate } from '../../utils';
import GempaMapModal from './GempaMapModal';

const GempaScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'terbaru' | 'terkini' | 'dirasakan'>('terbaru');
  const [selectedGempa, setSelectedGempa] = useState<Gempa | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);

  // Fetch gempa data based on active tab
  const { data: gempaTerbaru, isLoading: loadingTerbaru, refetch: refetchTerbaru } = useQuery({
    queryKey: ['gempa-terbaru'],
    queryFn: () => bmkgService.getGempaTerbaru(),
    enabled: activeTab === 'terbaru',
    refetchInterval: 60000, // Refetch every minute
  });

  const { data: gempaTerkini, isLoading: loadingTerkini, refetch: refetchTerkini } = useQuery({
    queryKey: ['gempa-terkini'],
    queryFn: () => bmkgService.getGempaTerkini(),
    enabled: activeTab === 'terkini',
    refetchInterval: 60000,
  });

  const { data: gempaDirasakan, isLoading: loadingDirasakan, refetch: refetchDirasakan } = useQuery({
    queryKey: ['gempa-dirasakan'],
    queryFn: () => bmkgService.getGempaDirasakan(),
    enabled: activeTab === 'dirasakan',
    refetchInterval: 60000,
  });

  // Helper function to parse magnitude string to number
  const getMagnitudeValue = (magnitudeStr: string): number => {
    const parsed = parseFloat(magnitudeStr);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Helper function to check if gempa was felt
  const isFelt = (gempa: Gempa): boolean => {
    return !!gempa.Dirasakan && gempa.Dirasakan.length > 0;
  };

  // Helper function to get magnitude color
  const getMagnitudeColor = (magnitudeStr: string): string => {
    const magnitude = getMagnitudeValue(magnitudeStr);
    if (magnitude >= 7.0) return Colors.error;
    if (magnitude >= 6.0) return Colors.warning;
    if (magnitude >= 5.0) return Colors.info;
    return Colors.success;
  };

  // Handle map modal open
  const handleOpenMap = (gempa: Gempa) => {
    setSelectedGempa(gempa);
    setShowMapModal(true);
  };

  // Handle map modal close
  const handleCloseMap = () => {
    setShowMapModal(false);
    setSelectedGempa(null);
  };

  const renderGempaCard = (gempa: Gempa) => {
    return (
      <TouchableOpacity
        key={gempa.DateTime}
        onPress={() => handleOpenMap(gempa)}
        activeOpacity={0.7}
      >
        <Card elevation="small" padding="medium">
        <View style={styles.gempaHeader}>
          <View style={[styles.magnitudeBadge, { backgroundColor: getMagnitudeColor(gempa.Magnitude) }]}>
            <Text style={styles.magnitudeText}>M {gempa.Magnitude}</Text>
          </View>
          {isFelt(gempa) && (
            <Badge text="Dirasakan" variant="warning" size="small" />
          )}
        </View>

        <Text style={styles.location}>{gempa.Wilayah}</Text>

        <View style={styles.gempaDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>📅</Text>
            <Text style={styles.detailText}>{gempa.Tanggal}, {gempa.Jam}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>📏</Text>
            <Text style={styles.detailText}>{gempa.Kedalaman}</Text>
          </View>

          {gempa.Lintang && gempa.Bujur && (
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>📍</Text>
              <Text style={styles.detailText}>
                {gempa.Lintang}, {gempa.Bujur}
              </Text>
            </View>
          )}
        </View>

        {gempa.Potensi && (
          <View style={styles.potensiSection}>
            <Text style={styles.potensiLabel}>Potensi:</Text>
            <Text style={styles.potensiText}>{gempa.Potensi}</Text>
          </View>
        )}

        {gempa.Dirasakan && (
          <View style={styles.dirasakanSection}>
            <Text style={styles.dirasakanLabel}>Dirasakan:</Text>
            <Text style={styles.dirasakanText}>{gempa.Dirasakan}</Text>
          </View>
        )}
      </Card>
      </TouchableOpacity>
    );
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'terbaru':
        return gempaTerbaru;
      case 'terkini':
        return gempaTerkini;
      case 'dirasakan':
        return gempaDirasakan;
    }
  };

  const getCurrentLoading = () => {
    switch (activeTab) {
      case 'terbaru':
        return loadingTerbaru;
      case 'terkini':
        return loadingTerkini;
      case 'dirasakan':
        return loadingDirasakan;
    }
  };

  const getCurrentRefetch = () => {
    switch (activeTab) {
      case 'terbaru':
        return refetchTerbaru;
      case 'terkini':
        return refetchTerkini;
      case 'dirasakan':
        return refetchDirasakan;
    }
  };

  const currentData = getCurrentData();
  const currentLoading = getCurrentLoading();
  const currentRefetch = getCurrentRefetch();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Info Gempa</Text>
        <Text style={styles.headerSubtitle}>Data terkini dari BMKG</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'terbaru' && styles.tabActive]}
          onPress={() => setActiveTab('terbaru')}
        >
          <Text style={[styles.tabText, activeTab === 'terbaru' && styles.tabTextActive]}>
            Terbaru
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'terkini' && styles.tabActive]}
          onPress={() => setActiveTab('terkini')}
        >
          <Text style={[styles.tabText, activeTab === 'terkini' && styles.tabTextActive]}>
            Terkini
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'dirasakan' && styles.tabActive]}
          onPress={() => setActiveTab('dirasakan')}
        >
          <Text style={[styles.tabText, activeTab === 'dirasakan' && styles.tabTextActive]}>
            Dirasakan
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={currentLoading}
            onRefresh={() => currentRefetch()}
            colors={[Colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {currentLoading ? (
          <Loading text="Memuat data gempa..." />
        ) : currentData ? (
          Array.isArray(currentData) ? (
            currentData.length > 0 ? (
              currentData.map((gempa) => renderGempaCard(gempa))
            ) : (
              <Card elevation="small" padding="large">
                <Text style={styles.noDataText}>Tidak ada data gempa</Text>
              </Card>
            )
          ) : (
            renderGempaCard(currentData)
          )
        ) : (
          <Card elevation="small" padding="large">
            <Text style={styles.noDataText}>Gagal memuat data</Text>
          </Card>
        )}

        {/* Info Card */}
        <Card elevation="small" padding="medium" backgroundColor={Colors.infoLight + '20'}>
          <Text style={styles.infoTitle}>ℹ️ Informasi</Text>
          <Text style={styles.infoText}>
            Data diperbarui secara otomatis setiap 1 menit dari BMKG
          </Text>
          <Button
            title="Refresh Data"
            onPress={() => currentRefetch()}
            variant="outline"
            size="small"
            style={styles.refreshButton}
          />
        </Card>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      {/* Map Modal */}
      <GempaMapModal
        visible={showMapModal}
        gempa={selectedGempa}
        onClose={handleCloseMap}
      />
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
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  gempaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  magnitudeBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  magnitudeText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.white,
  },
  location: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  gempaDetails: {
    marginBottom: Spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  detailIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
    width: 24,
  },
  detailText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    flex: 1,
  },
  potensiSection: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  potensiLabel: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  potensiText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.warning,
  },
  dirasakanSection: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  dirasakanLabel: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  dirasakanText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.info,
  },
  noDataText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
    textAlign: 'center',
    padding: Spacing.md,
  },
  infoTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.infoDark,
    marginBottom: Spacing.xs,
  },
  infoText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
  },
  refreshButton: {
    marginTop: Spacing.sm,
  },
});

export default GempaScreen;
