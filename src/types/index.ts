// ==================== AUTH TYPES ====================
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  nama: string;
  username: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: 'Warga';
  no_telepon?: string;
  alamat?: string;
  id_desa?: number;
}

export interface RegisterResponse {
  id: number;
  nama: string;
  username: string;
  email: string;
  role: string;
  no_telepon?: string;
  alamat?: string;
  id_desa?: number;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface RefreshTokenResponse {
  token: string;
  token_type: string;
  expires_in: number;
}

export interface User {
  id: number;
  nama: string;
  username: string;
  email: string;
  role: string;
  no_telepon?: string;
  alamat?: string;
  id_desa?: number;
  created_at: string;
  updated_at: string;
}

// ==================== LAPORAN TYPES ====================
export interface Laporan {
  id: number;
  judul_laporan: string;
  deskripsi: string;
  id_kategori_bencana: number;
  kategori_bencana?: KategoriBencana;
  id_pelapor: number;
  pelapor?: User;
  id_desa?: number;
  desa?: Desa;
  tingkat_keparahan?: string;
  alamat?: string;
  alamat_lengkap?: string;
  administrative_area?: string;
  is_prioritas?: boolean;
  view_count?: number;
  jumlah_korban?: number;
  jumlah_rumah_rusak?: number;
  latitude?: number;
  longitude?: number;
  foto?: string;
  foto_bukti_1?: string;
  foto_bukti_2?: string;
  foto_bukti_3?: string;
  video_bukti?: string;
  foto_bukti_1_url?: string;
  foto_bukti_2_url?: string;
  foto_bukti_3_url?: string;
  video_bukti_url?: string;
  status:
    | 'Draft'
    | 'Menunggu Verifikasi'
    | 'Menunggu'
    | 'Diproses'
    | 'Tindak Lanjut'
    | 'Selesai'
    | 'Ditolak';
  is_verified: boolean;
  id_verifikator?: number;
  id_penanggung_jawab?: number;
  waktu_verifikasi?: string;
  waktu_selesai?: string;
  catatan_verifikasi?: string;
  waktu_laporan?: string;
  verified_by?: number;
  verified_at?: string;
  monitoring?: Monitoring[];
  tindak_lanjut?: TindakLanjut[];
  created_at: string;
  updated_at: string;
}

export interface CreateLaporanRequest {
  judul_laporan: string;
  deskripsi: string;
  id_kategori_bencana: number;
  id_desa: number;
  tingkat_keparahan?: string;
  alamat?: string;
  alamat_lengkap?: string;
  is_prioritas?: boolean;
  jumlah_korban?: number;
  jumlah_rumah_rusak?: number;
  latitude?: number;
  longitude?: number;
  status?: 'Draft' | 'Menunggu Verifikasi';
}

export interface MediaFileInput {
  uri: string;
  type: string;
  fileName: string;
  sizeBytes?: number;
}

export interface LaporanAttachmentPayload {
  foto_bukti_1?: MediaFileInput;
  foto_bukti_2?: MediaFileInput;
  foto_bukti_3?: MediaFileInput;
  video_bukti?: MediaFileInput;
}

export interface RiwayatLaporan {
  id: number;
  laporan_id: number;
  status_sebelumnya?: string;
  status_baru: string;
  catatan?: string;
  created_by?: number;
  created_at: string;
  tindaklanjut_id?: number;
  id_petugas?: number;
  keterangan?: string;
  waktu_tindakan?: string;
}

// ==================== KATEGORI BENCANA TYPES ====================
export interface KategoriBencana {
  id: number;
  nama: string;
  deskripsi?: string;
  icon?: string;
  created_at: string;
  updated_at: string;
}

// ==================== BMKG TYPES ====================
export interface Gempa {
  Tanggal: string;
  Jam: string;
  DateTime: string;
  Coordinates: string;
  Lintang: string;
  Bujur: string;
  Magnitude: string;
  Kedalaman: string;
  Wilayah: string;
  Potensi?: string;
  Dirasakan?: string;
  Shakemap?: string;
}

export interface TsunamiWarning {
  info: string[];

  categories: Array<{
    code: string;
    name: string;
    warnings: Array<{
      issue_time: string;
      expiry_time: string;
      description: string;
      areas: string[];
      severity: string;
      status: string;
    }>;
  }>;
}

export interface CuacaEntry {
  datetime: string;
  local_datetime: string;
  t: number;
  hu: number;
  tp?: number;
  weather_desc: string;
  weather_desc_en: string;
  ws: number;
  wd: string;
  tcc: number;
  vs_text: string;
  image?: string;
}

export interface CuacaResponse {
  lokasi: {
    adm1?: string;
    adm2?: string;
    adm3?: string;
    adm4?: string;
    provinsi: string;
    kotkab: string;
    kecamatan: string;
    desa: string;
    lat: number;
    lon: number;
    timezone: string;
    type?: string;
  };
  cuaca: CuacaEntry[][];
}

export interface PeringatanDiniAlert {
  title: string;
  link: string;
  description: string;
  author: string;
  pubDate: string;
  lastBuildDate: string;
}

export interface PeringatanDiniResponse {
  alerts: PeringatanDiniAlert[];
  updated_at: string;
  request_id?: string;
}

export interface BMKGCacheStatus {
  is_cached: boolean;
  duration: number;
  cached_endpoints: string[];
}

// ==================== MONITORING TYPES ====================
export interface Monitoring {
  id: number;
  laporan_id: number;
  laporan?: Laporan;
  status: string;
  catatan?: string;
  created_at: string;
  updated_at: string;
}

export interface TindakLanjut {
  id: number;
  id_tindaklanjut?: number;
  laporan_id: number;
  laporan?: Laporan;
  deskripsi: string;
  status: string;
  created_by: number;
  id_petugas?: number;
  tanggal_tanggapan?: string;
  petugas?: User;
  riwayat_tindakans?: RiwayatTindakan[];
  created_at: string;
  updated_at: string;
}

export interface RiwayatTindakan {
  id: number;
  monitoring_id?: number;
  tindak_lanjut_id?: number;
  tindaklanjut_id?: number;
  deskripsi: string;
  id_petugas?: number;
  keterangan?: string;
  waktu_tindakan?: string;
  petugas?: User;
  tindak_lanjut?: {
    id_tindaklanjut?: number;
    laporan_id?: number;
    id_petugas?: number;
    tanggal_tanggapan?: string;
    status?: string;
    created_at?: string;
    updated_at?: string;
    laporan?: {
      id?: number;
      id_pelapor?: number;
      judul_laporan?: string;
      status?: string;
    };
  };
  created_at: string;
}

export interface WargaLaporanDetailLengkap {
  detail_laporan: Laporan;
  tindak_lanjut: Array<{
    id_tindaklanjut: number;
    laporan_id: number;
    id_petugas: number;
    tanggal_tanggapan: string;
    status: string;
  }>;
  riwayat_tindakan: Array<{
    id: number;
    tindaklanjut_id: number;
    id_petugas: number;
    keterangan: string;
    waktu_tindakan: string;
  }>;
}

// ==================== WILAYAH TYPES ====================
export interface Provinsi {
  id: number;
  nama: string;
}

export interface Kabupaten {
  id: number;
  provinsi_id: number;
  nama: string;
}

export interface Kecamatan {
  id: number;
  kabupaten_id: number;
  nama: string;
}

export interface Desa {
  id: number;
  kecamatan_id: number;
  nama: string;
  kode_wilayah?: string;
  kode_adm4?: string;
}

export interface WilayahDetail {
  desa: Desa;
  kecamatan: Kecamatan;
  kabupaten: Kabupaten;
  provinsi: Provinsi;
}

export interface WilayahHierarchy {
  provinsi: Provinsi;
  kabupaten: Kabupaten;
  kecamatan: Kecamatan;
  desa: Desa;
}

// ==================== API RESPONSE TYPES ====================
export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  code?: string;
  data: T;
  meta?: {
    pagination?: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
      from: number;
      to: number;
    };
  };
  errors?: Record<string, string[]>;
  details?: Record<string, string[]>;
  request_id?: string;
}

export interface PaginatedResponse<T> {
  success?: boolean;
  message?: string;
  data: T[];
  meta: {
    pagination: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
      from: number;
      to: number;
    };
  };
  request_id?: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
  code?: string;
}
