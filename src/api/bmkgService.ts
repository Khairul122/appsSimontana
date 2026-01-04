import { apiClient } from './apiClient';
import { API_ROUTES } from '../constants';
import {
  Gempa,
  PrakiraanCuaca,
  TsunamiWarning,
  BMKGCacheStatus,
} from '../types';

class BMKGService {
  /**
   * Get all BMKG data summary
   * NOTE: BMKG endpoints are public (no authentication required)
   */
  async getSummary(): Promise<any> {
    try {
      const response = await apiClient.get<{ data: any }>(
        API_ROUTES.BMKG.SUMMARY,
        undefined,
        { skipAuth: true }  // Public endpoint
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get latest earthquake
   * NOTE: BMKG endpoints are public (no authentication required)
   * Response structure: { success, message, data: { Infogempa: { gempa: {...} } } }
   */
  async getGempaTerbaru(): Promise<Gempa> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        message: string;
        data: {
          Infogempa: {
            gempa: Gempa;
          };
        };
      }>(
        API_ROUTES.BMKG.GEMPA_TERBARU,
        undefined,
        { skipAuth: true }  // Public endpoint
      );
      // Parse nested response structure
      return response.data.Infogempa.gempa;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get recent earthquakes
   * NOTE: BMKG endpoints are public (no authentication required)
   * Response structure: { success, message, data: { Infogempa: { gempa: [...] } } }
   */
  async getGempaTerkini(): Promise<Gempa[]> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        message: string;
        data: {
          Infogempa: {
            gempa: Gempa[];
          };
        };
      }>(
        API_ROUTES.BMKG.GEMPA_TERKINI,
        undefined,
        { skipAuth: true }  // Public endpoint
      );
      // Parse nested response structure
      return response.data.Infogempa.gempa;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get felt earthquakes
   * NOTE: BMKG endpoints are public (no authentication required)
   * Response structure: { success, message, data: { Infogempa: { gempa: [...] } } }
   */
  async getGempaDirasakan(): Promise<Gempa[]> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        message: string;
        data: {
          Infogempa: {
            gempa: Gempa[];
          };
        };
      }>(
        API_ROUTES.BMKG.GEMPA_DIRASAKAN,
        undefined,
        { skipAuth: true }  // Public endpoint
      );
      // Parse nested response structure
      return response.data.Infogempa.gempa;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get weather forecast for specific region
   * NOTE: BMKG endpoints are public (no authentication required)
   */
  async getPrakiraanCuaca(wilayahId: number): Promise<PrakiraanCuaca> {
    try {
      const response = await apiClient.get<{ data: PrakiraanCuaca }>(
        API_ROUTES.BMKG.PRAKIRAAN_CUACA,
        { wilayah_id: wilayahId },
        { skipAuth: true }  // Public endpoint
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get tsunami warning
   * NOTE: BMKG endpoints are public (no authentication required)
   */
  async getPeringatanTsunami(): Promise<TsunamiWarning> {
    try {
      const response = await apiClient.get<{ data: TsunamiWarning }>(
        API_ROUTES.BMKG.PERINGATAN_TSUNAMI,
        undefined,
        { skipAuth: true }  // Public endpoint
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Clear BMKG cache
   * NOTE: BMKG endpoints are public (no authentication required)
   */
  async clearCache(): Promise<void> {
    try {
      await apiClient.post(
        API_ROUTES.BMKG.CACHE_CLEAR,
        undefined,
        { skipAuth: true }  // Public endpoint
      );
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get cache status
   * NOTE: BMKG endpoints are public (no authentication required)
   */
  async getCacheStatus(): Promise<BMKGCacheStatus> {
    try {
      const response = await apiClient.get<{ data: BMKGCacheStatus }>(
        API_ROUTES.BMKG.CACHE_STATUS,
        undefined,
        { skipAuth: true }  // Public endpoint
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export const bmkgService = new BMKGService();
export default bmkgService;
