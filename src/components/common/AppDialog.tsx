import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BorderRadius, Colors, Spacing, Typography } from '../../theme';
import Button from './Button';

type DialogVariant = 'info' | 'success' | 'warning' | 'error';

interface AppDialogProps {
  visible: boolean;
  title: string;
  message: string;
  variant?: DialogVariant;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const AppDialog: React.FC<AppDialogProps> = ({
  visible,
  title,
  message,
  variant = 'info',
  confirmText = 'OK',
  cancelText = 'Batal',
  showCancel = false,
  onConfirm,
  onCancel,
}) => {
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    if (!visible) {
      return;
    }

    overlayOpacity.setValue(0);
    cardScale.setValue(0.92);

    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        damping: 14,
        stiffness: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [cardScale, overlayOpacity, visible]);

  const variantColor =
    variant === 'success'
      ? Colors.status.success
      : variant === 'warning'
      ? Colors.status.warning
      : variant === 'error'
      ? Colors.status.error
      : Colors.primary;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onCancel}
    >
      <Animated.View style={[styles.backdrop, { opacity: overlayOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <Animated.View
          style={[
            styles.card,
            {
              transform: [{ scale: cardScale }],
            },
          ]}
        >
          <View style={[styles.marker, { backgroundColor: variantColor }]} />
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.actionsRow}>
            {showCancel ? (
              <Button
                title={cancelText}
                variant="outline"
                onPress={onCancel}
                style={styles.actionButton}
              />
            ) : null}
            <Button
              title={confirmText}
              onPress={onConfirm}
              style={styles.actionButton}
            />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay.dark,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  marker: {
    width: 56,
    height: 5,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  message: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    lineHeight: 22,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.lg,
  },
  actionButton: {
    minWidth: 96,
    marginLeft: Spacing.sm,
  },
});

export default AppDialog;
