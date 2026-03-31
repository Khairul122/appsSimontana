export const APP_CONFIG = {
  NAME: 'SIMONTA BENCANA',
  VERSION: '2.0.0',
  DEFAULT_LANGUAGE: 'id',
} as const;

export const API_ROUTES = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    ROLES: '/auth/roles',
    CHECK_TOKEN: '/check-token',
  },

  // Laporan
  LAPORAN: {
    LIST: '/laporans',
    BY_PELAPOR: (pelaporId: number) => `/laporans/pelapor/${pelaporId}`,
    DETAIL: (id: number) => `/laporans/${id}`,
    WARGA_DETAIL_LENGKAP: (id: number) =>
      `/warga/laporans/${id}/detail-lengkap`,
    CREATE: '/laporans',
    UPDATE: (id: number) => `/laporans/${id}`,
    DELETE: (id: number) => `/laporans/${id}`,
    STATISTICS: '/laporans/statistics',
    RIWAYAT: (id: number) => `/laporans/${id}/riwayat`,
  },

  // Kategori Bencana
  KATEGORI_BENCANA: {
    LIST: '/kategori-bencana',
    DETAIL: (id: number) => `/kategori-bencana/${id}`,
  },

  // BMKG
  BMKG: {
    PREFIX: '/bmkg',
    SUMMARY: '/bmkg',
    GEMPA_TERBARU: '/bmkg/gempa/terbaru',
    GEMPA_TERKINI: '/bmkg/gempa/terkini',
    GEMPA_DIRASAKAN: '/bmkg/gempa/dirasakan',
    PRAKIRAAN_CUACA: '/bmkg/prakiraan-cuaca',
    PERINGATAN_DINI_CUACA: '/bmkg/peringatan-dini-cuaca',
    CACHE_CLEAR: '/bmkg/cache/clear',
    CACHE_STATUS: '/bmkg/cache/status',
  },

  // Monitoring
  MONITORING: {
    LIST: '/monitoring',
    DETAIL: (id: number) => `/monitoring/${id}`,
    CREATE: '/monitoring',
    UPDATE: (id: number) => `/monitoring/${id}`,
    DELETE: (id: number) => `/monitoring/${id}`,
  },

  // Riwayat Tindakan
  RIWAYAT_TINDAKAN: {
    LIST: '/riwayat-tindakan',
    DETAIL: (id: number) => `/riwayat-tindakan/${id}`,
    CREATE: '/riwayat-tindakan',
  },

  // Tindak Lanjut
  TINDAK_LANJUT: {
    LIST: '/tindak-lanjut',
    DETAIL: (id: number) => `/tindak-lanjut/${id}`,
    CREATE: '/tindak-lanjut',
    UPDATE: (id: number) => `/tindak-lanjut/${id}`,
    DELETE: (id: number) => `/tindak-lanjut/${id}`,
  },

  // Users
  USERS: {
    LIST: '/users',
    STATISTICS: '/users/statistics',
    PROFILE: '/users/profile',
    DETAIL: (id: number) => `/users/${id}`,
    UPDATE: (id: number) => `/users/${id}`,
    DELETE: (id: number) => `/users/${id}`,
  },

  // Wilayah
  WILAYAH: {
    LIST: '/wilayah',
    DETAIL: (id: number) => `/wilayah/${id}`,
    PROVINSI: '/wilayah/provinsi',
    PROVINSI_DETAIL: (id: number) => `/wilayah/provinsi/${id}`,
    KABUPATEN: (provinsi_id: number) => `/wilayah/kabupaten/${provinsi_id}`,
    KABUPATEN_LIST: '/wilayah/kabupaten',
    KABUPATEN_DETAIL: (id: number) => `/wilayah/kabupaten/${id}`,
    KECAMATAN: (kabupaten_id: number) => `/wilayah/kecamatan/${kabupaten_id}`,
    KECAMATAN_LIST: '/wilayah/kecamatan',
    KECAMATAN_DETAIL: (id: number) => `/wilayah/kecamatan/${id}`,
    DESA: (kecamatan_id: number) => `/wilayah/desa/${kecamatan_id}`,
    DESA_LIST: '/wilayah/desa',
    DESA_DETAIL: (id: number) => `/wilayah/desa/${id}`,
    DETAIL_DESA: (desa_id: number) => `/wilayah/detail/${desa_id}`,
    HIERARCHY: (desa_id: number) => `/wilayah/hierarchy/${desa_id}`,
    SEARCH: '/wilayah/search',
  },
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: '@simonta_access_token',
  USER_DATA: '@simonta_user_data',
  ONBOARDING_COMPLETED: '@simonta_onboarding_completed',
} as const;

export const LAPORAN_STATUS = {
  MENUNGGU: 'Menunggu',
  DIPROSES: 'Diproses',
  TINDAK_LANJUT: 'Tindak Lanjut',
  SELESAI: 'Selesai',
  DITOLAK: 'Ditolak',
} as const;

export const USER_ROLES = {
  ADMIN: 'Admin',
  PETUGAS_BPBD: 'PetugasBPBD',
  OPERATOR_DESA: 'OperatorDesa',
  WARGA: 'Warga',
} as const;
