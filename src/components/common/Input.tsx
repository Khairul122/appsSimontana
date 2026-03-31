import React from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  I18nManager,
} from 'react-native';
import { Colors, Typography, BorderRadius, Spacing, Layout } from '../../theme';

export interface InputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  error?: string;
  disabled?: boolean;
  editable?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  maxLength?: number;
  onBlur?: () => void;
  onFocus?: () => void;
}

const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoCorrect = false,
  error,
  disabled = false,
  editable,
  multiline = false,
  numberOfLines = 1,
  icon,
  rightIcon,
  containerStyle,
  inputStyle,
  maxLength,
  onBlur,
  onFocus,
}) => {
  const [isFocused, setIsFocused] = React.useState(false);

  const getInputContainerStyle = (): ViewStyle => {
    return {
      flexDirection: 'row',
      alignItems: multiline ? 'flex-start' : 'center',
      height: multiline ? undefined : Layout.inputHeight,
      paddingHorizontal: Spacing.md,
      paddingVertical: multiline ? Spacing.sm : Spacing.md,
      backgroundColor: Colors.background.input,
      borderWidth: 1,
      borderColor: error
        ? Colors.border.error
        : isFocused
        ? Colors.border.focus
        : Colors.border.default,
      borderRadius: BorderRadius.md,
      opacity: disabled || editable === false ? 0.5 : 1,
    };
  };

  const getInputStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      flex: 1,
      fontFamily: Typography.fontFamily.regular,
      fontSize: Typography.fontSize.base,
      color: Colors.text.primary,
      textAlign: I18nManager.isRTL ? 'right' : 'left',
      paddingVertical: 0,
      marginVertical: 0,
    };

    if (multiline) {
      baseStyle.height = numberOfLines ? numberOfLines * 20 : 80;
      baseStyle.textAlignVertical = 'top';
    }

    return baseStyle;
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}

      <View style={getInputContainerStyle()}>
        {icon && <View style={styles.iconContainer}>{icon}</View>}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.text.tertiary}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          editable={editable !== undefined ? editable : !disabled}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          style={[getInputStyle(), inputStyle]}
          onFocus={() => {
            setIsFocused(true);
            onFocus?.();
          }}
          onBlur={() => {
            setIsFocused(false);
            onBlur?.();
          }}
        />

        {rightIcon && <View style={styles.iconContainer}>{rightIcon}</View>}
      </View>

      {error && (
        <Text style={styles.errorText}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  iconContainer: {
    marginHorizontal: Spacing.xs,
  },
  errorText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.accent.red,
    marginTop: Spacing.xs,
  },
});

export default Input;
