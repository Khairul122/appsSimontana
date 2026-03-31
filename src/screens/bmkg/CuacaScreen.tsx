import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Image,
} from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, Layout } from '../../theme';
import { WilayahPicker } from '../../components/forms/WilayahPicker';
import { usePrakiraanCuaca } from '../../hooks/useBMKG';
import { GradientCard } from '../../components/common/GradientCard';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import EmptyState from '../../components/common/EmptyState';
import Icon from 'react-native-vector-icons/Ionicons';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

const normalizeAdm4Code = (value: string): string => {
  const compact = value.replace(/[^0-9]/g, '');
  if (compact.length !== 10) {
    return value;
  }

  return `${compact.slice(0, 2)}.${compact.slice(2, 4)}.${compact.slice(
    4,
    6,
  )}.${compact.slice(6)}`;
};

export const CuacaScreen = () => {
  const [selectedWilayahId, setSelectedWilayahId] = useState<string | null>(
    null,
  );
  const [selectedWilayahName, setSelectedWilayahName] = useState<string>('');

  const { data, isLoading, isError, refetch, isRefetching } =
    usePrakiraanCuaca(selectedWilayahId);

  const onDesaChange = (desaId: number, name: string, wilayahCode?: string) => {
    const normalizedFromWilayahCode = wilayahCode
      ? normalizeAdm4Code(wilayahCode)
      : '';
    const normalizedFromDesaId = normalizeAdm4Code(desaId.toString());

    const normalizedWilayahCode =
      normalizedFromWilayahCode || normalizedFromDesaId;

    if (!normalizedWilayahCode) {
      return;
    }

    setSelectedWilayahId(normalizedWilayahCode);
    setSelectedWilayahName(name);
  };

  const getWeatherIcon = (desc: string) => {
    const d = desc.toLowerCase();
    if (d.includes('cerah berawan')) return 'partly-sunny';
    if (d.includes('cerah')) return 'sunny';
    if (d.includes('petir')) return 'thunderstorm';
    if (d.includes('hujan')) return 'rainy';
    if (d.includes('berawan')) return 'cloudy';
    if (d.includes('kabut')) return 'cloud-outline';
    return 'partly-sunny';
  };

  const forecastItems = useMemo(() => {
    if (!Array.isArray(data?.cuaca)) {
      return [];
    }

    return data.cuaca
      .flatMap(group => (Array.isArray(group) ? group : []))
      .filter(item => !!item?.local_datetime || !!item?.datetime)
      .sort((a, b) => {
        const dateA = new Date(
          (a.local_datetime || a.datetime || '').replace(' ', 'T'),
        ).getTime();
        const dateB = new Date(
          (b.local_datetime || b.datetime || '').replace(' ', 'T'),
        ).getTime();
        return dateA - dateB;
      });
  }, [data]);

  const currentForecast = forecastItems[0];
  const hourlyForecast = forecastItems.slice(0, 12);

  const dailyForecast = useMemo(() => {
    const groups: Record<string, typeof forecastItems> = {};

    forecastItems.forEach(item => {
      const dateObj = parseISO(item.local_datetime.replace(' ', 'T'));
      const key = format(dateObj, 'yyyy-MM-dd');
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(item);
    });

    return Object.entries(groups)
      .slice(0, 3)
      .map(([dayKey, items]) => {
        const temps = items.map(item => item.t);
        const minTemp = Math.min(...temps);
        const maxTemp = Math.max(...temps);

        return {
          dayKey,
          items,
          minTemp,
          maxTemp,
          weatherDesc: items[0]?.weather_desc || '-',
          iconUrl: items[0]?.image,
        };
      });
  }, [forecastItems]);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[Colors.accent.safe]}
            tintColor={Colors.accent.safe}
          />
        }
      >
        <Text style={styles.headerTitle}>Prakiraan Cuaca</Text>
        <Text style={styles.headerSubtitle}>
          Pilih wilayah untuk melihat prakiraan cuaca 3 hari ke depan
        </Text>

        <View style={styles.pickerContainer}>
          <WilayahPicker onDesaChange={onDesaChange} />
        </View>

        {!selectedWilayahId && (
          <EmptyState
            icon="map-outline"
            title="Pilih Wilayah"
            message="Silakan pilih desa/kelurahan untuk melihat prakiraan cuaca."
          />
        )}

        {isLoading && (
          <View style={styles.loaderContainer}>
            <SkeletonLoader height={120} style={{ marginBottom: Spacing.md }} />
            <SkeletonLoader height={120} style={{ marginBottom: Spacing.md }} />
            <SkeletonLoader height={120} />
          </View>
        )}

        {isError && (
          <EmptyState
            icon="warning-outline"
            title="Gagal Memuat Data"
            message="Terjadi kesalahan saat mengambil prakiraan cuaca. Pastikan koneksi internet Anda stabil."
          />
        )}

        {data && forecastItems.length > 0 && currentForecast && (
          <View style={styles.cuacaContainer}>
            <GradientCard style={styles.currentCard} padding="large">
              <View style={styles.currentHeader}>
                <View style={styles.currentTitleWrap}>
                  <Text style={styles.sectionTitle}>
                    <Icon
                      name="location"
                      size={18}
                      color={Colors.primaryLight}
                    />{' '}
                    {selectedWilayahName || data.lokasi?.desa || 'Wilayah'}
                  </Text>
                  <Text style={styles.areaText}>
                    {data.lokasi?.kecamatan || '-'},{' '}
                    {data.lokasi?.kotkab || '-'}
                  </Text>
                  {data.lokasi?.adm4 ? (
                    <Text style={styles.adm4Text}>
                      ADM4: {data.lokasi.adm4}
                    </Text>
                  ) : null}
                </View>

                {currentForecast.image ? (
                  <Image
                    source={{ uri: currentForecast.image }}
                    style={styles.heroWeatherIcon}
                    resizeMode="contain"
                  />
                ) : (
                  <Icon
                    name={getWeatherIcon(currentForecast.weather_desc)}
                    size={56}
                    color={Colors.text.primary}
                  />
                )}
              </View>

              <View style={styles.currentTempRow}>
                <Text style={styles.currentTemp}>{currentForecast.t}°</Text>
                <View style={styles.currentMetaBlock}>
                  <Text style={styles.currentDesc}>
                    {currentForecast.weather_desc}
                  </Text>
                  <Text style={styles.currentTime}>
                    {format(
                      parseISO(
                        currentForecast.local_datetime.replace(' ', 'T'),
                      ),
                      'EEEE, dd MMM • HH:mm',
                      { locale: id },
                    )}
                  </Text>
                </View>
              </View>

              <View style={styles.metricsRow}>
                <View style={styles.metricChip}>
                  <Icon name="water" size={14} color={Colors.text.secondary} />
                  <Text style={styles.metricText}>{currentForecast.hu}%</Text>
                </View>
                <View style={styles.metricChip}>
                  <Icon
                    name="rainy-outline"
                    size={14}
                    color={Colors.text.secondary}
                  />
                  <Text style={styles.metricText}>
                    {currentForecast.tp ?? 0} mm
                  </Text>
                </View>
                <View style={styles.metricChip}>
                  <Icon
                    name="navigate"
                    size={14}
                    color={Colors.text.secondary}
                  />
                  <Text style={styles.metricText}>
                    {currentForecast.ws} km/j {currentForecast.wd}
                  </Text>
                </View>
                <View style={styles.metricChip}>
                  <Icon name="eye" size={14} color={Colors.text.secondary} />
                  <Text style={styles.metricText}>
                    {currentForecast.vs_text}
                  </Text>
                </View>
              </View>
            </GradientCard>

            <Text style={styles.subSectionTitle}>Per Jam</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hourlyScrollContent}
            >
              {hourlyForecast.map((item, index) => {
                const dateObj = parseISO(item.local_datetime.replace(' ', 'T'));
                return (
                  <View
                    key={`${item.datetime}-${index}`}
                    style={styles.hourCard}
                  >
                    <Text style={styles.hourTime}>
                      {format(dateObj, 'HH:mm')}
                    </Text>
                    {item.image ? (
                      <Image
                        source={{ uri: item.image }}
                        style={styles.hourIcon}
                        resizeMode="contain"
                      />
                    ) : (
                      <Icon
                        name={getWeatherIcon(item.weather_desc)}
                        size={20}
                        color={Colors.text.primary}
                      />
                    )}
                    <Text style={styles.hourTemp}>{item.t}°</Text>
                    <Text style={styles.hourRain}>{item.tp ?? 0} mm</Text>
                  </View>
                );
              })}
            </ScrollView>

            <Text style={styles.subSectionTitle}>3 Hari Kedepan</Text>
            {dailyForecast.map(day => {
              const dayDate = parseISO(`${day.dayKey}T00:00:00`);
              return (
                <GradientCard
                  key={day.dayKey}
                  style={styles.dailyCard}
                  padding="medium"
                >
                  <View style={styles.dailyHeader}>
                    <View>
                      <Text style={styles.dailyDate}>
                        {format(dayDate, 'EEEE, dd MMM', { locale: id })}
                      </Text>
                      <Text style={styles.dailyDesc}>{day.weatherDesc}</Text>
                    </View>
                    <View style={styles.dailyRight}>
                      <Text style={styles.dailyTemp}>{day.maxTemp}°</Text>
                      <Text style={styles.dailyTempMin}>{day.minTemp}°</Text>
                    </View>
                  </View>
                </GradientCard>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollContent: {
    padding: Layout.screenPadding.horizontal,
  },
  headerTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['2xl'],
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xl,
  },
  pickerContainer: {
    backgroundColor: Colors.background.secondary,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
  },
  loaderContainer: {
    marginTop: Spacing.md,
  },
  cuacaContainer: {
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  subSectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  currentCard: {
    marginBottom: Spacing.sm,
  },
  currentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  currentTitleWrap: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  areaText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  adm4Text: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  heroWeatherIcon: {
    width: 64,
    height: 64,
  },
  currentTempRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  currentTemp: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: 54,
    lineHeight: 56,
    color: Colors.text.primary,
    marginRight: Spacing.md,
  },
  currentMetaBlock: {
    flex: 1,
    paddingBottom: Spacing.xs,
  },
  currentDesc: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  currentTime: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metricChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background.secondary,
    gap: Spacing.xs,
  },
  metricText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  hourlyScrollContent: {
    paddingRight: Spacing.md,
    gap: Spacing.sm,
  },
  hourCard: {
    width: 82,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hourTime: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  hourIcon: {
    width: 24,
    height: 24,
    marginVertical: Spacing.xs,
  },
  hourTemp: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  hourRain: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: 2,
  },
  dailyCard: {
    marginBottom: Spacing.sm,
  },
  dailyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dailyDate: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  dailyDesc: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  dailyRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.xs,
  },
  dailyTemp: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  dailyTempMin: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
  },
});

export default CuacaScreen;
