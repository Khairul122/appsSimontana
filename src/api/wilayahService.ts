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
  async getProvinsi(): Promise<Provinsi[]> {
    try {
      const response = await apiClient.get<{ data: Provinsi[] }>(
        API_ROUTES.WILAYAH.PROVINSI,
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<Provinsi[]>(response);
    } catch (error) {
      throw error;
    }
  }

  async getProvinsiDetail(id: number): Promise<Provinsi> {
    try {
      const response = await apiClient.get<{ data: Provinsi }>(
        API_ROUTES.WILAYAH.PROVINSI_DETAIL(id),
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<Provinsi>(response);
    } catch (error) {
      throw error;
    }
  }

  async getKabupaten(provinsiId: number): Promise<Kabupaten[]> {
    try {
      const response = await apiClient.get<{ data: Kabupaten[] }>(
        API_ROUTES.WILAYAH.KABUPATEN(provinsiId),
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<Kabupaten[]>(response);
    } catch (error) {
      throw error;
    }
  }

  async getAllKabupaten(): Promise<Kabupaten[]> {
    try {
      const response = await apiClient.get<{ data: Kabupaten[] }>(
        API_ROUTES.WILAYAH.KABUPATEN_LIST,
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<Kabupaten[]>(response);
    } catch (error) {
      throw error;
    }
  }

  async getKecamatan(kabupatenId: number): Promise<Kecamatan[]> {
    try {
      const response = await apiClient.get<{ data: Kecamatan[] }>(
        API_ROUTES.WILAYAH.KECAMATAN(kabupatenId),
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<Kecamatan[]>(response);
    } catch (error) {
      throw error;
    }
  }

  async getAllKecamatan(): Promise<Kecamatan[]> {
    try {
      const response = await apiClient.get<{ data: Kecamatan[] }>(
        API_ROUTES.WILAYAH.KECAMATAN_LIST,
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<Kecamatan[]>(response);
    } catch (error) {
      throw error;
    }
  }

  async getDesa(kecamatanId: number): Promise<Desa[]> {
    try {
      const response = await apiClient.get<{ data: Desa[] }>(
        API_ROUTES.WILAYAH.DESA(kecamatanId),
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<Desa[]>(response);
    } catch (error) {
      throw error;
    }
  }

  async getAllDesa(): Promise<Desa[]> {
    try {
      const response = await apiClient.get<{ data: Desa[] }>(
        API_ROUTES.WILAYAH.DESA_LIST,
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<Desa[]>(response);
    } catch (error) {
      throw error;
    }
  }

  async getDesaDetail(desaId: number): Promise<WilayahDetail> {
    try {
      const response = await apiClient.get<{ data: WilayahDetail }>(
        API_ROUTES.WILAYAH.DETAIL_DESA(desaId),
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<WilayahDetail>(response);
    } catch (error) {
      throw error;
    }
  }

  async getHierarchy(desaId: number): Promise<WilayahHierarchy> {
    try {
      const response = await apiClient.get<{ data: WilayahHierarchy }>(
        API_ROUTES.WILAYAH.HIERARCHY(desaId),
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<WilayahHierarchy>(response);
    } catch (error) {
      throw error;
    }
  }

  async searchWilayah(query: string): Promise<any> {
    try {
      const response = await apiClient.get<{ data: any }>(
        API_ROUTES.WILAYAH.SEARCH,
        { q: query },
        { skipAuth: true },
      );
      return unwrapApiData<any>(response);
    } catch (error) {
      throw error;
    }
  }
}

export const wilayahService = new WilayahService();
export default wilayahService;
