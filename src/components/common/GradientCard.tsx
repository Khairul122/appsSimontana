import React from 'react';
import { StyleSheet, StyleProp, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Colors, Gradients, BorderRadius, Spacing } from '../../theme';

interface GradientCardProps {
  children: React.ReactNode;
  variant?: 'card' | 'danger' | 'warning' | 'hero';
  style?: StyleProp<ViewStyle>;
  padding?: 'none' | 'small' | 'medium' | 'large';
}

export const GradientCard: React.FC<GradientCardProps> = ({
  children,
  variant = 'card',
  style,
  padding = 'medium',
}) => {
  const gradientColors = Gradients[variant] || Gradients.card;

  const getPadding = () => {
    switch (padding) {
      case 'small':
        return Spacing.sm;
      case 'medium':
        return Spacing.md;
      case 'large':
        return Spacing.lg;
      default:
        return 0;
    }
  };

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { padding: getPadding() }, style]}
    >
      {children}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    shadowColor: Colors.shadow.default,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});
