import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../../theme';

export interface BadgeProps {
  text: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'gray';
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
}

const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'info',
  size = 'medium',
  style,
}) => {
  const getBadgeStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      alignSelf: 'flex-start',
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.full,
    };

    // Size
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

    // Variant
    switch (variant) {
      case 'success':
        baseStyle.backgroundColor = Colors.successLight;
        break;
      case 'warning':
        baseStyle.backgroundColor = Colors.warningLight;
        break;
      case 'error':
        baseStyle.backgroundColor = Colors.errorLight;
        break;
      case 'gray':
        baseStyle.backgroundColor = Colors.gray[200];
        break;
      default:
        baseStyle.backgroundColor = Colors.infoLight;
    }

    return baseStyle;
  };

  const getTextStyle = () => {
    const baseTextStyle = {
      fontFamily: Typography.fontFamily.semibold,
      fontSize: Typography.fontSize.sm,
    };

    // Variant
    switch (variant) {
      case 'success':
        return { ...baseTextStyle, color: Colors.successDark };
      case 'warning':
        return { ...baseTextStyle, color: Colors.warningDark };
      case 'error':
        return { ...baseTextStyle, color: Colors.errorDark };
      case 'gray':
        return { ...baseTextStyle, color: Colors.gray[700] };
      default:
        return { ...baseTextStyle, color: Colors.infoDark };
    }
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
