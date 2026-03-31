# SIMONTANA Mobile App (React Native)

Aplikasi mobile SIMONTANA untuk pelaporan bencana warga, monitoring laporan, serta informasi BMKG (gempa, cuaca, peringatan dini).

Dokumen ini disusun sangat rinci agar proses setup, build, dan troubleshooting berjalan lancar untuk developer baru maupun existing contributor.

## Daftar Isi

1. Ringkasan Proyek
2. Fitur Utama
3. Arsitektur Singkat
4. Prasyarat Environment
5. Setup Project
6. Menjalankan Aplikasi (Android)
7. Menjalankan Aplikasi (iOS)
8. Konfigurasi API Backend
9. Linting dan Testing
10. Build Release
11. Troubleshooting Umum
12. Struktur Folder Utama
13. Catatan Implementasi Terbaru
14. Panduan Kontribusi Singkat

## 1) Ringkasan Proyek

SIMONTANA mobile adalah aplikasi React Native untuk:

- autentikasi pengguna,
- pelaporan kejadian bencana oleh warga,
- pemantauan status laporan,
- akses informasi BMKG (gempa, cuaca, peringatan dini),
- akses nomor darurat BPBD (copy nomor langsung).

## 2) Fitur Utama

- Auth: login/register/logout.
- Dashboard Home:
  - informasi gempa terbaru,
  - peringatan dini cuaca,
  - quick action darurat/lapor/gempa/cuaca.
- Laporan Warga:
  - form laporan,
  - lampiran media,
  - detail laporan.
- BMKG:
  - Gempa terbaru/terkini/dirasakan,
  - peta marker gempa,
  - detail gempa + shakemap,
  - peringatan dini cuaca.
- Profil:
  - edit data profil,
  - logout dengan dialog konsisten.

## 3) Arsitektur Singkat

- Framework: React Native `0.83.1`
- Language: TypeScript
- State Server: React Query (`@tanstack/react-query`)
- Networking: Axios wrapper (`src/api/apiClient.ts`)
- Navigation: React Navigation (stack + bottom tabs)
- UI custom components: `src/components/common`

Alur high-level:

1. UI screen memanggil hooks (mis. `useGempaTerbaru`) atau context (`useAuth`).
2. Hooks memanggil service API (`src/api/*Service.ts`).
3. Service memanggil `apiClient`.
4. Response dinormalisasi lalu dirender ke UI.

## 4) Prasyarat Environment

### Wajib

- Node.js `>= 20`
- npm terbaru
- JDK 17 (direkomendasikan untuk RN modern)
- Android Studio + Android SDK + Emulator

### Opsional (iOS)

- macOS + Xcode
- CocoaPods

### Verifikasi cepat

Jalankan:

```bash
node -v
npm -v
npx react-native -v
```

## 5) Setup Project

### 5.1 Clone dan install dependencies

```bash
git clone <repo-url>
cd appsSimontana
npm install
```

### 5.2 Dependency native yang sudah dipakai di project

- `react-native-orientation-locker`
- `@react-native-clipboard/clipboard`

Keduanya sudah tercantum di `package.json`, jadi cukup `npm install`.

### 5.3 Bersihkan cache Metro (direkomendasikan setelah install package native)

```bash
npx react-native start --reset-cache
```

## 6) Menjalankan Aplikasi (Android)

### 6.1 Pastikan emulator/device aktif

- Buka Android Studio > Device Manager > Start emulator,
- atau sambungkan device fisik (USB debugging aktif).

### 6.2 Jalankan Metro dan app

Terminal 1:

```bash
npx react-native start --reset-cache
```

Terminal 2:

```bash
npx react-native run-android
```

Jika build pertama lama, itu normal.

### 6.3 Jika ada masalah build Android

```bash
cd android
gradlew clean
cd ..
npx react-native run-android
```

## 7) Menjalankan Aplikasi (iOS)

> iOS build hanya bisa dilakukan di macOS.

### 7.1 Install pods

```bash
cd ios
pod install
cd ..
```

### 7.2 Jalankan app iOS

```bash
npx react-native run-ios
```

Jika ingin pilih simulator:

```bash
npx react-native run-ios --simulator "iPhone 15"
```

## 8) Konfigurasi API Backend

Base URL API diatur pada `src/api/apiClient.ts`:

- membaca `process.env.API_BASE_URL` jika tersedia,
- fallback default saat ini ke alamat internal.

Jika backend lokal berubah, sesuaikan base URL sesuai environment kamu.

Contoh endpoint base yang digunakan project:

```text
http://<host>:8000/api/v1
```

Tips penting:

- Android Emulator biasa memakai host `10.0.2.2` untuk akses localhost host machine.
- iOS Simulator bisa memakai `localhost`.
- Device fisik harus menggunakan IP LAN komputer backend.

## 9) Linting dan Testing

### Lint

```bash
npm run lint
```

### Test

```bash
npm test -- --runInBand
```

Pastikan kedua command hijau sebelum commit.

## 10) Build Release

Dokumen ini fokus ke setup dev. Untuk release production, minimal perhatikan:

- Android signing config (`android/app/build.gradle`),
- iOS signing/team/provisioning profile,
- base URL backend production,
- audit permission dan hardcoded values.

## 11) Troubleshooting Umum

### A) `Unable to resolve module ...`

Biasanya cache/install state lokal bermasalah.

Langkah aman:

```bash
rd /s /q node_modules
del package-lock.json
npm install
npx react-native start --reset-cache
```

Lalu build ulang.

### B) Native module null saat runtime

Contoh: orientation/clipboard module tidak ter-link sempurna.

Solusi:

1. Pastikan package ada di `package.json`.
2. Jalankan `npm install`.
3. Rebuild app (hot reload tidak cukup untuk module native).
4. Android: `gradlew clean` jika perlu.
5. iOS: jalankan `pod install` lalu build ulang.

### C) `pod: command not found`

Install CocoaPods di macOS:

```bash
sudo gem install cocoapods
```

atau

```bash
brew install cocoapods
```

### D) Metro error cache aneh

Stop semua Metro lama lalu jalankan:

```bash
npx react-native start --reset-cache
```

### E) Aplikasi tidak bisa akses backend

Periksa:

- base URL benar,
- backend hidup,
- port terbuka,
- emulator/device bisa akses host backend,
- firewall tidak memblokir.

## 12) Struktur Folder Utama

```text
src/
  api/                # apiClient + service endpoint
  components/         # komponen reusable
  constants/          # route API, storage key, konstanta lain
  context/            # AuthContext, dsb
  hooks/              # React Query hooks
  navigation/         # root stack + tab navigator
  screens/            # auth, home, laporan, bmkg, profile
  theme/              # warna, typography, spacing, layout
  types/              # TypeScript types
  utils/              # helper util
android/              # native Android
ios/                  # native iOS
```

## 13) Catatan Implementasi Terbaru

- Dialog dibuat konsisten menggunakan komponen `AppDialog` untuk alur penting.
- Login sukses menampilkan dialog global setelah masuk app (tidak hilang saat screen auth unmount).
- Profile:
  - menu `Ubah Password` dihapus,
  - logout memakai dialog konfirmasi + status.
- Home:
  - fitur darurat menampilkan list nomor BPBD dan tombol salin nomor.
- BMKG Gempa:
  - dukungan fullscreen map,
  - orientasi landscape saat fullscreen,
  - kembali portrait saat ditutup,
  - default peta wilayah Indonesia untuk mode dirasakan.

## 14) Panduan Kontribusi Singkat

1. Buat branch fitur/perbaikan dari branch aktif.
2. Implement perubahan dengan mengikuti pola existing code.
3. Jalankan `npm run lint` dan `npm test -- --runInBand`.
4. Pastikan tidak ada hardcoded sensitif/credential.
5. Buat commit message yang jelas dan ringkas.

---

Jika kamu butuh, README ini bisa saya lanjutkan lagi dengan:

- panduan release Android `.aab` step-by-step,
- panduan release iOS TestFlight step-by-step,
- contoh konfigurasi environment dev/staging/prod yang terpisah.
