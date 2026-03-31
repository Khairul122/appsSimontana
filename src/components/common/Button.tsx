import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { Colors, Typography, BorderRadius, Spacing, Layout } from '../../theme';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?:
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'ghost'
    | 'danger'
    | 'success';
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
  const getContainerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: BorderRadius.md,
      overflow: 'hidden',
    };

    if (fullWidth) {
      baseStyle.width = '100%';
    }

    // Non-gradient and specific variant spacing
    if (disabled || loading) {
      baseStyle.opacity = 0.5;
    }

    if (variant === 'danger' || variant === 'primary') {
      baseStyle.shadowColor =
        variant === 'danger' ? Colors.accent.red : Colors.primary;
      baseStyle.shadowOffset = { width: 0, height: 4 };
      baseStyle.shadowOpacity = 0.3;
      baseStyle.shadowRadius = 8;
      baseStyle.elevation = 6;
    }

    return baseStyle;
  };

  const getInnerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal:
        size === 'small'
          ? Spacing.md
          : size === 'large'
          ? Spacing.xl
          : Spacing.lg,
      height:
        size === 'small'
          ? Layout.buttonHeight.small
          : size === 'large'
          ? Layout.buttonHeight.large
          : Layout.buttonHeight.medium,
    };

    switch (variant) {
      case 'secondary':
        baseStyle.backgroundColor = Colors.background.tertiary;
        break;
      case 'outline':
        baseStyle.backgroundColor = 'transparent';
        baseStyle.borderWidth = 1.5;
        baseStyle.borderColor = Colors.primaryLight;
        break;
      case 'ghost':
        baseStyle.backgroundColor = 'transparent';
        break;
      case 'success':
        baseStyle.backgroundColor = Colors.accent.safe;
        break;
      case 'primary':
        baseStyle.backgroundColor = Colors.primary;
        break;
      case 'danger':
        baseStyle.backgroundColor = Colors.accent.red;
        break;
    }

    return baseStyle;
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontFamily: Typography.fontFamily.semibold,
      fontSize:
        size === 'small'
          ? Typography.fontSize.sm
          : size === 'large'
          ? Typography.fontSize.lg
          : Typography.fontSize.base,
      color: Colors.text.inverse,
    };

    switch (variant) {
      case 'secondary':
        baseStyle.color = Colors.text.primary;
        break;
      case 'outline':
      case 'ghost':
        baseStyle.color = Colors.primaryLight;
        break;
      case 'success':
        baseStyle.color = Colors.text.inverse;
        break;
      default:
        baseStyle.color = Colors.text.inverse;
        break;
    }

    return baseStyle;
  };

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size={size === 'small' ? 'small' : 'small'}
          color={
            variant === 'outline' || variant === 'ghost'
              ? Colors.primaryLight
              : Colors.text.inverse
          }
        />
      );
    }

    return (
      <>
        {icon && iconPosition === 'left' && icon}
        <Text style={[styles.text, getTextStyle(), textStyle]}>{title}</Text>
        {icon && iconPosition === 'right' && icon}
      </>
    );
  };

  return (
    <TouchableOpacity
      style={[styles.button, getContainerStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      <View style={getInnerStyle()}>{renderContent()}</View>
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
