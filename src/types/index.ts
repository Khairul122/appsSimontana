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
  judul: string;
  deskripsi: string;
  kategori_bencana_id: number;
  kategori_bencana?: KategoriBencana;
  id_warga: number;
  warga?: User;
  latitude?: number;
  longitude?: number;
  foto?: string;
  status: 'Menunggu' | 'Diproses' | 'Tindak Lanjut' | 'Selesai' | 'Ditolak';
  is_verified: boolean;
  verified_by?: number;
  verified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateLaporanRequest {
  judul: string;
  deskripsi: string;
  kategori_bencana_id: number;
  latitude?: number;
  longitude?: number;
  foto?: string;
}

export interface LaporanStatistics {
  total_laporan: number;
  menunggu: number;
  diproses: number;
  ditindaklanjuti: number;
  selesai: number;
  ditolak: number;
}

export interface RiwayatLaporan {
  id: number;
  laporan_id: number;
  status_sebelumnya?: string;
  status_baru: string;
  catatan?: string;
  created_by?: number;
  created_at: string;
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

export interface PrakiraanCuaca {
  wilayah_id: number;
  nama_wilayah: string;
  cuaca: Array<{
    tanggal: string;
    waktu: string;
    suhu_min: number;
    suhu_max: number;
    kelembaban_min: number;
    kelembaban_max: number;
    cuaca: string;
    icon: string;
  }>;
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
  laporan_id: number;
  laporan?: Laporan;
  deskripsi: string;
  status: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface RiwayatTindakan {
  id: number;
  monitoring_id?: number;
  tindak_lanjut_id?: number;
  deskripsi: string;
  created_at: string;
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
  data: T;
  message?: string;
  success?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}
