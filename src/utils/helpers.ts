import { Platform } from 'react-native';
import { LAPORAN_STATUS } from '../constants';

/**
 * Format date to readable string
 */
export const formatDate = (dateString: string): string => {
  if (!dateString || dateString === 'null' || dateString === 'undefined') {
    return '-';
  }

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit yang lalu`;
  if (diffHours < 24) return `${diffHours} jam yang lalu`;
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari yang lalu`;

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
};

/**
 * Format date to full date string
 */
export const formatFullDate = (dateString: string): string => {
  if (!dateString || dateString === 'null' || dateString === 'undefined') {
    return '-';
  }

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format date to short date string
 */
export const formatShortDate = (dateString: string): string => {
  if (!dateString || dateString === 'null' || dateString === 'undefined') {
    return '-';
  }

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Get status color
 */
export const getStatusColor = (status: string): string => {
  switch (status) {
    case LAPORAN_STATUS.SELESAI:
      return '#10B981'; // Green
    case LAPORAN_STATUS.DIPROSES:
      return '#3B82F6'; // Blue
    case LAPORAN_STATUS.TINDAK_LANJUT:
      return '#F59E0B'; // Orange
    case LAPORAN_STATUS.MENUNGGU:
      return '#9CA3AF'; // Gray
    case LAPORAN_STATUS.DITOLAK:
      return '#EF4444'; // Red
    default:
      return '#9CA3AF';
  }
};

/**
 * Get status background color
 */
export const getStatusBackgroundColor = (status: string): string => {
  switch (status) {
    case LAPORAN_STATUS.SELESAI:
      return '#D1FAE5'; // Light Green
    case LAPORAN_STATUS.DIPROSES:
      return '#DBEAFE'; // Light Blue
    case LAPORAN_STATUS.TINDAK_LANJUT:
      return '#FEF3C7'; // Light Orange
    case LAPORAN_STATUS.MENUNGGU:
      return '#F3F4F6'; // Light Gray
    case LAPORAN_STATUS.DITOLAK:
      return '#FEE2E2'; // Light Red
    default:
      return '#F3F4F6';
  }
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^(\+62|62|0)[0-9]{9,12}$/;
  return phoneRegex.test(phone);
};

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');

  // Add +62 prefix if starts with 0
  if (cleaned.startsWith('0')) {
    return '+62' + cleaned.substring(1);
  }

  // Add +62 if starts with 62 and no +
  if (cleaned.startsWith('62') && !phone.startsWith('+')) {
    return '+' + cleaned;
  }

  return phone;
};

/**
 * Truncate text
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Capitalize first letter
 */
export const capitalize = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Get platform-specific value
 */
export const getPlatformValue = <T>(ios: T, android: T): T => {
  return Platform.OS === 'ios' ? ios : android;
};

/**
 * Delay execution
 */
export const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Generate random ID
 */
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15);
};

/**
 * Check if object is empty
 */
export const isEmpty = (obj: any): boolean => {
  return Object.keys(obj).length === 0;
};

/**
 * Deep clone object
 */
export const deepClone = <T>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Get initials from name
 */
export const getInitials = (name: string): string => {
  const words = name.trim().split(' ');
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase();
  }
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
};

/**
 * Calculate distance between two coordinates (in km)
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * Format file size
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Sanitize filename
 */
export const sanitizeFilename = (filename: string): string => {
  return filename.replace(/[^a-z0-9]/gi, '_').toLowerCase();
};
