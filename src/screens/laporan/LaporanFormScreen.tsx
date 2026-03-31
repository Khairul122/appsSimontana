import React, { useMemo, useState } from 'react';
import {
  Alert,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import RNFS from 'react-native-fs';
import {
  Image as ImageCompressor,
  Video as VideoCompressor,
} from 'react-native-compressor';
import {
  Asset,
  ImageLibraryOptions,
  CameraOptions,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import { useCreateLaporan } from '../../hooks/useLaporan';
import { useKategoriBencana } from '../../hooks/useKategoriBencana';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { GradientCard } from '../../components/common/GradientCard';
import { WilayahPicker } from '../../components/forms/WilayahPicker';
import { LaporanAttachmentPayload, MediaFileInput } from '../../types';
import { RootStackParamList } from '../../types/navigation';

type TingkatKeparahan = 'Rendah' | 'Sedang' | 'Tinggi' | 'Kritis';
type AndroidPermission = Parameters<typeof PermissionsAndroid.request>[0];
type LaporanFormNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'LaporanForm'
>;

const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE_BYTES = 10 * 1024 * 1024;

const formatLocationTimestamp = (timestamp: number): string => {
  try {
    return new Date(timestamp).toLocaleString();
  } catch {
    return new Date(timestamp).toString();
  }
};

type QuickActionProps = {
  icon: string;
  label: string;
  color: string;
  onPress?: () => void;
  value?: string;
};

const MediaActionButton: React.FC<QuickActionProps> = ({
  icon,
  label,
  color,
  onPress,
  value,
}) => (
  <TouchableOpacity
    style={styles.mediaActionButton}
    activeOpacity={0.85}
    onPress={onPress}
  >
    <View style={[styles.mediaActionIcon, { backgroundColor: `${color}16` }]}>
      <Icon name={icon} size={18} color={color} />
    </View>
    <Text style={styles.mediaActionText}>{label}</Text>
    {value ? <Text style={styles.mediaActionValue}>{value}</Text> : null}
  </TouchableOpacity>
);

export default function LaporanFormScreen() {
  const navigation = useNavigation<LaporanFormNavigationProp>();
  const createMutation = useCreateLaporan();

  const [step, setStep] = useState(1);
  const totalSteps = 3;

  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [idKategori, setIdKategori] = useState<number | null>(null);
  const [keparahan, setKeparahan] = useState<TingkatKeparahan>('Rendah');
  const [idDesa, setIdDesa] = useState<number | null>(null);
  const [alamatLengkap, setAlamatLengkap] = useState('');
  const [jumlahKorban, setJumlahKorban] = useState('0');
  const [jumlahRumahRusak, setJumlahRumahRusak] = useState('0');
  const [isPrioritas, setIsPrioritas] = useState(false);
  const [kirimUntukVerifikasi, setKirimUntukVerifikasi] = useState(true);

  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [lokasiInfo, setLokasiInfo] = useState<{
    accuracy?: number;
    timestamp?: string;
  }>({});

  const [photos, setPhotos] = useState<MediaFileInput[]>([]);
  const [video, setVideo] = useState<MediaFileInput | undefined>();

  const {
    data: kategoriBencanaList,
    isLoading: isKategoriLoading,
    isError: isKategoriError,
  } = useKategoriBencana();

  const kategoriOptions = useMemo(
    () =>
      (kategoriBencanaList || []).map(item => ({
        id: item.id,
        nama: item.nama || (item as any).nama_kategori || `Kategori ${item.id}`,
      })),
    [kategoriBencanaList],
  );

  const KEPARAHAN_OPTIONS: Array<{
    label: TingkatKeparahan;
    value: TingkatKeparahan;
    color: string;
  }> = [
    { label: 'Rendah', value: 'Rendah', color: Colors.disaster.rendah },
    { label: 'Sedang', value: 'Sedang', color: Colors.disaster.sedang },
    { label: 'Tinggi', value: 'Tinggi', color: Colors.disaster.tinggi },
    { label: 'Kritis', value: 'Kritis', color: Colors.disaster.kritis },
  ];

  const hasAttachments = photos.length > 0 || !!video;

  const parseCoordinate = (value: string): number => {
    const normalized = value.trim().replace(',', '.');
    return Number(normalized);
  };

  const locationReady = useMemo(() => {
    const lat = parseCoordinate(latitude);
    const lng = parseCoordinate(longitude);
    return (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  }, [latitude, longitude]);

  const toMediaFile = (
    asset: Asset,
    prefix: 'photo' | 'video',
  ): MediaFileInput | null => {
    if (!asset.uri) {
      return null;
    }

    const type =
      asset.type || (prefix === 'photo' ? 'image/jpeg' : 'video/mp4');
    const ext =
      type.includes('/') && type.split('/')[1]
        ? `.${type.split('/')[1].replace('jpeg', 'jpg')}`
        : prefix === 'photo'
        ? '.jpg'
        : '.mp4';

    return {
      uri: asset.uri,
      type,
      fileName:
        asset.fileName ||
        `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}${ext}`,
    };
  };

  const getFileSizeBytes = async (uri: string): Promise<number | undefined> => {
    try {
      const path = uri.replace('file://', '');
      const stats = await RNFS.stat(path);
      return Number(stats.size);
    } catch {
      return undefined;
    }
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes || !Number.isFinite(bytes)) {
      return 'ukuran tidak diketahui';
    }

    const mb = bytes / (1024 * 1024);
    if (mb >= 1) {
      return `${mb.toFixed(2)} MB`;
    }

    return `${Math.round(bytes / 1024)} KB`;
  };

  const compressPhotoToLimit = async (
    file: MediaFileInput,
  ): Promise<MediaFileInput | null> => {
    const originalSize =
      typeof file.sizeBytes === 'number'
        ? file.sizeBytes
        : await getFileSizeBytes(file.uri);

    if (
      typeof originalSize === 'number' &&
      originalSize <= MAX_PHOTO_SIZE_BYTES
    ) {
      return { ...file, sizeBytes: originalSize };
    }

    try {
      const compressedUri = await ImageCompressor.compress(file.uri, {
        compressionMethod: 'manual',
        quality: 0.7,
        maxWidth: 1280,
        maxHeight: 1280,
      });

      const compressedSize = await getFileSizeBytes(compressedUri);
      if (
        typeof compressedSize === 'number' &&
        compressedSize > MAX_PHOTO_SIZE_BYTES
      ) {
        Alert.alert(
          'Foto Terlalu Besar',
          `Foto masih ${formatFileSize(
            compressedSize,
          )} setelah kompresi. Maksimal 5 MB.`,
        );
        return null;
      }

      const ext = file.fileName.includes('.')
        ? file.fileName.substring(file.fileName.lastIndexOf('.'))
        : '.jpg';

      return {
        uri: compressedUri,
        type: 'image/jpeg',
        fileName: `foto-bukti-${Date.now()}${ext}`,
        sizeBytes: compressedSize,
      };
    } catch {
      Alert.alert(
        'Kompresi Foto Gagal',
        'Tidak dapat mengompresi foto. Coba pilih foto lain.',
      );
      return null;
    }
  };

  const compressVideoToLimit = async (
    file: MediaFileInput,
  ): Promise<MediaFileInput | null> => {
    const originalSize =
      typeof file.sizeBytes === 'number'
        ? file.sizeBytes
        : await getFileSizeBytes(file.uri);

    if (
      typeof originalSize === 'number' &&
      originalSize <= MAX_VIDEO_SIZE_BYTES
    ) {
      return { ...file, sizeBytes: originalSize };
    }

    try {
      const compressedUri = await VideoCompressor.compress(file.uri, {
        compressionMethod: 'auto',
        maxSize: 640,
      });

      const compressedSize = await getFileSizeBytes(compressedUri);
      if (
        typeof compressedSize === 'number' &&
        compressedSize > MAX_VIDEO_SIZE_BYTES
      ) {
        Alert.alert(
          'Video Terlalu Besar',
          `Video masih ${formatFileSize(
            compressedSize,
          )} setelah kompresi. Maksimal 10 MB.`,
        );
        return null;
      }

      const ext = file.fileName.includes('.')
        ? file.fileName.substring(file.fileName.lastIndexOf('.'))
        : '.mp4';

      return {
        uri: compressedUri,
        type: 'video/mp4',
        fileName: `video-bukti-${Date.now()}${ext}`,
        sizeBytes: compressedSize,
      };
    } catch {
      Alert.alert(
        'Kompresi Video Gagal',
        'Tidak dapat mengompresi video. Coba rekam/pilih video lain.',
      );
      return null;
    }
  };

  const requestPermission = async (permission: AndroidPermission) => {
    try {
      const granted = await PermissionsAndroid.request(permission);
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
      return false;
    }
  };

  const ensureLocationPermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    const fineGranted = await requestPermission(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );

    if (fineGranted) {
      return true;
    }

    return requestPermission(
      PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
    );
  };

  const ensureCameraPermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }
    return requestPermission(PermissionsAndroid.PERMISSIONS.CAMERA);
  };

  const ensureMediaPermission = async (kind: 'image' | 'video') => {
    if (Platform.OS !== 'android') {
      return true;
    }

    if (Platform.Version >= 33) {
      const permission =
        kind === 'image'
          ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
          : PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO;
      return requestPermission(permission);
    }

    return requestPermission(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
    );
  };

  const handleUseCurrentLocation = async () => {
    try {
      const granted = await ensureLocationPermission();
      if (!granted) {
        Alert.alert(
          'Izin Ditolak',
          'Aplikasi membutuhkan izin lokasi untuk mengambil koordinat GPS.',
        );
        return;
      }

      Geolocation.getCurrentPosition(
        position => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          setLatitude(lat.toFixed(6));
          setLongitude(lng.toFixed(6));
          setLokasiInfo({
            accuracy: position.coords.accuracy,
            timestamp: formatLocationTimestamp(position.timestamp),
          });
        },
        error => {
          Alert.alert(
            'Lokasi Gagal',
            error.message || 'Tidak bisa mengambil lokasi saat ini.',
          );
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 8000,
          forceRequestLocation: true,
          showLocationDialog: true,
          forceLocationManager: true,
        },
      );
    } catch {
      Alert.alert(
        'Lokasi Gagal',
        'Terjadi kesalahan saat mengambil lokasi. Coba lagi beberapa saat.',
      );
    }
  };

  const handlePickPhotoGallery = async () => {
    if (photos.length >= 3) {
      Alert.alert('Batas Lampiran', 'Maksimal 3 foto bukti.');
      return;
    }

    const granted = await ensureMediaPermission('image');
    if (!granted) {
      Alert.alert(
        'Izin Ditolak',
        'Aplikasi membutuhkan izin galeri untuk memilih foto.',
      );
      return;
    }

    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      selectionLimit: 3 - photos.length,
      quality: 0.8,
    };

    const result = await launchImageLibrary(options);
    if (result.didCancel || !result.assets) {
      return;
    }

    const selected = result.assets
      .map(asset => toMediaFile(asset, 'photo'))
      .filter((item): item is MediaFileInput => !!item);

    const compressedPhotos: MediaFileInput[] = [];
    for (const item of selected) {
      const prepared = await compressPhotoToLimit(item);
      if (prepared) {
        compressedPhotos.push(prepared);
      }
    }

    setPhotos(prev => [...prev, ...compressedPhotos].slice(0, 3));
  };

  const handleTakePhoto = async () => {
    if (photos.length >= 3) {
      Alert.alert('Batas Lampiran', 'Maksimal 3 foto bukti.');
      return;
    }

    const cameraGranted = await ensureCameraPermission();
    if (!cameraGranted) {
      Alert.alert(
        'Izin Ditolak',
        'Aplikasi membutuhkan izin kamera untuk mengambil foto.',
      );
      return;
    }

    const options: CameraOptions = {
      mediaType: 'photo',
      quality: 0.8,
      saveToPhotos: true,
    };

    const result = await launchCamera(options);
    if (result.didCancel || !result.assets?.length) {
      return;
    }

    const file = toMediaFile(result.assets[0], 'photo');
    if (file) {
      const prepared = await compressPhotoToLimit(file);
      if (prepared) {
        setPhotos(prev => [...prev, prepared].slice(0, 3));
      }
    }
  };

  const handlePickVideoGallery = async () => {
    const granted = await ensureMediaPermission('video');
    if (!granted) {
      Alert.alert(
        'Izin Ditolak',
        'Aplikasi membutuhkan izin galeri untuk memilih video.',
      );
      return;
    }

    const result = await launchImageLibrary({
      mediaType: 'video',
      selectionLimit: 1,
      videoQuality: 'high',
    });

    if (result.didCancel || !result.assets?.length) {
      return;
    }

    const file = toMediaFile(result.assets[0], 'video');
    if (file) {
      const prepared = await compressVideoToLimit(file);
      if (prepared) {
        setVideo(prepared);
      }
    }
  };

  const handleTakeVideo = async () => {
    const cameraGranted = await ensureCameraPermission();
    if (!cameraGranted) {
      Alert.alert(
        'Izin Ditolak',
        'Aplikasi membutuhkan izin kamera untuk merekam video.',
      );
      return;
    }

    const result = await launchCamera({
      mediaType: 'video',
      saveToPhotos: true,
      videoQuality: 'high',
      durationLimit: 60,
    });

    if (result.didCancel || !result.assets?.length) {
      return;
    }

    const file = toMediaFile(result.assets[0], 'video');
    if (file) {
      const prepared = await compressVideoToLimit(file);
      if (prepared) {
        setVideo(prepared);
      }
    }
  };

  const handleNext = () => {
    if (step === 1 && (!judul.trim() || !deskripsi.trim() || !idKategori)) {
      Alert.alert(
        'Form Tidak Lengkap',
        'Judul, deskripsi, dan kategori bencana wajib diisi.',
      );
      return;
    }

    if (step === 2 && (!idDesa || !alamatLengkap.trim())) {
      Alert.alert(
        'Form Tidak Lengkap',
        'Pilih wilayah dan isi alamat lengkap.',
      );
      return;
    }

    setStep(prev => Math.min(prev + 1, totalSteps));
  };

  const handlePrev = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = () => {
    if (!idDesa || !idKategori) {
      return;
    }

    if (!locationReady) {
      Alert.alert(
        'Koordinat Tidak Valid',
        'Isi latitude dan longitude yang valid sebelum mengirim laporan.',
      );
      return;
    }

    const lat = parseCoordinate(latitude);
    const lng = parseCoordinate(longitude);
    const korban = Number(jumlahKorban);
    const rumahRusak = Number(jumlahRumahRusak);

    const attachments: LaporanAttachmentPayload = {
      foto_bukti_1: photos[0],
      foto_bukti_2: photos[1],
      foto_bukti_3: photos[2],
      video_bukti: video,
    };

    createMutation.mutate(
      {
        request: {
          judul_laporan: judul,
          deskripsi,
          id_kategori_bencana: idKategori,
          id_desa: idDesa,
          tingkat_keparahan: keparahan,
          status: kirimUntukVerifikasi ? 'Menunggu Verifikasi' : undefined,
          alamat: alamatLengkap,
          alamat_lengkap: alamatLengkap,
          is_prioritas: isPrioritas,
          jumlah_korban: Number.isFinite(korban) ? korban : 0,
          jumlah_rumah_rusak: Number.isFinite(rumahRusak) ? rumahRusak : 0,
          latitude: lat,
          longitude: lng,
        },
        attachments: hasAttachments ? attachments : undefined,
      },
      {
        onSuccess: () => {
          Alert.alert('Sukses', 'Laporan berhasil dibuat!', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        },
        onError: (error: unknown) => {
          const errorMessage =
            error instanceof Error && error.message
              ? error.message
              : 'Gagal mengirim laporan.';
          Alert.alert('Gagal', errorMessage);
        },
      },
    );
  };

  const renderProgressBar = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${(step / totalSteps) * 100}%` },
          ]}
        />
      </View>
      <Text style={styles.progressText}>
        Langkah {step} dari {totalSteps}
      </Text>
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.sectionTitle}>Informasi Bencana</Text>
      <Text style={styles.sectionSubtitle}>
        Lengkapi detail utama kejadian.
      </Text>

      <Input
        label="Judul Laporan"
        placeholder="Contoh: Banjir di RT 03"
        value={judul}
        onChangeText={setJudul}
      />

      <Input
        label="Deskripsi Kejadian"
        placeholder="Tuliskan kondisi lapangan saat ini"
        value={deskripsi}
        onChangeText={setDeskripsi}
        multiline
        numberOfLines={4}
      />

      <Text style={styles.inputLabel}>Kategori Bencana</Text>
      {isKategoriLoading ? (
        <Text style={styles.helperText}>Memuat kategori bencana...</Text>
      ) : isKategoriError ? (
        <Text style={[styles.helperText, styles.errorHelperText]}>
          Gagal memuat kategori bencana.
        </Text>
      ) : (
        <View style={styles.kategoriGrid}>
          {kategoriOptions.map(opt => (
            <TouchableOpacity
              key={opt.id}
              style={[
                styles.kategoriOption,
                idKategori === opt.id && styles.kategoriOptionActive,
              ]}
              onPress={() => setIdKategori(opt.id)}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.kategoriText,
                  idKategori === opt.id && styles.kategoriTextActive,
                ]}
              >
                {opt.nama}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.inputLabel}>Tingkat Keparahan</Text>
      <View style={styles.keparahanGrid}>
        {KEPARAHAN_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.keparahanOption,
              keparahan === opt.value && {
                backgroundColor: `${opt.color}20`,
                borderColor: opt.color,
              },
            ]}
            onPress={() => setKeparahan(opt.value)}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.keparahanIndicator,
                { backgroundColor: opt.color },
              ]}
            />
            <Text
              style={[
                styles.keparahanText,
                keparahan === opt.value && {
                  color: opt.color,
                  fontFamily: Typography.fontFamily.bold,
                },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inlineGrid}>
        <Input
          label="Jumlah Korban"
          placeholder="0"
          keyboardType="numeric"
          value={jumlahKorban}
          onChangeText={setJumlahKorban}
          containerStyle={styles.flexOne}
        />
        <Input
          label="Rumah Rusak"
          placeholder="0"
          keyboardType="numeric"
          value={jumlahRumahRusak}
          onChangeText={setJumlahRumahRusak}
          containerStyle={styles.flexOne}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.priorityToggle,
          isPrioritas && styles.priorityToggleActive,
        ]}
        activeOpacity={0.8}
        onPress={() => setIsPrioritas(prev => !prev)}
      >
        <Icon
          name={isPrioritas ? 'alert-circle' : 'alert-circle-outline'}
          size={18}
          color={isPrioritas ? Colors.accent.red : Colors.text.tertiary}
        />
        <Text
          style={[
            styles.priorityText,
            isPrioritas && styles.priorityTextActive,
          ]}
        >
          Tandai sebagai laporan prioritas
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.sectionTitle}>Lokasi & Bukti</Text>
      <Text style={styles.sectionSubtitle}>
        Isi lokasi kejadian, lalu tambahkan lampiran jika ada.
      </Text>

      <WilayahPicker onDesaChange={desaId => setIdDesa(desaId)} />

      <Input
        label="Alamat Lengkap / Patokan"
        placeholder="Contoh: RT 03 RW 02, dekat masjid"
        value={alamatLengkap}
        onChangeText={setAlamatLengkap}
        multiline
        numberOfLines={3}
      />

      <GradientCard padding="medium" style={styles.gpsCard}>
        <View style={styles.gpsHeader}>
          <Text style={styles.gpsTitle}>Koordinat GPS</Text>
          <Button
            title="Gunakan Lokasi Saat Ini"
            variant="primary"
            size="small"
            onPress={handleUseCurrentLocation}
          />
        </View>

        <View style={styles.inlineGrid}>
          <Input
            label="Latitude"
            value={latitude}
            onChangeText={setLatitude}
            placeholder="-6.200000"
            keyboardType="numeric"
            containerStyle={styles.flexOne}
          />
          <Input
            label="Longitude"
            value={longitude}
            onChangeText={setLongitude}
            placeholder="106.800000"
            keyboardType="numeric"
            containerStyle={styles.flexOne}
          />
        </View>

        {locationReady && lokasiInfo.timestamp ? (
          <Text style={styles.gpsInfoText}>
            Akurasi: {Math.round(lokasiInfo.accuracy || 0)} m •{' '}
            {lokasiInfo.timestamp}
          </Text>
        ) : (
          <Text style={styles.gpsInfoText}>
            Koordinat bisa diisi otomatis GPS atau manual.
          </Text>
        )}
      </GradientCard>

      <View style={styles.mediaSection}>
        <Text style={styles.inputLabel}>Lampiran Bukti</Text>

        <View style={styles.mediaActionsGrid}>
          <MediaActionButton
            icon="camera"
            label="Ambil Foto"
            color={Colors.status.info}
            onPress={handleTakePhoto}
          />
          <MediaActionButton
            icon="images"
            label="Pilih Foto"
            color={Colors.status.info}
            onPress={handlePickPhotoGallery}
            value={`${photos.length}/3`}
          />
          <MediaActionButton
            icon="videocam"
            label="Rekam Video"
            color={Colors.primary}
            onPress={handleTakeVideo}
          />
          <MediaActionButton
            icon="film"
            label="Pilih Video"
            color={Colors.primary}
            onPress={handlePickVideoGallery}
            value={video ? 'terisi' : 'kosong'}
          />
        </View>

        <View style={styles.attachmentList}>
          {photos.map((photo, idx) => (
            <View key={photo.fileName} style={styles.attachmentItem}>
              <View style={styles.attachmentLabelWrap}>
                <Icon name="image" size={16} color={Colors.status.info} />
                <Text style={styles.attachmentText}>
                  Foto {idx + 1}: {photo.fileName} (
                  {formatFileSize(photo.sizeBytes)})
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  setPhotos(prev => prev.filter((_, pIdx) => pIdx !== idx))
                }
              >
                <Icon
                  name="close-circle"
                  size={20}
                  color={Colors.status.error}
                />
              </TouchableOpacity>
            </View>
          ))}

          {video ? (
            <View style={styles.attachmentItem}>
              <View style={styles.attachmentLabelWrap}>
                <Icon name="videocam" size={16} color={Colors.accent.amber} />
                <Text style={styles.attachmentText}>
                  Video: {video.fileName} ({formatFileSize(video.sizeBytes)})
                </Text>
              </View>
              <TouchableOpacity onPress={() => setVideo(undefined)}>
                <Icon
                  name="close-circle"
                  size={20}
                  color={Colors.status.error}
                />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.sectionTitle}>Konfirmasi Laporan</Text>

      <GradientCard padding="large" style={{ marginBottom: Spacing.xl }}>
        <Text style={styles.summaryTitle}>{judul}</Text>
        <Text style={styles.summaryDesc}>{deskripsi}</Text>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Keparahan</Text>
            <Text style={styles.summaryValue}>{keparahan}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Prioritas</Text>
            <Text style={styles.summaryValue}>
              {isPrioritas ? 'Ya' : 'Tidak'}
            </Text>
          </View>
        </View>

        <View style={styles.summaryItemRow}>
          <Icon name="layers-outline" size={16} color={Colors.text.tertiary} />
          <Text style={styles.summaryValueLocation}>
            {kategoriOptions.find(item => item.id === idKategori)?.nama ||
              'Kategori belum dipilih'}
          </Text>
        </View>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Jumlah Korban</Text>
            <Text style={styles.summaryValue}>{jumlahKorban}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Rumah Rusak</Text>
            <Text style={styles.summaryValue}>{jumlahRumahRusak}</Text>
          </View>
        </View>

        <View style={styles.summaryItemRow}>
          <Icon name="location" size={16} color={Colors.text.tertiary} />
          <Text style={styles.summaryValueLocation}>{alamatLengkap}</Text>
        </View>

        <View style={styles.summaryItemRow}>
          <Icon name="navigate" size={16} color={Colors.text.tertiary} />
          <Text style={styles.summaryValueLocation}>
            {locationReady
              ? `${latitude}, ${longitude}`
              : 'Koordinat belum diisi'}
          </Text>
        </View>

        <View style={styles.summaryItemRow}>
          <Icon name="attach" size={16} color={Colors.text.tertiary} />
          <Text style={styles.summaryValueLocation}>
            {photos.length} foto, {video ? '1 video' : '0 video'}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.submitModeCard,
            kirimUntukVerifikasi && styles.submitModeCardActive,
          ]}
          activeOpacity={0.8}
          onPress={() => setKirimUntukVerifikasi(prev => !prev)}
        >
          <Icon
            name={kirimUntukVerifikasi ? 'checkmark-circle' : 'ellipse-outline'}
            size={18}
            color={
              kirimUntukVerifikasi
                ? Colors.status.success
                : Colors.text.tertiary
            }
          />
          <View style={styles.submitModeTextWrap}>
            <Text style={styles.submitModeTitle}>Kirim untuk Verifikasi</Text>
            <Text style={styles.submitModeDesc}>
              {kirimUntukVerifikasi
                ? 'Status laporan akan dikirim sebagai Menunggu Verifikasi.'
                : 'Status laporan akan disimpan sebagai Draft.'}
            </Text>
          </View>
        </TouchableOpacity>
      </GradientCard>

      <Text style={styles.warningText}>
        Pastikan seluruh informasi benar. Laporan palsu dapat dikenakan sanksi.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderProgressBar()}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      <View style={styles.footerRow}>
        <Button
          title="Kembali"
          variant="ghost"
          onPress={handlePrev}
          disabled={step === 1 || createMutation.isPending}
          style={styles.footerButtonMain}
        />
        {step < totalSteps ? (
          <Button
            title="Selanjutnya"
            variant="primary"
            onPress={handleNext}
            style={styles.footerButtonMain}
          />
        ) : (
          <Button
            title="Kirim Laporan"
            variant="success"
            loading={createMutation.isPending}
            onPress={handleSubmit}
            disabled={!locationReady || createMutation.isPending}
            style={styles.footerButtonMain}
            icon={
              <Icon
                name="send"
                size={16}
                color="#fff"
                style={styles.sendIcon}
              />
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  progressContainer: {
    padding: Layout.screenPadding.horizontal,
    backgroundColor: Colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  progressTrack: {
    height: 7,
    backgroundColor: Colors.background.input,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent.red,
  },
  progressText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    textAlign: 'right',
  },
  scrollContent: {
    padding: Layout.screenPadding.horizontal,
    paddingBottom: Spacing['4xl'],
  },
  stepContainer: {
    paddingVertical: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['2xl'],
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  sectionSubtitle: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.lg,
  },
  inputLabel: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.sm,
  },
  helperText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  errorHelperText: {
    color: Colors.status.error,
  },
  kategoriGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  kategoriOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border.default,
    backgroundColor: Colors.background.input,
  },
  kategoriOptionActive: {
    borderColor: Colors.status.info,
    backgroundColor: Colors.status.info + '15',
  },
  kategoriText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  kategoriTextActive: {
    fontFamily: Typography.fontFamily.bold,
    color: Colors.status.info,
  },
  keparahanGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  keparahanOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border.default,
    backgroundColor: Colors.background.input,
    gap: Spacing.sm,
  },
  keparahanIndicator: {
    width: 10,
    height: 10,
    borderRadius: BorderRadius.full,
  },
  keparahanText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  inlineGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  flexOne: {
    flex: 1,
  },
  priorityToggle: {
    marginTop: Spacing.md,
    backgroundColor: Colors.background.input,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  priorityToggleActive: {
    borderColor: Colors.accent.red,
    backgroundColor: `${Colors.accent.red}12`,
  },
  priorityText: {
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    fontSize: Typography.fontSize.sm,
  },
  priorityTextActive: {
    color: Colors.accent.red,
  },
  gpsCard: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  gpsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  gpsTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    flex: 1,
  },
  gpsInfoText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    marginTop: -Spacing.xs,
    marginBottom: Spacing.xs,
  },
  mediaSection: {
    marginTop: Spacing.md,
  },
  mediaActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  mediaActionButton: {
    width: '48%',
    borderWidth: 1,
    borderColor: Colors.border.light,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.secondary,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  mediaActionIcon: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaActionText: {
    fontFamily: Typography.fontFamily.semibold,
    color: Colors.text.primary,
    fontSize: Typography.fontSize.sm,
  },
  mediaActionValue: {
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.tertiary,
    fontSize: Typography.fontSize.xs,
  },
  attachmentList: {
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  attachmentItem: {
    borderWidth: 1,
    borderColor: Colors.border.light,
    backgroundColor: Colors.background.input,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  attachmentLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flex: 1,
  },
  attachmentText: {
    fontFamily: Typography.fontFamily.medium,
    color: Colors.text.secondary,
    fontSize: Typography.fontSize.xs,
    flex: 1,
  },
  summaryTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  summaryDesc: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: Spacing.xl,
    marginBottom: Spacing.md,
  },
  summaryItem: {
    flex: 1,
  },
  summaryLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginBottom: 2,
  },
  summaryValue: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  summaryItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    paddingTop: Spacing.md,
    marginTop: Spacing.xs,
  },
  summaryValueLocation: {
    flex: 1,
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    lineHeight: 20,
  },
  submitModeCard: {
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.background.input,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  submitModeCardActive: {
    borderColor: Colors.status.success,
    backgroundColor: Colors.status.success + '12',
  },
  submitModeTextWrap: {
    flex: 1,
    gap: 2,
  },
  submitModeTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
  },
  submitModeDesc: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    lineHeight: 18,
  },
  warningText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.accent.amber,
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
    lineHeight: 20,
  },
  footerRow: {
    flexDirection: 'row',
    padding: Layout.screenPadding.horizontal,
    backgroundColor: Colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    gap: Spacing.md,
  },
  footerButtonMain: {
    flex: 1,
  },
  sendIcon: {
    marginRight: Spacing.sm,
  },
});
