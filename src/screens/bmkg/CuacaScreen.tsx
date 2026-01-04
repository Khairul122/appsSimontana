import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TextInput,
} from 'react-native';
import { Card, Loading, Button } from '../../components/common';
import { Colors, Typography, Spacing } from '../../theme';
import { useQuery } from '@tanstack/react-query';
import { bmkgService } from '../../api';
import { PrakiraanCuaca } from '../../types';

const CuacaScreen: React.FC = () => {
  const [wilayahId, setWilayahId] = useState('501264'); // Default: Jakarta

  const { data: cuaca, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['prakiraan-cuaca', wilayahId],
    queryFn: () => bmkgService.getPrakiraanCuaca(parseInt(wilayahId)),
    enabled: !!wilayahId,
  });

  const getWeatherIcon = (weather: string): string => {
    const weatherLower = weather.toLowerCase();
    if (weatherLower.includes('cerah') || weatherLower.includes('clear')) return '☀️';
    if (weatherLower.includes('berawan') || weatherLower.includes('cloudy')) return '⛅';
    if (weatherLower.includes('hujan') || weatherLower.includes('rain')) return '🌧️';
    if (weatherLower.includes('badai') || weatherLower.includes('storm')) return '⛈️';
    if (weatherLower.includes('kabut') || weatherLower.includes('fog')) return '🌫️';
    return '🌤️';
  };

  const renderCuacaItem = (item: any) => (
    <Card elevation="small" padding="medium" key={item.tanggal + item.waktu}>
      <View style={styles.cuacaHeader}>
        <View>
          <Text style={styles.dateText}>{item.tanggal}</Text>
          <Text style={styles.timeText}>{item.waktu}</Text>
        </View>
        <Text style={styles.weatherIcon}>{getWeatherIcon(item.cuaca)}</Text>
      </View>

      <View style={styles.temperatureSection}>
        <View style={styles.tempItem}>
          <Text style={styles.tempIcon}>🌡️</Text>
          <View>
            <Text style={styles.tempLabel}>Suhu Min</Text>
            <Text style={styles.tempValue}>{item.suhu_min}°C</Text>
          </View>
        </View>

        <View style={styles.tempItem}>
          <Text style={styles.tempIcon}>🌡️</Text>
          <View>
            <Text style={styles.tempLabel}>Suhu Max</Text>
            <Text style={styles.tempValue}>{item.suhu_max}°C</Text>
          </View>
        </View>
      </View>

      <View style={styles.humiditySection}>
        <View style={styles.humidityItem}>
          <Text style={styles.humidityIcon}>💧</Text>
          <View>
            <Text style={styles.humidityLabel}>Kelembaban Min</Text>
            <Text style={styles.humidityValue}>{item.kelembaban_min}%</Text>
          </View>
        </View>

        <View style={styles.humidityItem}>
          <Text style={styles.humidityIcon}>💧</Text>
          <View>
            <Text style={styles.humidityLabel}>Kelembaban Max</Text>
            <Text style={styles.humidityValue}>{item.kelembaban_max}%</Text>
          </View>
        </View>
      </View>

      <View style={styles.weatherStatus}>
        <Text style={styles.weatherStatusText}>{item.cuaca}</Text>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Prakiraan Cuaca</Text>
        <Text style={styles.headerSubtitle}>Data dari BMKG</Text>
      </View>

      {/* Search Input */}
      <Card elevation="small" padding="small" style={styles.searchCard}>
        <TextInput
          style={styles.searchInput}
          placeholder="Masukkan ID Wilayah"
          value={wilayahId}
          onChangeText={setWilayahId}
          keyboardType="numeric"
          placeholderTextColor={Colors.text.tertiary}
        />
      </Card>

      {/* Content */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[Colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <Loading text="Memuat data cuaca..." />
        ) : cuaca ? (
          <>
            {/* Location Header */}
            <Card elevation="small" padding="medium">
              <Text style={styles.locationName}>{cuaca.nama_wilayah}</Text>
              <Text style={styles.locationId}>ID: {cuaca.wilayah_id}</Text>
            </Card>

            {/* Weather List */}
            {cuaca.cuaca && cuaca.cuaca.length > 0 ? (
              cuaca.cuaca.map((item) => renderCuacaItem(item))
            ) : (
              <Card elevation="small" padding="large">
                <Text style={styles.noDataText}>Tidak ada data cuaca</Text>
              </Card>
            )}
          </>
        ) : (
          <Card elevation="small" padding="large">
            <Text style={styles.noDataText}>Gagal memuat data</Text>
          </Card>
        )}

        {/* Info Card */}
        <Card elevation="small" padding="medium" backgroundColor={Colors.infoLight + '20'}>
          <Text style={styles.infoTitle}>ℹ️ Informasi</Text>
          <Text style={styles.infoText}>
            Masukkan ID wilayah untuk melihat prakiraan cuaca. Contoh: 501264 untuk Jakarta
          </Text>
          <Button
            title="Refresh Data"
            onPress={() => refetch()}
            variant="outline"
            size="small"
            style={styles.refreshButton}
          />
        </Card>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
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
  searchCard: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  searchInput: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    padding: Spacing.sm,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  locationName: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  locationId: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
  cuacaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  dateText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  timeText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  weatherIcon: {
    fontSize: 48,
  },
  temperatureSection: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  tempItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    backgroundColor: Colors.background.secondary,
    borderRadius: 8,
  },
  tempIcon: {
    fontSize: 24,
    marginRight: Spacing.sm,
  },
  tempLabel: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  tempValue: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  humiditySection: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  humidityItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    backgroundColor: Colors.background.secondary,
    borderRadius: 8,
  },
  humidityIcon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  humidityLabel: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  humidityValue: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.base,
    color: Colors.info,
  },
  weatherStatus: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    alignItems: 'center',
  },
  weatherStatusText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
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
    lineHeight: 20,
  },
  refreshButton: {
    marginTop: Spacing.sm,
  },
});

export default CuacaScreen;
