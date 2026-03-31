import { Alert } from 'react-native';

/**
 * Alert utility for consistent and user-friendly notifications
 */
export class AppAlert {
  /**
   * Show success alert
   * @param title Alert title
   * @param message Success message
   * @param callback Optional callback after OK
   */
  static success(title: string, message: string, callback?: () => void): void {
    Alert.alert(
      `✅ ${title}`,
      message,
      [
        {
          text: 'OK',
          onPress: callback,
        },
      ],
      { cancelable: true },
    );
  }

  /**
   * Show error alert with detailed error message
   * @param title Alert title
   * @param error Error object or message
   * @param callback Optional callback after OK
   */
  static error(title: string, error: any, callback?: () => void): void {
    let errorMessage = 'Terjadi kesalahan sistem. Mohon mencoba kembali.';

    // Parse error object
    if (typeof error === 'string') {
      errorMessage = error;
    } else if (error?.message) {
      errorMessage = error.message;
    } else if (error?.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error?.response?.data?.errors) {
      // Handle Laravel validation errors
      const errors = error.response.data.errors;
      const errorMessages = Object.keys(errors).map(key => {
        const fieldErrors = Array.isArray(errors[key])
          ? errors[key]
          : [errors[key]];
        return `${fieldErrors.join(', ')}`;
      });
      errorMessage = errorMessages.join('\n');
    } else if (error?.response?.data) {
      errorMessage = JSON.stringify(error.response.data);
    }

    // Limit error message length
    if (errorMessage.length > 500) {
      errorMessage = errorMessage.substring(0, 500) + '...';
    }

    Alert.alert(
      `❌ ${title}`,
      errorMessage,
      [
        {
          text: 'OK',
          onPress: callback,
        },
      ],
      { cancelable: true },
    );
  }

  /**
   * Show info alert
   * @param title Alert title
   * @param message Info message
   * @param callback Optional callback after OK
   */
  static info(title: string, message: string, callback?: () => void): void {
    Alert.alert(
      `ℹ️ ${title}`,
      message,
      [
        {
          text: 'OK',
          onPress: callback,
        },
      ],
      { cancelable: true },
    );
  }

  /**
   * Show warning alert
   * @param title Alert title
   * @param message Warning message
   * @param buttons Optional buttons (default: OK)
   * @param callback Optional callback after button press
   */
  static warning(title: string, message: string, callback?: () => void): void {
    Alert.alert(
      `⚠️ ${title}`,
      message,
      [
        {
          text: 'OK',
          onPress: callback,
        },
      ],
      { cancelable: true },
    );
  }

  /**
   * Show confirmation alert
   * @param title Alert title
   * @param message Confirmation message
   * @param onConfirm Callback when confirmed
   * @param onCancel Optional callback when cancelled
   */
  static confirm(
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void,
  ): void {
    Alert.alert(
      `🤔 ${title}`,
      message,
      [
        {
          text: 'Batal',
          onPress: onCancel,
          style: 'cancel',
        },
        {
          text: 'Ya',
          onPress: onConfirm,
        },
      ],
      { cancelable: true },
    );
  }

  /**
   * Show delete confirmation alert
   * @param itemName Name of item to delete
   * @param onConfirm Callback when confirmed
   * @param onCancel Optional callback when cancelled
   */
  static deleteConfirm(
    itemName: string,
    onConfirm: () => void,
    onCancel?: () => void,
  ): void {
    Alert.alert(
      '🗑️ Konfirmasi Penghapusan',
      `Apakah Anda mengonfirmasi penghapusan data "${itemName}"? Tindakan ini tidak dapat diurungkan.`,
      [
        {
          text: 'Batal',
          onPress: onCancel,
          style: 'cancel',
        },
        {
          text: 'Hapus',
          onPress: onConfirm,
          style: 'destructive',
        },
      ],
      { cancelable: true },
    );
  }

  /**
   * Show logout confirmation alert
   * @param onConfirm Callback when confirmed
   * @param onCancel Optional callback when cancelled
   */
  static logoutConfirm(onConfirm: () => void, onCancel?: () => void): void {
    Alert.alert(
      '🚪 Konfirmasi Keluar',
      'Apakah Anda mengonfirmasi untuk mengakhiri sesi aplikasi?',
      [
        {
          text: 'Batal',
          onPress: onCancel,
          style: 'cancel',
        },
        {
          text: 'Keluar',
          onPress: onConfirm,
        },
      ],
      { cancelable: true },
    );
  }
}

// Convenience functions for quick access
export const showSuccess = (
  title: string,
  message: string,
  callback?: () => void,
) => AppAlert.success(title, message, callback);

export const showError = (title: string, error: any, callback?: () => void) =>
  AppAlert.error(title, error, callback);

export const showInfo = (
  title: string,
  message: string,
  callback?: () => void,
) => AppAlert.info(title, message, callback);

export const showWarning = (
  title: string,
  message: string,
  callback?: () => void,
) => AppAlert.warning(title, message, callback);

export const showConfirm = (
  title: string,
  message: string,
  onConfirm: () => void,
  onCancel?: () => void,
) => AppAlert.confirm(title, message, onConfirm, onCancel);

export const showDeleteConfirm = (
  itemName: string,
  onConfirm: () => void,
  onCancel?: () => void,
) => AppAlert.deleteConfirm(itemName, onConfirm, onCancel);

export const showLogoutConfirm = (
  onConfirm: () => void,
  onCancel?: () => void,
) => AppAlert.logoutConfirm(onConfirm, onCancel);

export default AppAlert;
