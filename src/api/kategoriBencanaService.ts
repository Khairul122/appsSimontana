import { apiClient } from './apiClient';
import { API_ROUTES } from '../constants';
import { KategoriBencana } from '../types';

class KategoriBencanaService {
  /**
   * Get all kategori bencana
   * NOTE: This is a public endpoint (no authentication required)
   */
  async getKategoriBencana(): Promise<KategoriBencana[]> {
    try {
      const response = await apiClient.get<{ data: KategoriBencana[] } | KategoriBencana[]>(
        API_ROUTES.KATEGORI_BENCANA.LIST,
        undefined,
        { skipAuth: true }  // Public endpoint
      );

      // Handle different response formats
      if (Array.isArray(response)) {
        return response; // Response is directly an array
      } else if (response.data && Array.isArray(response.data)) {
        return response.data; // Response has data property
      } else {
        return []; // Return empty array if no data
      }
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get kategori bencana detail
   * NOTE: This is a public endpoint (no authentication required)
   */
  async getKategoriBencanaDetail(id: number): Promise<KategoriBencana> {
    try {
      const response = await apiClient.get<{ data: KategoriBencana } | KategoriBencana>(
        API_ROUTES.KATEGORI_BENCANA.DETAIL(id),
        undefined,
        { skipAuth: true }  // Public endpoint
      );

      // Handle different response formats
      if (response && !Array.isArray(response) && typeof response === 'object' && 'id' in response) {
        return response as KategoriBencana; // Response is directly the object
      } else if (response.data && typeof response.data === 'object' && 'id' in response.data) {
        return response.data as KategoriBencana; // Response has data property
      } else {
        throw new Error('Invalid category response');
      }
    } catch (error) {
      throw error;
    }
  }
}

export const kategoriBencanaService = new KategoriBencanaService();
export default kategoriBencanaService;
