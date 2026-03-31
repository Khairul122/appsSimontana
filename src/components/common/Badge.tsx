import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../../theme';

export interface BadgeProps {
  text: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'gray' | 'rendah' | 'sedang' | 'tinggi' | 'kritis';
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
}

const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'info',
  size = 'medium',
  style,
}) => {
  const getColors = () => {
    switch (variant) {
      case 'success': return { bg: Colors.status.success + '20', text: Colors.status.success };
      case 'warning': return { bg: Colors.status.warning + '20', text: Colors.status.warning };
      case 'error': return { bg: Colors.status.error + '20', text: Colors.status.error };
      case 'gray': return { bg: Colors.background.tertiary, text: Colors.text.secondary };
      
      // Disaster mapped variants
      case 'rendah': return { bg: Colors.disaster.rendah + '20', text: Colors.disaster.rendah };
      case 'sedang': return { bg: Colors.disaster.sedang + '20', text: Colors.disaster.sedang };
      case 'tinggi': return { bg: Colors.disaster.tinggi + '20', text: Colors.disaster.tinggi };
      case 'kritis': return { bg: Colors.disaster.kritis + '20', text: Colors.disaster.kritis };
      
      // Info
      default: return { bg: Colors.status.info + '20', text: Colors.status.info };
    }
  };

  const getBadgeStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      alignSelf: 'flex-start',
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.full,
      backgroundColor: getColors().bg,
      borderWidth: 1,
      borderColor: getColors().text + '40', // slightly transparent border
    };

    switch (size) {
      case 'small':
        baseStyle.paddingHorizontal = Spacing.xs;
        baseStyle.paddingVertical = 2;
        break;
      case 'large':
        baseStyle.paddingHorizontal = Spacing.md;
        baseStyle.paddingVertical = Spacing.sm;
        break;
    }

    return baseStyle;
  };

  const getTextStyle = () => {
    return {
      fontFamily: Typography.fontFamily.semibold,
      fontSize: size === 'small' ? Typography.fontSize.xs : size === 'large' ? Typography.fontSize.base : Typography.fontSize.sm,
      color: getColors().text,
    };
  };

  return (
    <View style={[styles.badge, getBadgeStyle(), style]}>
      <Text style={getTextStyle()}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    marginVertical: Spacing.xs,
  },
});

export default Badge;
