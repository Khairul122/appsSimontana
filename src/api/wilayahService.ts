import { apiClient } from './apiClient';
import { unwrapApiData } from './apiClient';
import { API_ROUTES } from '../constants';
import {
  Provinsi,
  Kabupaten,
  Kecamatan,
  Desa,
  WilayahDetail,
  WilayahHierarchy,
} from '../types';

class WilayahService {
  /**
   * Get all provinces
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getProvinsi(): Promise<Provinsi[]> {
    try {
      const response = await apiClient.get<{ data: Provinsi[] }>(
        API_ROUTES.WILAYAH.PROVINSI,
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<Provinsi[]>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get province detail
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getProvinsiDetail(id: number): Promise<Provinsi> {
    try {
      const response = await apiClient.get<{ data: Provinsi }>(
        API_ROUTES.WILAYAH.PROVINSI_DETAIL(id),
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<Provinsi>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get kabupaten by province
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getKabupaten(provinsiId: number): Promise<Kabupaten[]> {
    try {
      const response = await apiClient.get<{ data: Kabupaten[] }>(
        API_ROUTES.WILAYAH.KABUPATEN(provinsiId),
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<Kabupaten[]>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all kabupaten
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getAllKabupaten(): Promise<Kabupaten[]> {
    try {
      const response = await apiClient.get<{ data: Kabupaten[] }>(
        API_ROUTES.WILAYAH.KABUPATEN_LIST,
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<Kabupaten[]>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get kecamatan by kabupaten
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getKecamatan(kabupatenId: number): Promise<Kecamatan[]> {
    try {
      const response = await apiClient.get<{ data: Kecamatan[] }>(
        API_ROUTES.WILAYAH.KECAMATAN(kabupatenId),
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<Kecamatan[]>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all kecamatan
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getAllKecamatan(): Promise<Kecamatan[]> {
    try {
      const response = await apiClient.get<{ data: Kecamatan[] }>(
        API_ROUTES.WILAYAH.KECAMATAN_LIST,
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<Kecamatan[]>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get desa by kecamatan
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getDesa(kecamatanId: number): Promise<Desa[]> {
    try {
      const response = await apiClient.get<{ data: Desa[] }>(
        API_ROUTES.WILAYAH.DESA(kecamatanId),
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<Desa[]>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all desa
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getAllDesa(): Promise<Desa[]> {
    try {
      const response = await apiClient.get<{ data: Desa[] }>(
        API_ROUTES.WILAYAH.DESA_LIST,
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<Desa[]>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get desa detail
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getDesaDetail(desaId: number): Promise<WilayahDetail> {
    try {
      const response = await apiClient.get<{ data: WilayahDetail }>(
        API_ROUTES.WILAYAH.DETAIL_DESA(desaId),
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<WilayahDetail>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get wilayah hierarchy
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async getHierarchy(desaId: number): Promise<WilayahHierarchy> {
    try {
      const response = await apiClient.get<{ data: WilayahHierarchy }>(
        API_ROUTES.WILAYAH.HIERARCHY(desaId),
        undefined,
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<WilayahHierarchy>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Search wilayah
   * NOTE: Wilayah endpoints are public (no authentication required)
   */
  async searchWilayah(query: string): Promise<any> {
    try {
      const response = await apiClient.get<{ data: any }>(
        API_ROUTES.WILAYAH.SEARCH,
        { q: query },
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<any>(response);
    } catch (error) {
      throw error;
    }
  }
}

export const wilayahService = new WilayahService();
export default wilayahService;
