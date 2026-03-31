# Implementation Plan — Simontana Android App

## Latar Belakang

**Simontana** adalah aplikasi manajemen bencana berbasis React Native 0.83.1 (TypeScript). Aplikasi ini terhubung ke backend Laravel via API REST. Analisis mendalam terhadap source code dan file `fetch/*.md` menemukan sejumlah kerentanan, ketidaksesuaian data contract, screen yang belum dibuat, serta UI/UX yang memerlukan perombakan menyeluruh.

---

## User Review Required

> [!WARNING]
> **UI/UX Redesign Menyeluruh** — Plan ini mencakup penggantian total desain semua screen (tema, warna, font, animasi). Pastikan Anda setuju sebelum eksekusi dimulai.

> [!CAUTION]
> **Package Baru Diperlukan** — Perlu install 3 package tambahan: `react-native-linear-gradient`, `react-native-reanimated`, dan `react-native-maps`. Untuk `react-native-maps` perlu konfigurasi native (androidManifest + Google Maps API Key).

> [!IMPORTANT]
> **Breaking: bmkgService response mapping** — Saat ini `bmkgService` mem-parse `response.data.Infogempa.gempa` (format BMKG langsung), padahal server Simontana mengembalikan `response.data` flat (sesuai [FETCH_BMKG.md](file:///d:/ProjekFullStack/appsSimontana/fetch/FETCH_BMKG.md)). Ini adalah bug yang menyebabkan crash saat data diakses.

---

## Temuan Analisis

### 🔴 Kerentanan Kritis

| # | File | Masalah | Dampak |
|---|------|---------|--------|
| 1 | [bmkgService.ts](file:///d:/ProjekFullStack/appsSimontana/src/api/bmkgService.ts) | Parse `data.Infogempa.gempa` yang tidak sesuai fetch spec (seharusnya `data` flat) | Crash / data `undefined` di HomeScreen & GempaScreen |
| 2 | `authService.ts:35` | `REFRESH_TOKEN` di-set sama persis dengan `ACCESS_TOKEN` | Token refresh tidak bisa membedakan access/refresh, logout paksa saat token expired |
| 3 | [types/index.ts](file:///d:/ProjekFullStack/appsSimontana/src/types/index.ts) Laporan | Field `judul`, `kategori_bencana_id`, `id_warga` tapi FETCH_WARGA pakai `judul_laporan`, `id_kategori_bencana`, `id_pelapor` | Mapping gagal, form submit 422 |
| 4 | [types/index.ts](file:///d:/ProjekFullStack/appsSimontana/src/types/index.ts) PaginatedResponse | `.data`, `.current_page` flat, tapi fetch spec punya `meta.pagination` wrapper | List screen akan crash atau data tidak terbaca |
| 5 | `laporanService.ts:77-79` | [createLaporanWithPhoto](file:///d:/ProjekFullStack/appsSimontana/src/api/laporanService.ts#67-108) memakai field `judul`, `deskripsi` tapi API pakai `judul_laporan`, `deskripsi`, dan wajib `id_desa` | Upload foto gagal (422) |

### 🟡 Clean Code Issues

| # | File | Masalah |
|---|------|---------|
| 1 | [HomeScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/HomeScreen.tsx) | [StatCard](file:///d:/ProjekFullStack/appsSimontana/src/screens/HomeScreen.tsx#35-45) didefinisikan sbg komponen *inline* di dalam functional component → re-render setiap render parent |
| 2 | Semua screen | Menggunakan emoji (`📝`, `🌋`, `📅`) sebagai icon → tidak konsisten dan tidak scalable |
| 3 | [theme/index.ts](file:///d:/ProjekFullStack/appsSimontana/src/theme/index.ts) | `fontFamily: 'System'` untuk semua weight → tidak ada custom font, typografi tidak premium |
| 4 | [hooks/index.ts](file:///d:/ProjekFullStack/appsSimontana/src/hooks/index.ts) | File index kosong (50 bytes), hooks folder tidak digunakan sama sekali |
| 5 | [RootNavigator.tsx](file:///d:/ProjekFullStack/appsSimontana/src/navigation/RootNavigator.tsx) | [ParamList](file:///d:/ProjekFullStack/appsSimontana/src/navigation/RootNavigator.tsx#34-40) type dideklarasikan lokal, seharusnya di `types/navigation.ts` |
| 6 | `navigation` | Tidak ada `SplashScreen` — menampilkan `null` saat loading (blank white screen) |

### 🟠 Fitur Belum Dibuat (vs Fetch Docs)

| Fitur | Fetch Spec | Status |
|-------|------------|--------|
| Screen Cuaca Prakiraan | `GET /bmkg/prakiraan-cuaca?wilayah_id=` (FETCH_BMKG §5) | ❌ Belum ada |
| Screen Peringatan Dini Cuaca | `GET /bmkg/peringatan-dini-cuaca` (FETCH_BMKG §6) | ❌ Belum ada |
| ProfileScreen Lengkap | `GET /users/profile`, `PUT /users/profile` (FETCH_WARGA §1) | ❌ Hanya stub |
| Screen Wilayah / Area Picker | `GET /wilayah/*` 11 endpoints (FETCH_PUBLIC §5) | ❌ Belum ada |
| `GET /bmkg` Dashboard Summary | FETCH_BMKG §1 (`gempa_terbaru`, `daftar_gempa`, `gempa_dirasakan`) | ❌ Belum terintegrasi |
| Riwayat Laporan Detail | `GET /laporans/{id}/riwayat` (FETCH_WARGA §2) | ⚠️ Service ada, screen belum render timeline |
| Token Validity Check | `GET /check-token` (FETCH_WARGA §1) | ❌ Belum dipakai di AuthContext |

---

## Proposed Changes

### Phase 1 — Foundation (Types, Theme, Dependencies)

#### [MODIFY] [types/index.ts](file:///d:/ProjekFullStack/appsSimontana/src/types/index.ts)
- Perbaiki [Laporan](file:///d:/ProjekFullStack/appsSimontana/src/types/index.ts#58-76) interface: rename `judul` → `judul_laporan`, `kategori_bencana_id` → `id_kategori_bencana`, `id_warga` → `id_pelapor`
- Tambah field yang ada di fetch spec: `tingkat_keparahan`, `alamat_lengkap`, `is_prioritas`, `view_count`, `jumlah_korban`, `jumlah_rumah_rusak`, `monitoring`, `tindak_lanjut`
- Perbaiki [CreateLaporanRequest](file:///d:/ProjekFullStack/appsSimontana/src/types/index.ts#77-85): rename field, tambah `id_desa` (wajib), `alamat_lengkap`, `tingkat_keparahan`
- Perbaiki `PaginatedResponse<T>` → sesuai `meta.pagination` wrapper dari API
- Tambah `CuacaResponse`, `PeringatanDiniResponse`, `WeatherAlert` interfaces
- Tambah `NavigationParamList` types ke file terpisah `types/navigation.ts`

#### [NEW] [types/navigation.ts](file:///d:/ProjekFullStack/appsSimontana/src/types/navigation.ts)
- Definisikan semua [ParamList](file:///d:/ProjekFullStack/appsSimontana/src/navigation/RootNavigator.tsx#34-40) types untuk Root, Auth, Main Tab, dan nested stacks

#### [MODIFY] [theme/index.ts](file:///d:/ProjekFullStack/appsSimontana/src/theme/index.ts)
Redesign total design system dengan disaster theme:
```
Palette Baru:
  - Primary Dark:   #0D1B2A  (Deep Navy — background utama)  
  - Primary:        #1A3A5C  (Storm Blue)
  - Accent Red:     #D72638  (Danger/Alert)
  - Accent Amber:   #F4A261  (Warning)
  - Safe Green:     #2EC4B6  (Safe/Success)
  - Surface:        #152534  (Card background)
  - Text Primary:   #F0F4F8
  - Text Secondary: #9DB8CC

Font (setelah install):
  fontFamily: 'Inter-Regular/Medium/SemiBold/Bold'
```
- Tambah `DisasterColors` untuk color-coding level bencana (Rendah/Sedang/Tinggi/Kritis)
- Tambah `GradientPresets` (hero gradient, danger gradient, card gradient)

#### Instalasi Dependencies Baru
```bash
npm install react-native-linear-gradient react-native-reanimated react-native-maps
npm install @react-native-google-signin/google-signin  # opsional
```
Konfigurasi [babel.config.js](file:///d:/ProjekFullStack/appsSimontana/babel.config.js) untuk `react-native-reanimated/plugin`.

---

### Phase 2 — Bug Fixes (API Services)

#### [MODIFY] [bmkgService.ts](file:///d:/ProjekFullStack/appsSimontana/src/api/bmkgService.ts)
- **Fix kritis**: Ubah semua response parsing dari `response.data.Infogempa.gempa` → `response.data` (sesuai FETCH_BMKG)
- Tambah method [getSummary()](file:///d:/ProjekFullStack/appsSimontana/src/api/bmkgService.ts#10-26) yang benar-benar mem-parse `{ gempa_terbaru, daftar_gempa, gempa_dirasakan, cache_status }`
- Tambah method `getPrakiraan(wilayah_id: string): Promise<CuacaResponse>`
- Tambah method `getPeringatanDini(): Promise<PeringatanDiniResponse>`
- Hapus [clearCache()](file:///d:/ProjekFullStack/appsSimontana/src/api/bmkgService.ts#125-140) tanpa auth (harus pakai Bearer token, bukan `skipAuth: true`)

#### [MODIFY] [authService.ts](file:///d:/ProjekFullStack/appsSimontana/src/api/authService.ts)
- **Fix kritis**: Line 35 — hapus `REFRESH_TOKEN` karena API JWT tidak mengembalikan refresh_token terpisah. Simpan hanya `ACCESS_TOKEN`
- Tambah `checkToken()` method → `GET /check-token`
- Perbaiki logout response parsing: `response` langsung (bukan `response.data`) sesuai pola apiClient

#### [MODIFY] [laporanService.ts](file:///d:/ProjekFullStack/appsSimontana/src/api/laporanService.ts)
- Perbaiki [getLaporans()](file:///d:/ProjekFullStack/appsSimontana/src/api/laporanService.ts#12-37): tambah filter params `status` (sesuai FETCH_WARGA)
- Perbaiki [createLaporanWithPhoto()](file:///d:/ProjekFullStack/appsSimontana/src/api/laporanService.ts#67-108): field mapping sesuai API (`judul_laporan`, `id_desa`, `id_kategori_bencana`)
- Tambah status filter pada [getLaporans()](file:///d:/ProjekFullStack/appsSimontana/src/api/laporanService.ts#12-37): `?status=Diproses&limit=10`

#### [NEW] [wilayahService.ts](file:///d:/ProjekFullStack/appsSimontana/src/api/wilayahService.ts) — UPDATE
File sudah ada, review dan perbaiki response parsing untuk `meta.pagination`.

#### [MODIFY] [apiClient.ts](file:///d:/ProjekFullStack/appsSimontana/src/api/apiClient.ts)
- Perbaiki `REFRESH_TOKEN` key — tidak perlu kirim body `refresh_token`, cukup token Bearer di header

---

### Phase 3 — Missing Screens

#### [NEW] [CuacaScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/bmkg/CuacaScreen.tsx)
- Tampilkan prakiraan cuaca per 3 jam selama 3 hari
- Input `wilayah_id` via WilayahPicker component
- Card cuaca dengan icon cuaca, suhu, kelembaban, arah angin
- Integrasi `GET /bmkg/prakiraan-cuaca?wilayah_id=`

#### [NEW] [PeringatanDiniScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/bmkg/PeringatanDiniScreen.tsx)
- List alert peringatan dini cuaca dari BMKG
- Color-coded by severity
- Integrasi `GET /bmkg/peringatan-dini-cuaca`
- Auto-refresh setiap 5 menit

#### [NEW] [ProfileScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/profile/ProfileScreen.tsx)
- Tampilkan info user dari `GET /users/profile`  
- Form edit profil: nama, no_telepon, alamat (via `PUT /users/profile`)
- Tampilkan desa/wilayah user (nested: desa > kecamatan > kabupaten > provinsi)
- Tombol logout dengan konfirmasi
- Ganti file [ProfileScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/ProfileScreen.tsx) yang ada di root screens

#### [NEW] [WilayahPickerScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/wilayah/WilayahPickerScreen.tsx)
- Cascading picker: Provinsi → Kabupaten → Kecamatan → Desa
- Konsumsi 4 endpoint bertingkat dari FETCH_PUBLIC §5
- Search wilayah (`GET /wilayah/search?q=`)
- Digunakan di LaporanForm dan RegisterScreen

---

### Phase 4 — UI/UX Redesign (Full Overhaul)

> [!NOTE]
> Konsep: **"Dark Command Center"** — UI bergaya dark mode dengan nuansa biru tua dan aksen merah/oranye. Terinspirasi dari UI disaster management profesional (BPBD, FEMA). Terasa premium, serius, dan informatif.

#### [MODIFY] [SplashScreen / RootNavigator.tsx](file:///d:/ProjekFullStack/appsSimontana/src/navigation/RootNavigator.tsx)
- Ganti `return null` dengan animated SplashScreen component
- Animated logo masuk dari bawah dengan fade-in (Reanimated)
- Tab bar: dark `#0D1B2A` bg, aktif: `#D72638`, icon: Ionicons (sudah ada)
- Tambah tab **Cuaca** dan ubah struktur tab: Beranda | Laporan | Gempa | Cuaca | Profil

#### [MODIFY] [HomeScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/HomeScreen.tsx)
- **Header**: Hero gradient card (`#0D1B2A` → `#1A3A5C`) dengan greeting dan avatar inisial
- **Emergency Banner**: jika ada gempa M≥5.0 terbaru, tampilkan flashing red alert banner
- **Quick Actions**: 4 action card besar dengan icon vector, gradient background per tipe bencana
- **Stats**: animated counter cards untuk statistik laporan
- **Gempa Terbaru**: card dengan magnitude indicator (circle warna berdasarkan magnitude)
- **Peringatan Aktif**: list peringatan dini jika ada (dari `/bmkg/peringatan-dini-cuaca`)
- Hapus [StatCard](file:///d:/ProjekFullStack/appsSimontana/src/screens/HomeScreen.tsx#35-45) inline component → pindah ke `components/common/StatCard.tsx`
- Gunakan `react-native-reanimated` untuk scroll-triggered animations
- Ganti semua emoji dengan `Ionicons` dan `MaterialCommunityIcons`

#### [MODIFY] [GempaScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/bmkg/GempaScreen.tsx)
- **Tab internal**: Terbaru | Terkini (15 gempa) | Dirasakan
- **Magnitude Indicator**: circle warna (≥6: merah, 5-5.9: oranye, <5: kuning)
- **Shakemap Preview**: thumbnail image jika tersedia
- **Map Modal** (sudah ada `GempaMapModal`): integrasikan dengan react-native-maps
- Header dark dengan animated pulse icon

#### [MODIFY] [LaporanListScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/laporan/LaporanListScreen.tsx)
- **Filter chips**: Semua | Menunggu | Diproses | Selesai | Ditolak
- **Card redesign**: left border color-coded by status, tingkat_keparahan badge
- **FAB**: floating action button merah dengan shadow glow (ganti Button)
- **Skeleton loading**: ganti `<Loading />` plain dengan skeleton cards

#### [MODIFY] [LaporanFormScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/laporan/LaporanFormScreen.tsx)
- Gunakan WilayahPickerScreen untuk field `id_desa`
- Tambah field: `tingkat_keparahan` (radio button: Rendah/Sedang/Tinggi/Kritis)
- Tambah field: `alamat_lengkap`
- Perbaiki field names sesuai API spec
- Step-form: Langkah 1 (Info) → Langkah 2 (Lokasi) → Langkah 3 (Detail)

#### [MODIFY] [LoginScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/auth/LoginScreen.tsx)
- Dark gradient background (`#0D1B2A`)
- Logo app di atas dengan animated fade-in
- Input field: dark surface style dengan border glow on focus
- Tombol login: gradient merah-oranye

#### [MODIFY] [RegisterScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/screens/auth/RegisterScreen.tsx)
- Integrasikan WilayahPickerScreen untuk field `id_desa` (wajib)
- Multi-step form (2 steps)

---

### Phase 5 — Custom Hooks & Global State

#### [NEW] [hooks/useBMKG.ts](file:///d:/ProjekFullStack/appsSimontana/src/hooks/useBMKG.ts)
```typescript
// Centralized BMKG data hooks
export const useGempaTerbaru = () => useQuery(...)
export const useGempaTerkini = () => useQuery(...)
export const usePeringatanDini = () => useQuery({ refetchInterval: 300000 })
export const usePrakiraan = (wilayahId: string) => useQuery(...)
```

#### [NEW] [hooks/useLaporan.ts](file:///d:/ProjekFullStack/appsSimontana/src/hooks/useLaporan.ts)
```typescript
export const useLaporanList = (filters) => useQuery(...)
export const useCreateLaporan = () => useMutation(...)
export const useUpdateLaporan = () => useMutation(...)
export const useDeleteLaporan = () => useMutation(...)
```

#### [NEW] [hooks/useWilayah.ts](file:///d:/ProjekFullStack/appsSimontana/src/hooks/useWilayah.ts)
```typescript
export const useProvinsi = () => useQuery(...)
export const useKabupaten = (provinsiId) => useQuery(...)
export const useKecamatan = (kabupatenId) => useQuery(...)
export const useDesa = (kecamatanId) => useQuery(...)
```

---

### Phase 6 — Komponen UI Baru

#### [NEW] [components/common/SplashScreen.tsx](file:///d:/ProjekFullStack/appsSimontana/src/components/common/SplashScreen.tsx)
- Animated splash dengan logo dan tagline

#### [NEW] [components/common/MagnitudeIndicator.tsx](file:///d:/ProjekFullStack/appsSimontana/src/components/common/MagnitudeIndicator.tsx)
- Circle dengan warna berdasarkan skala magnitude

#### [NEW] [components/common/SkeletonLoader.tsx](file:///d:/ProjekFullStack/appsSimontana/src/components/common/SkeletonLoader.tsx)
- Shimmer skeleton untuk loading state

#### [NEW] [components/common/FilterChips.tsx](file:///d:/ProjekFullStack/appsSimontana/src/components/common/FilterChips.tsx)
- Horizontal scrollable filter chips

#### [NEW] [components/common/GradientCard.tsx](file:///d:/ProjekFullStack/appsSimontana/src/components/common/GradientCard.tsx)
- Card dengan LinearGradient background

#### [NEW] [components/common/EmergencyBanner.tsx](file:///d:/ProjekFullStack/appsSimontana/src/components/common/EmergencyBanner.tsx)
- Animated pulsing banner untuk alert darurat

#### [NEW] [components/forms/WilayahPicker.tsx](file:///d:/ProjekFullStack/appsSimontana/src/components/forms/WilayahPicker.tsx)
- Cascading dropdown wilayah: Provinsi → Kab → Kec → Desa

---

## Rangkuman Fitur vs Fetch Spec

| Endpoint | Status Saat Ini | Rencana |
|----------|-----------------|---------|
| `POST /auth/register` | ✅ Ada | Perbaiki id_desa wajib |
| `POST /auth/login` | ✅ Ada | Fix refresh token handling |
| `GET /auth/me` | ✅ Ada | OK |
| `GET /users/profile` | ⚠️ Service ada, screen stub | Buat ProfileScreen lengkap |
| `PUT /users/profile` | ⚠️ Service ada, screen stub | Buat form edit di ProfileScreen |
| `GET /laporans` | ✅ Ada | Fix field mapping + filter |
| `POST /laporans` | ✅ Ada | Fix field names |
| `GET /laporans/{id}/riwayat` | ⚠️ Service ada, tidak dirender | Tambah timeline di LaporanDetail |
| `GET /bmkg/gempa/terbaru` | 🔴 Bug parsing | Fix response mapping |
| `GET /bmkg/gempa/terkini` | 🔴 Bug parsing | Fix response mapping |
| `GET /bmkg/gempa/dirasakan` | 🔴 Bug parsing | Fix response mapping |
| `GET /bmkg/prakiraan-cuaca` | ❌ Belum ada | Buat CuacaScreen |
| `GET /bmkg/peringatan-dini-cuaca` | ❌ Belum ada | Buat PeringatanDiniScreen |
| `GET /bmkg/peringatan-tsunami` | ⚠️ Service ada | Integrasikan di GempaScreen |
| `GET /wilayah/*` | ⚠️ Service ada | Buat WilayahPickerScreen |
| `GET /check-token` | ❌ Belum ada | Tambah di AuthContext |

---

## Verification Plan

### Automated Tests
Saat ini belum ada test file aktif di `__tests__/`. Saya akan tambahkan:

```bash
# Jalankan semua test
npm test

# Jalankan test spesifik
npx jest --testPathPattern="bmkgService"
```

Test yang akan dibuat:
- `__tests__/api/bmkgService.test.ts` — mock response flat dan verifikasi parsing benar
- `__tests__/api/laporanService.test.ts` — verifikasi field mapping request body
- `__tests__/api/authService.test.ts` — verifikasi token disimpan terpisah

### Manual Verification (di Emulator)

1. **Bug Fix BMKG**: Buka HomeScreen → pastikan data gempa terbaru tampil (bukan crash/undefined)
2. **Laporan CRUD**: Buat laporan baru → isi semua field → submit → pastikan tidak 422
3. **Profile**: Buka tab Profil → pastikan data user tampil → edit nama → save
4. **Cuaca**: Buka tab Cuaca → pilih wilayah → pastikan prakiraan tampil per 3 jam
5. **Wilayah Picker**: Di form laporan → tap pilih desa → cascading picker berfungsi
6. **Dark Theme**: Semua screen menggunakan dark background (`#0D1B2A`), tidak ada background putih
7. **Token Refresh**: Paksa token expired (ubah expiry di dev) → buat request → token otomatis diperbarui tanpa logout
