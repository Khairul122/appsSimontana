import { apiClient } from './apiClient';
import { API_ROUTES } from '../constants';
import {
  Laporan,
  CreateLaporanRequest,
  LaporanStatistics,
  RiwayatLaporan,
  PaginatedResponse,
} from '../types';

class LaporanService {
  /**
   * Get all laporan (filtered for current user if role is Warga)
   */
  async getLaporans(
    page: number = 1,
    perPage: number = 10,
    userId?: number
  ): Promise<PaginatedResponse<Laporan>> {
    try {
      const params: any = { page, per_page: perPage };

      // Add user_id filter if provided
      if (userId) {
        params.user_id = userId;
      }

      const response = await apiClient.get<PaginatedResponse<Laporan>>(
        API_ROUTES.LAPORAN.LIST,
        params
      );
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get laporan detail
   */
  async getLaporanDetail(id: number): Promise<Laporan> {
    try {
      const response = await apiClient.get<{ data: Laporan }>(
        API_ROUTES.LAPORAN.DETAIL(id)
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create new laporan
   */
  async createLaporan(data: CreateLaporanRequest): Promise<Laporan> {
    try {
      const response = await apiClient.post<{ data: Laporan }>(
        API_ROUTES.LAPORAN.CREATE,
        data
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create laporan with photo
   */
  async createLaporanWithPhoto(
    data: CreateLaporanRequest,
    photoUri: string,
    onProgress?: (progress: number) => void
  ): Promise<Laporan> {
    try {
      const formData = new FormData();
      formData.append('judul', data.judul);
      formData.append('deskripsi', data.deskripsi);
      formData.append('kategori_bencana_id', data.kategori_bencana_id.toString());

      if (data.latitude) {
        formData.append('latitude', data.latitude.toString());
      }
      if (data.longitude) {
        formData.append('longitude', data.longitude.toString());
      }

      if (photoUri) {
        const photo = {
          uri: photoUri,
          type: 'image/jpeg',
          name: 'photo.jpg',
        } as any;
        formData.append('foto', photo);
      }

      const response = await apiClient.upload<{ data: Laporan }>(
        API_ROUTES.LAPORAN.CREATE,
        formData,
        onProgress
      );

      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update laporan
   */
  async updateLaporan(id: number, data: Partial<CreateLaporanRequest>): Promise<Laporan> {
    try {
      const response = await apiClient.put<{ data: Laporan }>(
        API_ROUTES.LAPORAN.UPDATE(id),
        data
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete laporan
   */
  async deleteLaporan(id: number): Promise<void> {
    try {
      await apiClient.delete(API_ROUTES.LAPORAN.DELETE(id));
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get laporan statistics
   */
  async getStatistics(userId?: number): Promise<LaporanStatistics> {
    try {
      const params: any = {};

      // Add user_id filter if provided
      if (userId) {
        params.user_id = userId;
      }

      const response = await apiClient.get<{ data: LaporanStatistics }>(
        API_ROUTES.LAPORAN.STATISTICS,
        params
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get laporan riwayat
   */
  async getRiwayat(id: number): Promise<RiwayatLaporan[]> {
    try {
      const response = await apiClient.get<{ data: RiwayatLaporan[] }>(
        API_ROUTES.LAPORAN.RIWAYAT(id)
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export const laporanService = new LaporanService();
export default laporanService;
