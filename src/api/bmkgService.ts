import { apiClient } from './apiClient';
import { unwrapApiData } from './apiClient';
import { API_ROUTES } from '../constants';
import {
  Gempa,
  BMKGCacheStatus,
  CuacaResponse,
  PeringatanDiniResponse,
} from '../types';

const normalizeAdm4Code = (value: unknown): string | undefined => {
  if (typeof value !== 'string') {
    return undefined;
  }

  const compact = value.replace(/[^0-9]/g, '');
  if (compact.length !== 10) {
    return undefined;
  }

  return `${compact.slice(0, 2)}.${compact.slice(2, 4)}.${compact.slice(
    4,
    6,
  )}.${compact.slice(6)}`;
};

class BMKGService {
  private isGempaShape(item: any): boolean {
    return !!(
      item &&
      (item.Tanggal ||
        item.tanggal ||
        item.Magnitude ||
        item.magnitude ||
        item.Wilayah ||
        item.wilayah)
    );
  }

  private extractGempaTerbaru(payload: any): any {
    if (!payload) return null;
    if (this.isGempaShape(payload)) return payload;
    if (this.isGempaShape(payload?.gempa)) return payload.gempa;
    if (this.isGempaShape(payload?.Infogempa?.gempa))
      return payload.Infogempa.gempa;
    if (this.isGempaShape(payload?.data?.gempa)) return payload.data.gempa;
    if (this.isGempaShape(payload?.data?.Infogempa?.gempa))
      return payload.data.Infogempa.gempa;
    return null;
  }

  private extractGempaList(payload: any): any[] {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.gempa)) return payload.gempa;
    if (Array.isArray(payload?.Infogempa?.gempa))
      return payload.Infogempa.gempa;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.data?.gempa)) return payload.data.gempa;
    if (Array.isArray(payload?.data?.Infogempa?.gempa))
      return payload.data.Infogempa.gempa;
    return [];
  }

  private normalizeGempa(item: any): Gempa {
    return {
      Tanggal: item?.Tanggal || item?.tanggal || '-',
      Jam: item?.Jam || item?.jam || '-',
      DateTime: item?.DateTime || item?.datetime || '',
      Coordinates: item?.Coordinates || item?.coordinates || '',
      Lintang: item?.Lintang || item?.lintang || '',
      Bujur: item?.Bujur || item?.bujur || '',
      Magnitude: item?.Magnitude || item?.magnitude || '0',
      Kedalaman: item?.Kedalaman || item?.kedalaman || '-',
      Wilayah: item?.Wilayah || item?.wilayah || 'Wilayah tidak diketahui',
      Potensi: item?.Potensi || item?.potensi,
      Dirasakan: item?.Dirasakan || item?.dirasakan,
      Shakemap: item?.Shakemap || item?.shakemap,
    };
  }

  /**
   * Get all BMKG data summary
   * NOTE: BMKG endpoints are public (no authentication required)
   */
  async getSummary(): Promise<any> {
    try {
      const response = await apiClient.get<{ data: any }>(
        API_ROUTES.BMKG.SUMMARY,
      );
      const payload = unwrapApiData<any>(response) || {};
      return {
        ...payload,
        gempa_terbaru: payload.gempa_terbaru
          ? this.normalizeGempa(payload.gempa_terbaru)
          : undefined,
        daftar_gempa: Array.isArray(payload.daftar_gempa)
          ? payload.daftar_gempa.map((item: any) => this.normalizeGempa(item))
          : [],
        gempa_dirasakan: Array.isArray(payload.gempa_dirasakan)
          ? payload.gempa_dirasakan.map((item: any) =>
              this.normalizeGempa(item),
            )
          : [],
      };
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
        data: Gempa;
      }>(API_ROUTES.BMKG.GEMPA_TERBARU, undefined, { skipAuth: true });
      const payload = unwrapApiData<any>(response);
      const gempa = this.extractGempaTerbaru(payload);
      return this.normalizeGempa(gempa);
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
        data: Gempa[];
      }>(API_ROUTES.BMKG.GEMPA_TERKINI, undefined, { skipAuth: true });
      const payload = unwrapApiData<any>(response);
      return this.extractGempaList(payload).map(item =>
        this.normalizeGempa(item),
      );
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
        data: Gempa[];
      }>(API_ROUTES.BMKG.GEMPA_DIRASAKAN, undefined, { skipAuth: true });
      const payload = unwrapApiData<any>(response);
      return this.extractGempaList(payload).map(item =>
        this.normalizeGempa(item),
      );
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
      await apiClient.post(API_ROUTES.BMKG.CACHE_CLEAR);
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
        { skipAuth: true }, // Public endpoint
      );
      return unwrapApiData<BMKGCacheStatus>(response);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get prakiraan cuaca
   */
  async getPrakiraanCuaca(wilayahId: string): Promise<CuacaResponse> {
    try {
      const response = await apiClient.get<{ data: CuacaResponse }>(
        API_ROUTES.BMKG.PRAKIRAAN_CUACA,
        { wilayah_id: wilayahId },
        { skipAuth: true },
      );
      const payload = unwrapApiData<any>(response) || {};

      const rootLokasi = payload?.lokasi || {};
      const dataItems = Array.isArray(payload?.data) ? payload.data : [];
      const firstData = dataItems[0] || {};
      const dataLokasi = firstData?.lokasi || {};

      const lokasi = {
        ...rootLokasi,
        ...dataLokasi,
      };

      const adm4 =
        lokasi?.adm4 ||
        normalizeAdm4Code(wilayahId) ||
        normalizeAdm4Code(lokasi?.wilayah_id);

      return {
        lokasi: {
          adm1: lokasi?.adm1,
          adm2: lokasi?.adm2,
          adm3: lokasi?.adm3,
          adm4,
          provinsi: lokasi?.provinsi || '-',
          kotkab: lokasi?.kotkab || '-',
          kecamatan: lokasi?.kecamatan || '-',
          desa: lokasi?.desa || '-',
          lon: Number(lokasi?.lon) || 0,
          lat: Number(lokasi?.lat) || 0,
          timezone: lokasi?.timezone || '-',
          type: lokasi?.type,
        },
        cuaca: Array.isArray(firstData?.cuaca)
          ? firstData.cuaca
          : Array.isArray(payload?.cuaca)
          ? payload.cuaca
          : [],
      };
    } catch (error) {
      throw error;
    }
  }

  // Backward-compatible alias used by tests/older callers
  async getPrakiraan(wilayahId: string): Promise<CuacaResponse> {
    return this.getPrakiraanCuaca(wilayahId);
  }

  /**
   * Get peringatan dini cuaca
   */
  async getPeringatanDini(): Promise<PeringatanDiniResponse> {
    try {
      const response = await apiClient.get<{ data: PeringatanDiniResponse }>(
        API_ROUTES.BMKG.PERINGATAN_DINI_CUACA,
        undefined,
        { skipAuth: true },
      );
      return unwrapApiData<PeringatanDiniResponse>(response);
    } catch (error) {
      throw error;
    }
  }
}

export const bmkgService = new BMKGService();
export default bmkgService;
