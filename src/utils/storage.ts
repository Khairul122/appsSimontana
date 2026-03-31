import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Safe storage utilities to prevent undefined/null issues
 */
export class SafeStorage {
  /**
   * Safely set item in AsyncStorage
   * @param key Storage key
   * @param value Value to store (must not be undefined)
   * @throws Error if value is undefined
   */
  static async setItem(key: string, value: string): Promise<void> {
    if (value === undefined || value === null) {
      throw new Error(`Cannot set undefined/null for key: ${key}`);
    }
    return await AsyncStorage.setItem(key, value);
  }

  /**
   * Safely set multiple items in AsyncStorage
   * @param keyValuePairs Array of [key, value] pairs
   * @throws Error if any value is undefined
   */
  static async multiSet(keyValuePairs: [string, string][]): Promise<void> {
    // Validate all values before setting
    for (const [key, value] of keyValuePairs) {
      if (value === undefined || value === null) {
        throw new Error(`Cannot set undefined/null for key: ${key}`);
      }
    }
    return await AsyncStorage.multiSet(keyValuePairs);
  }

  /**
   * Safely get item from AsyncStorage
   * @param key Storage key
   * @returns Value or null if not found
   */
  static async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`Error getting item for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Safely remove item from AsyncStorage
   * @param key Storage key
   */
  static async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing item for key ${key}:`, error);
    }
  }

  /**
   * Safely remove multiple items from AsyncStorage
   * @param keys Array of keys to remove
   */
  static async multiRemove(keys: string[]): Promise<void> {
    try {
      await AsyncStorage.multiRemove(keys);
    } catch (error) {
      console.error('Error removing multiple items:', error);
    }
  }

  /**
   * Clear all items from AsyncStorage
   */
  static async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  /**
   * Get all keys from AsyncStorage
   */
  static async getAllKeys(): Promise<string[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      return Array.from(keys);
    } catch (error) {
      console.error('Error getting all keys:', error);
      return [];
    }
  }
}

export default SafeStorage;
