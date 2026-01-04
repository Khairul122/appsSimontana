import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { Colors, Typography, BorderRadius, Spacing, Layout, Shadows } from '../../theme';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
}) => {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BorderRadius.md,
      overflow: 'hidden',
    };

    // Size
    switch (size) {
      case 'small':
        baseStyle.height = Layout.buttonHeight.small;
        baseStyle.paddingHorizontal = Spacing.md;
        break;
      case 'large':
        baseStyle.height = Layout.buttonHeight.large;
        baseStyle.paddingHorizontal = Spacing.xl;
        break;
      default:
        baseStyle.height = Layout.buttonHeight.medium;
        baseStyle.paddingHorizontal = Spacing.lg;
    }

    // Width
    if (fullWidth) {
      baseStyle.width = '100%';
    }

    // Variant
    switch (variant) {
      case 'secondary':
        baseStyle.backgroundColor = Colors.secondary;
        break;
      case 'outline':
        baseStyle.backgroundColor = 'transparent';
        baseStyle.borderWidth = 1;
        baseStyle.borderColor = Colors.primary;
        break;
      case 'ghost':
        baseStyle.backgroundColor = 'transparent';
        break;
      case 'danger':
        baseStyle.backgroundColor = Colors.error;
        break;
      case 'success':
        baseStyle.backgroundColor = Colors.success;
        break;
      default:
        baseStyle.backgroundColor = Colors.primary;
    }

    // Disabled
    if (disabled || loading) {
      baseStyle.opacity = 0.5;
    }

    // Shadow for non-ghost buttons
    if (variant !== 'outline' && variant !== 'ghost') {
      Object.assign(baseStyle, Shadows.small);
    }

    return baseStyle;
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontFamily: Typography.fontFamily.semibold,
      fontSize: Typography.fontSize.base,
      color: Colors.white,
    };

    // Size
    switch (size) {
      case 'small':
        baseStyle.fontSize = Typography.fontSize.sm;
        break;
      case 'large':
        baseStyle.fontSize = Typography.fontSize.lg;
        break;
    }

    // Variant
    switch (variant) {
      case 'outline':
      case 'ghost':
        baseStyle.color = Colors.primary;
        break;
      default:
        baseStyle.color = Colors.white;
    }

    return baseStyle;
  };

  return (
    <TouchableOpacity
      style={[styles.button, getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          size={size === 'small' ? 'small' : 'large'}
          color={variant === 'outline' || variant === 'ghost' ? Colors.primary : Colors.white}
        />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <>{icon}</>
          )}
          <Text style={[styles.text, getTextStyle(), textStyle]}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <>{icon}</>
          )}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    marginVertical: Spacing.xs,
  },
  text: {
    marginHorizontal: Spacing.xs,
  },
});

export default Button;
