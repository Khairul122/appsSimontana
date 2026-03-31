import { apiClient } from './apiClient';
import { unwrapApiData } from './apiClient';
import { API_ROUTES } from '../constants';
import {
  Laporan,
  CreateLaporanRequest,
  LaporanAttachmentPayload,
  RiwayatLaporan,
  PaginatedResponse,
  WargaLaporanDetailLengkap,
} from '../types';

class LaporanService {
  private normalizeLaporan(item: any): Laporan {
    const kategoriRaw = item?.kategori_bencana || item?.kategori;
    const kategori = kategoriRaw
      ? {
          id: kategoriRaw.id,
          nama: kategoriRaw.nama || kategoriRaw.nama_kategori || '-',
          deskripsi: kategoriRaw.deskripsi,
          icon: kategoriRaw.icon,
          created_at: kategoriRaw.created_at || '',
          updated_at: kategoriRaw.updated_at || '',
        }
      : undefined;

    const pelapor = item?.pelapor || item?.warga;
    const waktuLaporan = item?.waktu_laporan || item?.waktuLaporan;
    const createdAt =
      item?.created_at || item?.createdAt || waktuLaporan || item?.updated_at;
    const updatedAt = item?.updated_at || item?.updatedAt || createdAt || '';

    return {
      ...item,
      judul_laporan: item?.judul_laporan || item?.judul || '-',
      kategori_bencana: kategori,
      pelapor,
      waktu_laporan: waktuLaporan || undefined,
      administrative_area: item?.administrative_area,
      alamat: item?.alamat,
      foto_bukti_1_url: item?.foto_bukti_1_url,
      foto_bukti_2_url: item?.foto_bukti_2_url,
      foto_bukti_3_url: item?.foto_bukti_3_url,
      video_bukti_url: item?.video_bukti_url,
      is_verified:
        item?.is_verified ??
        Boolean(
          item?.id_verifikator || item?.waktu_verifikasi || item?.verified_at,
        ),
      created_at: createdAt,
      updated_at: updatedAt,
    } as Laporan;
  }

  private normalizeRiwayat(item: any): RiwayatLaporan {
    return {
      id: item?.id,
      laporan_id: item?.laporan_id,
      status_sebelumnya: item?.status_sebelumnya,
      status_baru: item?.status_baru || item?.status || 'Pembaruan',
      catatan: item?.catatan || item?.keterangan,
      created_by: item?.created_by || item?.id_petugas,
      created_at: item?.created_at || item?.waktu_tindakan || '',
      tindaklanjut_id: item?.tindaklanjut_id,
      id_petugas: item?.id_petugas,
      keterangan: item?.keterangan,
      waktu_tindakan: item?.waktu_tindakan,
    };
  }

  private toNumber(value: any): number {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string') {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  }

  /**
   * Get all laporan or laporan by pelapor
   */
  async getLaporans(
    page: number = 1,
    perPage: number = 10,
    userId?: number,
    status?: string,
  ): Promise<PaginatedResponse<Laporan>> {
    try {
      const params: any = { page, limit: perPage };

      if (status) {
        params.status = status;
      }

      const endpoint = userId
        ? API_ROUTES.LAPORAN.BY_PELAPOR(userId)
        : API_ROUTES.LAPORAN.LIST;

      const response = await apiClient.get<PaginatedResponse<Laporan>>(
        endpoint,
        params,
      );

      const payload = response as any;
      const rawData = unwrapApiData<any[]>(payload) || [];
      const data = Array.isArray(rawData)
        ? rawData.map(item => this.normalizeLaporan(item))
        : [];

      const meta = payload?.meta || {
        pagination: {
          current_page: page,
          last_page: page,
          per_page: perPage,
          total: data.length,
          from: data.length ? 1 : 0,
          to: data.length,
        },
      };

      return {
        success: payload?.success,
        message: payload?.message,
        request_id: payload?.request_id,
        data,
        meta,
      };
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
        API_ROUTES.LAPORAN.DETAIL(id),
      );
      return this.normalizeLaporan(unwrapApiData<Laporan>(response));
    } catch (error) {
      throw error;
    }
  }

  async getWargaLaporanDetailLengkap(
    id: number,
  ): Promise<WargaLaporanDetailLengkap> {
    const response = await apiClient.get<{ data: WargaLaporanDetailLengkap }>(
      API_ROUTES.LAPORAN.WARGA_DETAIL_LENGKAP(id),
    );

    const payload = unwrapApiData<any>(response) || {};
    const detailRaw = payload?.detail_laporan || payload?.detailLaporan || {};
    const tindakLanjutRaw = Array.isArray(payload?.tindak_lanjut)
      ? payload.tindak_lanjut
      : [];
    const riwayatRaw = Array.isArray(payload?.riwayat_tindakan)
      ? payload.riwayat_tindakan
      : [];

    return {
      detail_laporan: this.normalizeLaporan(detailRaw),
      tindak_lanjut: tindakLanjutRaw,
      riwayat_tindakan: riwayatRaw,
    };
  }

  /**
   * Create new laporan
   */
  async createLaporan(data: CreateLaporanRequest): Promise<Laporan> {
    try {
      const response = await apiClient.post<{ data: Laporan }>(
        API_ROUTES.LAPORAN.CREATE,
        data,
      );
      return this.normalizeLaporan(unwrapApiData<Laporan>(response));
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
    onProgress?: (progress: number) => void,
  ): Promise<Laporan> {
    try {
      const formData = new FormData();
      formData.append('judul_laporan', data.judul_laporan);
      formData.append('deskripsi', data.deskripsi);
      formData.append(
        'id_kategori_bencana',
        data.id_kategori_bencana.toString(),
      );
      formData.append('id_desa', data.id_desa.toString());

      if (data.tingkat_keparahan)
        formData.append('tingkat_keparahan', data.tingkat_keparahan);
      if (data.alamat) {
        formData.append('alamat', data.alamat);
      }
      if (data.alamat_lengkap)
        formData.append('alamat_lengkap', data.alamat_lengkap);
      if (typeof data.is_prioritas === 'boolean') {
        formData.append('is_prioritas', data.is_prioritas ? 'true' : 'false');
      }
      if (typeof data.jumlah_korban === 'number') {
        formData.append('jumlah_korban', data.jumlah_korban.toString());
      }
      if (typeof data.jumlah_rumah_rusak === 'number') {
        formData.append(
          'jumlah_rumah_rusak',
          data.jumlah_rumah_rusak.toString(),
        );
      }

      if (typeof data.latitude === 'number') {
        formData.append('latitude', data.latitude.toString());
      }
      if (typeof data.longitude === 'number') {
        formData.append('longitude', data.longitude.toString());
      }
      if (data.status) {
        formData.append('status', data.status);
      }

      if (photoUri) {
        formData.append('foto_bukti_1', {
          uri: photoUri,
          type: 'image/jpeg',
          name: 'foto-bukti-1.jpg',
        } as any);
      }

      const response = await apiClient.upload<{ data: Laporan }>(
        API_ROUTES.LAPORAN.CREATE,
        formData,
        onProgress,
      );

      return this.normalizeLaporan(unwrapApiData<Laporan>(response));
    } catch (error) {
      throw error;
    }
  }

  async createLaporanWithAttachments(
    data: CreateLaporanRequest,
    attachments: LaporanAttachmentPayload,
    onProgress?: (progress: number) => void,
  ): Promise<Laporan> {
    try {
      const formData = new FormData();
      formData.append('judul_laporan', data.judul_laporan);
      formData.append('deskripsi', data.deskripsi);
      formData.append(
        'id_kategori_bencana',
        data.id_kategori_bencana.toString(),
      );
      formData.append('id_desa', data.id_desa.toString());

      if (data.tingkat_keparahan)
        formData.append('tingkat_keparahan', data.tingkat_keparahan);
      if (data.alamat) {
        formData.append('alamat', data.alamat);
      }
      if (data.alamat_lengkap)
        formData.append('alamat_lengkap', data.alamat_lengkap);
      if (typeof data.is_prioritas === 'boolean') {
        formData.append('is_prioritas', data.is_prioritas ? 'true' : 'false');
      }
      if (typeof data.jumlah_korban === 'number') {
        formData.append('jumlah_korban', data.jumlah_korban.toString());
      }
      if (typeof data.jumlah_rumah_rusak === 'number') {
        formData.append(
          'jumlah_rumah_rusak',
          data.jumlah_rumah_rusak.toString(),
        );
      }
      if (typeof data.latitude === 'number') {
        formData.append('latitude', data.latitude.toString());
      }
      if (typeof data.longitude === 'number') {
        formData.append('longitude', data.longitude.toString());
      }
      if (data.status) {
        formData.append('status', data.status);
      }

      if (attachments.foto_bukti_1) {
        formData.append('foto_bukti_1', {
          uri: attachments.foto_bukti_1.uri,
          type: attachments.foto_bukti_1.type,
          name: attachments.foto_bukti_1.fileName,
        } as any);
      }
      if (attachments.foto_bukti_2) {
        formData.append('foto_bukti_2', {
          uri: attachments.foto_bukti_2.uri,
          type: attachments.foto_bukti_2.type,
          name: attachments.foto_bukti_2.fileName,
        } as any);
      }
      if (attachments.foto_bukti_3) {
        formData.append('foto_bukti_3', {
          uri: attachments.foto_bukti_3.uri,
          type: attachments.foto_bukti_3.type,
          name: attachments.foto_bukti_3.fileName,
        } as any);
      }
      if (attachments.video_bukti) {
        formData.append('video_bukti', {
          uri: attachments.video_bukti.uri,
          type: attachments.video_bukti.type,
          name: attachments.video_bukti.fileName,
        } as any);
      }

      const response = await apiClient.upload<{ data: Laporan }>(
        API_ROUTES.LAPORAN.CREATE,
        formData,
        onProgress,
      );

      return this.normalizeLaporan(unwrapApiData<Laporan>(response));
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update laporan
   */
  async updateLaporan(
    id: number,
    data: Partial<CreateLaporanRequest> & { status?: string },
  ): Promise<Laporan> {
    try {
      const response = await apiClient.put<{ data: Laporan }>(
        API_ROUTES.LAPORAN.UPDATE(id),
        data,
      );
      return this.normalizeLaporan(unwrapApiData<Laporan>(response));
    } catch (error) {
      throw error;
    }
  }

  async updateLaporanStatus(
    id: number,
    status: 'Draft' | 'Menunggu Verifikasi',
  ): Promise<Laporan> {
    try {
      const response = await apiClient.put<{ data: Laporan }>(
        API_ROUTES.LAPORAN.UPDATE(id),
        { status },
      );
      return this.normalizeLaporan(unwrapApiData<Laporan>(response));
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
   * Get laporan riwayat
   */
  async getRiwayat(id: number): Promise<RiwayatLaporan[]> {
    try {
      const response = await apiClient.get<{ data: RiwayatLaporan[] }>(
        API_ROUTES.LAPORAN.RIWAYAT(id),
      );
      const raw = unwrapApiData<any[]>(response) || [];
      return Array.isArray(raw)
        ? raw.map(item => this.normalizeRiwayat(item))
        : [];
    } catch (error) {
      throw error;
    }
  }
}

export const laporanService = new LaporanService();
export default laporanService;
