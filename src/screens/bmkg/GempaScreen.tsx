import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Pressable,
  Image,
  Alert,
  Linking,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Orientation from 'react-native-orientation-locker';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import {
  useGempaTerbaru,
  useGempaTerkini,
  useGempaDirasakan,
} from '../../hooks/useBMKG';
import { MagnitudeIndicator } from '../../components/common/MagnitudeIndicator';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import { Gempa } from '../../types';
import LeafletMap from '../../components/maps/LeafletMap';

const headerTitleOffsetStyle = { marginLeft: Spacing.md };
type DirasakanRange = 'all' | '24h' | '7d';
type GempaTab = 'terbaru' | 'terkini' | 'dirasakan';

const getMagnitudeColor = (magnitudeText?: string): string => {
  const magnitude = Number.parseFloat(magnitudeText || '0');
  if (!Number.isFinite(magnitude)) {
    return Colors.accent.red;
  }

  if (magnitude >= 6) {
    return '#B42318';
  }

  if (magnitude >= 5) {
    return '#EA580C';
  }

  if (magnitude >= 4) {
    return '#D97706';
  }

  return '#0284C7';
};

const parseGempaDate = (gempa: Gempa): Date | null => {
  const dateTimeValue = gempa.DateTime?.trim();
  if (dateTimeValue) {
    const fromDateTime = new Date(dateTimeValue);
    if (!Number.isNaN(fromDateTime.getTime())) {
      return fromDateTime;
    }
  }

  const fallback = `${gempa.Tanggal || ''} ${gempa.Jam || ''}`.trim();
  if (!fallback) {
    return null;
  }

  const parsedFallback = new Date(fallback);
  if (!Number.isNaN(parsedFallback.getTime())) {
    return parsedFallback;
  }

  return null;
};

const filterDirasakanByRange = (
  items: Gempa[],
  range: DirasakanRange,
): Gempa[] => {
  if (range === 'all') {
    return items;
  }

  const now = Date.now();
  const maxAgeHours = range === '24h' ? 24 : 24 * 7;

  return items.filter(item => {
    const date = parseGempaDate(item);
    if (!date) {
      return true;
    }

    const ageHours = (now - date.getTime()) / (1000 * 60 * 60);
    return ageHours <= maxAgeHours;
  });
};

export default function GempaScreen() {
  const [tabState, setTabState] = useState<{
    activeTab: GempaTab;
    dirasakanRange: DirasakanRange;
    isDirasakanMapFullscreen: boolean;
  }>({
    activeTab: 'terbaru',
    dirasakanRange: 'all',
    isDirasakanMapFullscreen: false,
  });
  const [selectedGempa, setSelectedGempa] = useState<Gempa | null>(null);
  const { activeTab, dirasakanRange, isDirasakanMapFullscreen } = tabState;

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        (Orientation as any)?.lockToPortrait?.();
      };
    }, []),
  );

  const openDirasakanMapFullscreen = () => {
    (Orientation as any)?.lockToLandscape?.();
    setTabState(prev => ({
      ...prev,
      isDirasakanMapFullscreen: true,
    }));
  };

  const closeDirasakanMapFullscreen = () => {
    setTabState(prev => ({
      ...prev,
      isDirasakanMapFullscreen: false,
    }));
    (Orientation as any)?.lockToPortrait?.();
  };

  const terbaruQuery = useGempaTerbaru();
  const terkiniQuery = useGempaTerkini();
  const dirasakanQuery = useGempaDirasakan();

  const parseCoordinates = (
    coordinates: string,
  ): { latitude: number; longitude: number } | null => {
    const [latText, lngText] = coordinates.split(',');
    const latitude = Number.parseFloat((latText || '').trim());
    const longitude = Number.parseFloat((lngText || '').trim());

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return null;
    }

    return { latitude, longitude };
  };

  const handleRefresh = () => {
    switch (activeTab) {
      case 'terbaru':
        terbaruQuery.refetch();
        break;
      case 'terkini':
        terkiniQuery.refetch();
        break;
      case 'dirasakan':
        dirasakanQuery.refetch();
        break;
    }
  };

  const isRefreshing =
    (activeTab === 'terbaru' && terbaruQuery.isRefetching) ||
    (activeTab === 'terkini' && terkiniQuery.isRefetching) ||
    (activeTab === 'dirasakan' && dirasakanQuery.isRefetching);

  const selectedGempaCoordinates = selectedGempa
    ? parseCoordinates(selectedGempa.Coordinates)
    : null;

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[
          styles.tabButton,
          activeTab === 'terbaru' && styles.tabButtonActive,
        ]}
        onPress={() => setTabState(prev => ({ ...prev, activeTab: 'terbaru' }))}
      >
        <Text
          style={[
            styles.tabText,
            activeTab === 'terbaru' && styles.tabTextActive,
          ]}
        >
          Terbaru
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tabButton,
          activeTab === 'terkini' && styles.tabButtonActive,
        ]}
        onPress={() => setTabState(prev => ({ ...prev, activeTab: 'terkini' }))}
      >
        <Text
          style={[
            styles.tabText,
            activeTab === 'terkini' && styles.tabTextActive,
          ]}
        >
          M ≥ 5.0
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tabButton,
          activeTab === 'dirasakan' && styles.tabButtonActive,
        ]}
        onPress={() =>
          setTabState(prev => ({ ...prev, activeTab: 'dirasakan' }))
        }
      >
        <Text
          style={[
            styles.tabText,
            activeTab === 'dirasakan' && styles.tabTextActive,
          ]}
        >
          Dirasakan
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderGempaCard = ({ item }: { item: Gempa }) => {
    const source = item as unknown as Record<string, unknown>;
    const magnitudeText =
      typeof source.magnitude === 'string'
        ? source.magnitude
        : typeof source.Magnitude === 'string'
        ? source.Magnitude
        : '0';
    const tanggalText =
      typeof source.tanggal === 'string'
        ? source.tanggal
        : typeof source.Tanggal === 'string'
        ? source.Tanggal
        : '-';
    const jamText =
      typeof source.jam === 'string'
        ? source.jam
        : typeof source.Jam === 'string'
        ? source.Jam
        : '-';
    const wilayahText =
      typeof source.wilayah === 'string'
        ? source.wilayah
        : typeof source.Wilayah === 'string'
        ? source.Wilayah
        : 'Wilayah tidak diketahui';
    const coordinatesText =
      typeof source.coordinates === 'string'
        ? source.coordinates
        : typeof source.Coordinates === 'string'
        ? source.Coordinates
        : '-';
    const kedalamanText =
      typeof source.kedalaman === 'string'
        ? source.kedalaman
        : typeof source.Kedalaman === 'string'
        ? source.Kedalaman
        : '-';
    const potensiText =
      typeof source.potensi === 'string'
        ? source.potensi
        : typeof source.Potensi === 'string'
        ? source.Potensi
        : '';
    const dirasakanText =
      typeof source.dirasakan === 'string'
        ? source.dirasakan
        : typeof source.Dirasakan === 'string'
        ? source.Dirasakan
        : '';

    const isPotensiAman = potensiText.toLowerCase().includes('tidak');
    const potensiLabel = potensiText || 'Potensi belum tersedia';

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() => setSelectedGempa(item)}
      >
        <View style={styles.cardMain}>
          <MagnitudeIndicator magnitude={parseFloat(magnitudeText)} size={64} />

          <View style={styles.cardInfo}>
            <Text style={styles.dateText}>
              {tanggalText} • {jamText}
            </Text>
            <Text style={styles.wilayahText} numberOfLines={2}>
              {wilayahText}
            </Text>

            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Icon name="locate" size={14} color={Colors.text.tertiary} />
                <Text style={styles.detailText}>{coordinatesText}</Text>
              </View>
              <View style={styles.detailItem}>
                <Icon
                  name="arrow-down"
                  size={14}
                  color={Colors.text.tertiary}
                />
                <Text style={styles.detailText}>{kedalamanText}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.potensiWrapper}>
            <Icon
              name={isPotensiAman ? 'checkmark-circle' : 'warning'}
              size={16}
              color={isPotensiAman ? Colors.accent.safe : Colors.accent.red}
            />
            <Text
              style={[
                styles.potensiText,
                {
                  color: isPotensiAman ? Colors.accent.safe : Colors.accent.red,
                },
              ]}
            >
              {potensiLabel}
            </Text>
          </View>

          {dirasakanText ? (
            <View style={styles.dirasakanWrapper}>
              <Text style={styles.dirasakanLabel}>Dirasakan (MMI):</Text>
              <Text style={styles.dirasakanText}>{dirasakanText}</Text>
            </View>
          ) : null}

          <Text style={styles.detailHintText}>
            Ketuk kartu untuk melihat detail lengkap
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderContent = () => {
    let dataToRender: any[] = [];
    let isLoading = false;
    let isError = false;

    if (activeTab === 'terbaru') {
      dataToRender = terbaruQuery.data ? [terbaruQuery.data] : [];
      isLoading = terbaruQuery.isLoading;
      isError = terbaruQuery.isError;
    } else if (activeTab === 'terkini') {
      dataToRender = terkiniQuery.data || [];
      isLoading = terkiniQuery.isLoading;
      isError = terkiniQuery.isError;
    } else if (activeTab === 'dirasakan') {
      dataToRender = dirasakanQuery.data || [];
      isLoading = dirasakanQuery.isLoading;
      isError = dirasakanQuery.isError;
    }

    if (isLoading) {
      return (
        <View style={styles.listContainer}>
          <SkeletonLoader height={180} style={{ marginBottom: Spacing.md }} />
          <SkeletonLoader height={180} style={{ marginBottom: Spacing.md }} />
          <SkeletonLoader height={180} />
        </View>
      );
    }

    if (isError) {
      return (
        <EmptyState
          icon="warning-outline"
          title="Gagal Memuat Data"
          message="Tidak dapat mengambil data gempa dari BMKG. Silakan coba beberapa saat lagi."
        />
      );
    }

    const filteredData =
      activeTab === 'dirasakan'
        ? filterDirasakanByRange(dataToRender as Gempa[], dirasakanRange)
        : dataToRender;

    const feltMapMarkers: Array<{
      latitude: number;
      longitude: number;
      title: string;
      description: string;
      color: string;
    }> =
      activeTab === 'dirasakan'
        ? filteredData.reduce(
            (acc, item: Gempa) => {
              const parsed = parseCoordinates(item.Coordinates);
              if (!parsed) {
                return acc;
              }

              acc.push({
                latitude: parsed.latitude,
                longitude: parsed.longitude,
                title: `M ${item.Magnitude}`,
                description: `${item.Wilayah} • ${item.Tanggal} ${item.Jam}`,
                color: getMagnitudeColor(item.Magnitude),
              });
              return acc;
            },
            [] as Array<{
              latitude: number;
              longitude: number;
              title: string;
              description: string;
              color: string;
            }>,
          )
        : [];

    return (
      <FlatList
        data={filteredData}
        keyExtractor={(item, index) => {
          const source = item as unknown as Record<string, unknown>;
          const tanggal =
            typeof source.Tanggal === 'string'
              ? source.Tanggal
              : typeof source.tanggal === 'string'
              ? source.tanggal
              : 'tanggal';
          const jam =
            typeof source.Jam === 'string'
              ? source.Jam
              : typeof source.jam === 'string'
              ? source.jam
              : 'jam';
          const dateTime =
            typeof source.DateTime === 'string'
              ? source.DateTime
              : typeof source.datetime === 'string'
              ? source.datetime
              : '';

          return `${tanggal}-${jam}-${dateTime}-${index}`;
        }}
        renderItem={renderGempaCard}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          activeTab === 'dirasakan' && feltMapMarkers.length > 0 ? (
            <View style={styles.landscapeMapCard}>
              <View style={styles.mapTitleRow}>
                <Text style={styles.mapSectionTitle}>Peta Gempa Dirasakan</Text>
                <Text style={styles.mapCountText}>
                  {feltMapMarkers.length} titik
                </Text>
              </View>

              <View style={styles.filterRow}>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    dirasakanRange === 'all' && styles.filterChipActive,
                  ]}
                  onPress={() =>
                    setTabState(prev => ({ ...prev, dirasakanRange: 'all' }))
                  }
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      dirasakanRange === 'all' && styles.filterChipTextActive,
                    ]}
                  >
                    Semua
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    dirasakanRange === '24h' && styles.filterChipActive,
                  ]}
                  onPress={() =>
                    setTabState(prev => ({ ...prev, dirasakanRange: '24h' }))
                  }
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      dirasakanRange === '24h' && styles.filterChipTextActive,
                    ]}
                  >
                    24 Jam
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    dirasakanRange === '7d' && styles.filterChipActive,
                  ]}
                  onPress={() =>
                    setTabState(prev => ({ ...prev, dirasakanRange: '7d' }))
                  }
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      dirasakanRange === '7d' && styles.filterChipTextActive,
                    ]}
                  >
                    7 Hari
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.legendDotLow]} />
                  <Text style={styles.legendText}>{'< 4.0'}</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.legendDotModerate]} />
                  <Text style={styles.legendText}>4.0 - 4.9</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.legendDotStrong]} />
                  <Text style={styles.legendText}>5.0 - 5.9</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.legendDotMajor]} />
                  <Text style={styles.legendText}>{'>= 6.0'}</Text>
                </View>
              </View>

              <View style={styles.landscapeMapContainer}>
                <LeafletMap
                  latitude={-2.5}
                  longitude={118}
                  zoom={4}
                  fitToMarkers={false}
                  markers={feltMapMarkers}
                />
              </View>

              <TouchableOpacity
                style={styles.fullscreenButton}
                onPress={openDirasakanMapFullscreen}
              >
                <Icon
                  name="expand-outline"
                  size={16}
                  color={Colors.text.inverse}
                />
                <Text style={styles.fullscreenButtonText}>Perbesar Peta</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[Colors.accent.red]}
            tintColor={Colors.accent.red}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="earth-outline"
            title="Tidak Ada Data"
            message="Data gempa bumi tidak ditemukan atau belum diperbarui."
          />
        }
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Icon name="pulse" size={28} color={Colors.accent.red} />
          <View style={headerTitleOffsetStyle}>
            <Text style={styles.headerTitle}>Informasi Gempa</Text>
            <Text style={styles.headerSubtitle}>Data resmi dari BMKG</Text>
          </View>
        </View>
        {renderTabs()}
      </View>

      <View style={styles.contentWrapper}>{renderContent()}</View>

      <Modal
        visible={!!selectedGempa}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedGempa(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detail Gempa</Text>
              <Pressable onPress={() => setSelectedGempa(null)}>
                <Text style={styles.modalClose}>Tutup</Text>
              </Pressable>
            </View>

            {selectedGempa ? (
              <FlatList
                data={[
                  { label: 'Tanggal', value: selectedGempa.Tanggal },
                  { label: 'Jam', value: selectedGempa.Jam },
                  { label: 'Koordinat', value: selectedGempa.Coordinates },
                  { label: 'Lintang', value: selectedGempa.Lintang },
                  { label: 'Bujur', value: selectedGempa.Bujur },
                  { label: 'Magnitude', value: selectedGempa.Magnitude },
                  { label: 'Kedalaman', value: selectedGempa.Kedalaman },
                  { label: 'Wilayah', value: selectedGempa.Wilayah },
                  {
                    label: 'Potensi',
                    value: selectedGempa.Potensi || 'Tidak tersedia',
                  },
                  {
                    label: 'Dirasakan',
                    value: selectedGempa.Dirasakan || 'Tidak tersedia',
                  },
                ]}
                keyExtractor={(item, index) => `${item.label}-${index}`}
                renderItem={({ item }) => (
                  <View style={styles.detailRowModal}>
                    <Text style={styles.detailLabelModal}>{item.label}</Text>
                    <Text style={styles.detailValueModal}>{item.value}</Text>
                  </View>
                )}
                ListHeaderComponent={
                  selectedGempaCoordinates ? (
                    <View style={styles.modalMapContainer}>
                      <LeafletMap
                        latitude={selectedGempaCoordinates.latitude}
                        longitude={selectedGempaCoordinates.longitude}
                        markerTitle={`M ${selectedGempa.Magnitude}`}
                        markerColor={getMagnitudeColor(selectedGempa.Magnitude)}
                        markerDescription={`${selectedGempa.Wilayah} • ${selectedGempa.Kedalaman}`}
                      />
                    </View>
                  ) : null
                }
                ListFooterComponent={
                  selectedGempa.Shakemap ? (
                    <View style={styles.shakemapSection}>
                      <Text style={styles.shakemapTitle}>Shakemap</Text>
                      <Image
                        source={{ uri: selectedGempa.Shakemap }}
                        style={styles.shakemapImage}
                        resizeMode="contain"
                      />
                      <Text style={styles.shakemapUrlText}>
                        {selectedGempa.Shakemap}
                      </Text>
                      <TouchableOpacity
                        style={styles.openShakemapButton}
                        onPress={async () => {
                          try {
                            const supported = await Linking.canOpenURL(
                              selectedGempa.Shakemap!,
                            );
                            if (!supported) {
                              Alert.alert(
                                'Gagal Membuka Link',
                                'Perangkat tidak dapat membuka URL shakemap.',
                              );
                              return;
                            }
                            await Linking.openURL(selectedGempa.Shakemap!);
                          } catch {
                            Alert.alert(
                              'Gagal Membuka Link',
                              'Terjadi masalah saat membuka URL shakemap.',
                            );
                          }
                        }}
                      >
                        <Text style={styles.openShakemapButtonText}>
                          Buka Shakemap BMKG
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <Text style={styles.shakemapUrlText}>
                      Shakemap tidak tersedia
                    </Text>
                  )
                }
                contentContainerStyle={styles.modalContent}
              />
            ) : null}
          </View>
        </View>
      </Modal>

      <Modal
        visible={isDirasakanMapFullscreen}
        animationType="slide"
        onRequestClose={closeDirasakanMapFullscreen}
      >
        <View style={styles.fullscreenModalContainer}>
          <View style={styles.fullscreenModalHeader}>
            <Text style={styles.fullscreenModalTitle}>
              Peta Gempa Dirasakan
            </Text>
            <Pressable onPress={closeDirasakanMapFullscreen}>
              <Text style={styles.fullscreenModalClose}>Tutup</Text>
            </Pressable>
          </View>

          <Text style={styles.fullscreenModalHint}>
            Putar perangkat ke posisi landscape untuk area peta lebih lebar.
          </Text>

          <View style={styles.fullscreenMapContainer}>
            {activeTab === 'dirasakan' &&
            (dirasakanQuery.data || []).length > 0 ? (
              <LeafletMap
                latitude={-2.5}
                longitude={118}
                zoom={5}
                fitToMarkers={false}
                markers={
                  filterDirasakanByRange(
                    dirasakanQuery.data || [],
                    dirasakanRange,
                  )
                    .map(item => {
                      const parsed = parseCoordinates(item.Coordinates);
                      if (!parsed) {
                        return null;
                      }

                      return {
                        latitude: parsed.latitude,
                        longitude: parsed.longitude,
                        title: `M ${item.Magnitude}`,
                        description: `${item.Wilayah} • ${item.Tanggal} ${item.Jam}`,
                        color: getMagnitudeColor(item.Magnitude),
                      };
                    })
                    .filter(Boolean) as Array<{
                    latitude: number;
                    longitude: number;
                    title: string;
                    description: string;
                    color: string;
                  }>
                }
              />
            ) : (
              <EmptyState
                icon="map-outline"
                title="Peta Tidak Tersedia"
                message="Data lokasi gempa dirasakan belum tersedia."
              />
            )}
          </View>
        </View>
      </Modal>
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
    paddingBottom: 0,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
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
  },
  tabContainer: {
    flexDirection: 'row',
  },
  tabButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: Colors.accent.red,
  },
  tabText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
  tabTextActive: {
    color: Colors.accent.red,
    fontFamily: Typography.fontFamily.bold,
  },
  contentWrapper: {
    flex: 1,
  },
  listContainer: {
    padding: Layout.screenPadding.horizontal,
    paddingBottom: Spacing['4xl'],
  },
  card: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  cardMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  cardInfo: {
    flex: 1,
  },
  dateText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    marginBottom: 2,
  },
  wilayahText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    lineHeight: 22,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
  cardFooter: {
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  potensiWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
  },
  potensiText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    flex: 1,
    flexWrap: 'wrap',
    lineHeight: 20,
  },
  dirasakanWrapper: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.background.tertiary + '30',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  dirasakanLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    marginBottom: 2,
  },
  dirasakanText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    lineHeight: 20,
  },
  detailHintText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: Spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay.dark,
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '84%',
    backgroundColor: Colors.background.secondary,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingTop: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding.horizontal,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  modalTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  modalClose: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
  },
  modalContent: {
    padding: Layout.screenPadding.horizontal,
    paddingBottom: Spacing['4xl'],
  },
  modalMapContainer: {
    height: 220,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
    backgroundColor: Colors.background.tertiary,
  },
  landscapeMapCard: {
    marginBottom: Spacing.md,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
    padding: Spacing.md,
  },
  mapSectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  mapTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  mapCountText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: Colors.border.light,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.background.primary,
  },
  filterChipActive: {
    borderColor: Colors.accent.red,
    backgroundColor: '#FEE2E2',
  },
  filterChipText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  filterChipTextActive: {
    color: Colors.accent.red,
    fontFamily: Typography.fontFamily.semibold,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 10,
  },
  legendDotLow: {
    backgroundColor: '#0284C7',
  },
  legendDotModerate: {
    backgroundColor: '#D97706',
  },
  legendDotStrong: {
    backgroundColor: '#EA580C',
  },
  legendDotMajor: {
    backgroundColor: '#B42318',
  },
  legendText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  landscapeMapContainer: {
    width: '100%',
    height: 180,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    backgroundColor: Colors.background.tertiary,
  },
  fullscreenButton: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  fullscreenButtonText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
  },
  mapRotateHint: {
    marginTop: Spacing.xs,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
  fullscreenModalContainer: {
    flex: 1,
    backgroundColor: Colors.background.primary,
    paddingTop: Spacing.xl,
    paddingHorizontal: Layout.screenPadding.horizontal,
    paddingBottom: Spacing.lg,
  },
  fullscreenModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  fullscreenModalTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  fullscreenModalClose: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
  },
  fullscreenModalHint: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
  },
  fullscreenMapContainer: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border.light,
    backgroundColor: Colors.background.secondary,
  },
  detailRowModal: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  detailLabelModal: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginBottom: 2,
  },
  detailValueModal: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    lineHeight: 20,
  },
  shakemapSection: {
    marginTop: Spacing.lg,
  },
  shakemapTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  shakemapImage: {
    width: '100%',
    height: 240,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
    backgroundColor: Colors.background.tertiary,
  },
  shakemapUrlText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: Spacing.xs,
    lineHeight: 18,
  },
  openShakemapButton: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
  },
  openShakemapButtonText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
  },
});
