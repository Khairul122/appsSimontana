import AsyncStorage from '@react-native-async-storage/async-storage';

export class SafeStorage {
  static async setItem(key: string, value: string): Promise<void> {
    if (value === undefined || value === null) {
      throw new Error(`Cannot set undefined/null for key: ${key}`);
    }
    return await AsyncStorage.setItem(key, value);
  }

  static async multiSet(keyValuePairs: [string, string][]): Promise<void> {
    for (const [key, value] of keyValuePairs) {
      if (value === undefined || value === null) {
        throw new Error(`Cannot set undefined/null for key: ${key}`);
      }
    }
    return await AsyncStorage.multiSet(keyValuePairs);
  }

  static async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error(`Error getting item for key ${key}:`, error);
      return null;
    }
  }

  static async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing item for key ${key}:`, error);
    }
  }

  static async multiRemove(keys: string[]): Promise<void> {
    try {
      await AsyncStorage.multiRemove(keys);
    } catch (error) {
      console.error('Error removing multiple items:', error);
    }
  }

  static async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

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
