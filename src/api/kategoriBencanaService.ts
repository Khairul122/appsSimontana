import { apiClient } from './apiClient';
import { unwrapApiData } from './apiClient';
import { API_ROUTES } from '../constants';
import { KategoriBencana } from '../types';

class KategoriBencanaService {
  /**
   * Get all kategori bencana
   */
  async getKategoriBencana(): Promise<KategoriBencana[]> {
    try {
      const response = await apiClient.get<
        { data: KategoriBencana[] } | KategoriBencana[]
      >(API_ROUTES.KATEGORI_BENCANA.LIST, { per_page: 50 });

      const payload = unwrapApiData<KategoriBencana[]>(response);
      return Array.isArray(payload) ? payload : [];
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get kategori bencana detail
   */
  async getKategoriBencanaDetail(id: number): Promise<KategoriBencana> {
    try {
      const response = await apiClient.get<
        { data: KategoriBencana } | KategoriBencana
      >(API_ROUTES.KATEGORI_BENCANA.DETAIL(id));

      const payload = unwrapApiData<KategoriBencana>(response);
      if (!payload || typeof payload !== 'object' || !('id' in payload)) {
        throw new Error('Invalid category response');
      }

      return payload;
    } catch (error) {
      throw error;
    }
  }
}

export const kategoriBencanaService = new KategoriBencanaService();
export default kategoriBencanaService;
