import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Card, Badge } from '../../components/common';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { Gempa } from '../../types';

interface GempaMapModalProps {
  visible: boolean;
  gempa: Gempa | null;
  onClose: () => void;
}

const GempaMapModal: React.FC<GempaMapModalProps> = ({
  visible,
  gempa,
  onClose,
}) => {
  if (!gempa) return null;

  // Parse coordinates from "4.75,96.81" format
  const parseCoordinates = (coordinates: string): { latitude: number; longitude: number } | null => {
    try {
      const [lat, lng] = coordinates.split(',').map((coord) => parseFloat(coord.trim()));
      if (isNaN(lat) || isNaN(lng)) return null;
      return { latitude: lat, longitude: lng };
    } catch (error) {
      return null;
    }
  };

  const coordinates = parseCoordinates(gempa.Coordinates);

  // Helper function to get magnitude value
  const getMagnitudeValue = (magnitudeStr: string): number => {
    const parsed = parseFloat(magnitudeStr);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Helper function to get magnitude color
  const getMagnitudeColor = (magnitudeStr: string): string => {
    const magnitude = getMagnitudeValue(magnitudeStr);
    if (magnitude >= 7.0) return Colors.error;
    if (magnitude >= 6.0) return Colors.warning;
    if (magnitude >= 5.0) return Colors.info;
    return Colors.success;
  };

  // Check if gempa was felt
  const isFelt = (): boolean => {
    return !!gempa.Dirasakan && gempa.Dirasakan.length > 0;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Peta Gempa</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Map View */}
        {coordinates ? (
          <MapView
            provider={PROVIDER_DEFAULT}
            style={styles.map}
            initialRegion={{
              latitude: coordinates.latitude,
              longitude: coordinates.longitude,
              latitudeDelta: 2.5,
              longitudeDelta: 2.5,
            }}
          >
            <Marker
              coordinate={{
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
              }}
              title={`M ${gempa.Magnitude}`}
              description={gempa.Wilayah}
            >
              <View style={[styles.markerContainer, { backgroundColor: getMagnitudeColor(gempa.Magnitude) }]}>
                <Text style={styles.markerText}>M {gempa.Magnitude}</Text>
              </View>
            </Marker>
          </MapView>
        ) : (
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapPlaceholderText}>⚠️</Text>
            <Text style={styles.mapPlaceholderText}>Koordinat tidak tersedia</Text>
          </View>
        )}

        {/* Earthquake Details Card */}
        <View style={styles.detailsContainer}>
          <Card elevation="medium" padding="medium">
            {/* Magnitude & Badge */}
            <View style={styles.gempaHeader}>
              <View style={[styles.magnitudeBadge, { backgroundColor: getMagnitudeColor(gempa.Magnitude) }]}>
                <Text style={styles.magnitudeText}>M {gempa.Magnitude}</Text>
              </View>
              {isFelt() && (
                <Badge text="Dirasakan" variant="warning" size="small" />
              )}
            </View>

            {/* Location */}
            <Text style={styles.location}>{gempa.Wilayah}</Text>

            {/* Details */}
            <View style={styles.detailsSection}>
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

              {coordinates && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailIcon}>🌍</Text>
                  <Text style={styles.detailText}>
                    {coordinates.latitude.toFixed(4)}, {coordinates.longitude.toFixed(4)}
                  </Text>
                </View>
              )}
            </View>

            {/* Potensi */}
            {gempa.Potensi && (
              <View style={styles.potensiSection}>
                <Text style={styles.potensiLabel}>Potensi:</Text>
                <Text style={styles.potensiText}>{gempa.Potensi}</Text>
              </View>
            )}

            {/* Dirasakan */}
            {gempa.Dirasakan && (
              <View style={styles.dirasakanSection}>
                <Text style={styles.dirasakanLabel}>Dirasakan:</Text>
                <Text style={styles.dirasakanText}>{gempa.Dirasakan}</Text>
              </View>
            )}
          </Card>

          {/* Close Button */}
          <TouchableOpacity style={styles.closeButtonBottom} onPress={onClose}>
            <Text style={styles.closeButtonBottomText}>Tutup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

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
    paddingTop: Spacing.xl,
  },
  headerTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  map: {
    width: '100%',
    height: SCREEN_HEIGHT * 0.5,
  },
  mapPlaceholder: {
    width: '100%',
    height: SCREEN_HEIGHT * 0.5,
    backgroundColor: Colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPlaceholderText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.base,
    color: Colors.text.tertiary,
    marginTop: Spacing.sm,
  },
  detailsContainer: {
    padding: Spacing.lg,
    maxHeight: SCREEN_HEIGHT * 0.5,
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
  detailsSection: {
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
  markerContainer: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.error,
  },
  markerText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.sm,
    color: Colors.white,
    fontWeight: '700',
  },
  closeButtonBottom: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  closeButtonBottomText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.white,
  },
});

export default GempaMapModal;
