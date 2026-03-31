import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Colors, Typography } from '../../theme';

interface MagnitudeIndicatorProps {
  magnitude: number;
  size?: number;
}

export const MagnitudeIndicator: React.FC<MagnitudeIndicatorProps> = ({
  magnitude,
  size = 48,
}) => {
  const getMagColor = () => {
    if (magnitude >= 6.0) return Colors.disaster.kritis;
    if (magnitude >= 5.0) return Colors.disaster.tinggi;
    if (magnitude >= 4.0) return Colors.disaster.sedang;
    return Colors.disaster.rendah;
  };

  const magColor = getMagColor();

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: magColor + '20', // 20% opacity background
          borderColor: magColor,
        },
      ]}
    >
      <Text style={[styles.text, { color: magColor, fontSize: size * 0.35 }]}>
        {magnitude.toFixed(1)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  text: {
    fontFamily: Typography.fontFamily.bold,
  },
});
