import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
} from 'react-native';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Loading from '../../components/common/Loading';
import Button from '../../components/common/Button';
import AppDialog from '../../components/common/AppDialog';
import LeafletMap from '../../components/maps/LeafletMap';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { useQuery } from '@tanstack/react-query';
import { laporanService } from '../../api';
import { RouteProp, useRoute } from '@react-navigation/native';
import { formatFullDate } from '../../utils';
import { WebView } from 'react-native-webview';
import { useUpdateLaporanStatus } from '../../hooks/useLaporan';
import { ApiError } from '../../types';
import { RootStackParamList } from '../../types/navigation';

const getDateValue = (source: Record<string, any>): string => {
  const candidates = [
    source.waktu_laporan,
    source.waktuLaporan,
    source.created_at,
    source.createdAt,
    source.updated_at,
    source.updatedAt,
    source.tanggal,
    source.waktu_kejadian,
  ];

  const validString = candidates.find(
    value => typeof value === 'string' && value.trim().length > 0,
  );

  return typeof validString === 'string' ? validString : '';
};

const formatDisplayDate = (dateValue: string): string => {
  if (!dateValue) {
    return '-';
  }

  const normalizedDate = dateValue.includes(' ')
    ? dateValue.replace(' ', 'T')
    : dateValue;

  const formattedNormalized = formatFullDate(normalizedDate);
  if (formattedNormalized !== '-') {
    return formattedNormalized;
  }

  return formatFullDate(dateValue);
};

const formatAddressHierarchy = (
  laporanSource?: Record<string, any>,
): string => {
  if (!laporanSource) {
    return '-';
  }

  const desa = laporanSource?.pelapor?.desa;
  const kecamatan = desa?.kecamatan;
  const kabupaten = kecamatan?.kabupaten;
  const provinsi = kabupaten?.provinsi;

  const parts = [
    desa?.nama,
    kecamatan?.nama,
    kabupaten?.nama,
    provinsi?.nama,
  ].filter((value): value is string => {
    return typeof value === 'string' && value.trim().length > 0;
  });

  return parts.length ? parts.join(', ') : '-';
};

const LaporanDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'LaporanDetail'>>();
  const { id: laporanId } = route.params;
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);
  const [isVideoVisible, setIsVideoVisible] = useState(false);
  const [failedImageUrls, setFailedImageUrls] = useState<string[]>([]);
  const [videoErrorMessage, setVideoErrorMessage] = useState<string | null>(
    null,
  );
  const [verifyDialogVisible, setVerifyDialogVisible] = useState(false);
  const [resultDialog, setResultDialog] = useState<{
    visible: boolean;
    title: string;
    message: string;
    variant: 'success' | 'error' | 'info';
  }>({
    visible: false,
    title: '',
    message: '',
    variant: 'info',
  });
  const updateStatusMutation = useUpdateLaporanStatus();

  const {
    data: detailLengkap,
    error: laporanError,
    isError: isLaporanError,
    isLoading: isLaporanLoading,
  } = useQuery({
    queryKey: ['warga-laporan-detail-lengkap', laporanId],
    queryFn: () => laporanService.getWargaLaporanDetailLengkap(laporanId),
    enabled: Number.isFinite(laporanId),
  });

  const isLoading = isLaporanLoading;

  if (isLoading) {
    return <Loading text="Memuat detail laporan..." fullScreen />;
  }

  if (isLaporanError) {
    const error = laporanError as ApiError | undefined;
    const message =
      error?.status === 401 || error?.code === 'UNAUTHORIZED'
        ? 'Sesi Anda tidak valid. Silakan login ulang.'
        : error?.status === 403 || error?.code === 'INSUFFICIENT_PERMISSIONS'
        ? 'Warga hanya dapat melihat detail laporan miliknya sendiri.'
        : error?.status === 404 || error?.code === 'RESOURCE_NOT_FOUND'
        ? 'Detail laporan tidak ditemukan.'
        : error?.message || 'Gagal memuat detail laporan.';

    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{message}</Text>
      </View>
    );
  }

  if (!detailLengkap?.detail_laporan) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Laporan tidak ditemukan</Text>
      </View>
    );
  }

  const laporanSource =
    (detailLengkap.detail_laporan as unknown as Record<string, any>) || {};
  const tindakLanjutItems = Array.isArray(detailLengkap.tindak_lanjut)
    ? detailLengkap.tindak_lanjut
    : [];
  const riwayatTindakanItems = Array.isArray(detailLengkap.riwayat_tindakan)
    ? detailLengkap.riwayat_tindakan
    : [];
  const tindakLanjutSource =
    (tindakLanjutItems[0] as Record<string, any> | undefined) || {};

  const judul =
    laporanSource.judul_laporan || laporanSource.judul || 'Tanpa judul';
  const createdAt = getDateValue(laporanSource);
  const pelaporNama =
    laporanSource.pelapor?.nama || laporanSource.warga?.nama || '-';
  const kategoriNama =
    laporanSource.kategori_bencana?.nama ||
    laporanSource.kategori?.nama_kategori ||
    '-';
  const lokasiUtama =
    laporanSource.administrative_area ||
    laporanSource.alamat_lengkap ||
    laporanSource.alamat ||
    '-';
  const desaNama =
    laporanSource.desa?.nama || laporanSource.pelapor?.desa?.nama;
  const kecamatanNama =
    laporanSource.desa?.kecamatan?.nama ||
    laporanSource.pelapor?.desa?.kecamatan?.nama;
  const kabupatenNama =
    laporanSource.desa?.kecamatan?.kabupaten?.nama ||
    laporanSource.pelapor?.desa?.kecamatan?.kabupaten?.nama;
  const provinsiNama =
    laporanSource.desa?.kecamatan?.kabupaten?.provinsi?.nama ||
    laporanSource.pelapor?.desa?.kecamatan?.kabupaten?.provinsi?.nama;
  const imageAttachments = [
    laporanSource.foto_bukti_1_url,
    laporanSource.foto_bukti_2_url,
    laporanSource.foto_bukti_3_url,
  ].filter((value): value is string => {
    return typeof value === 'string' && value.trim().length > 0;
  });
  const videoAttachment =
    typeof laporanSource.video_bukti_url === 'string' &&
    laporanSource.video_bukti_url.trim().length > 0
      ? laporanSource.video_bukti_url
      : null;
  const imageGallery = imageAttachments.filter(
    url => !failedImageUrls.includes(url),
  );
  const onImageLoadError = (url: string) => {
    setFailedImageUrls(prev => (prev.includes(url) ? prev : [...prev, url]));
  };
  const latitudeRaw = laporanSource.latitude;
  const longitudeRaw = laporanSource.longitude;
  const latitude =
    typeof latitudeRaw === 'number'
      ? latitudeRaw
      : typeof latitudeRaw === 'string'
      ? parseFloat(latitudeRaw)
      : NaN;
  const longitude =
    typeof longitudeRaw === 'number'
      ? longitudeRaw
      : typeof longitudeRaw === 'string'
      ? parseFloat(longitudeRaw)
      : NaN;
  const hasValidCoordinates =
    Number.isFinite(latitude) && Number.isFinite(longitude);
  const laporanStatus = laporanSource.status || '-';
  const canSubmitVerification = laporanStatus === 'Draft';
  const canEditLaporan = ![
    'Diverifikasi',
    'Diproses',
    'Selesai',
    'Ditolak',
  ].includes(laporanStatus);
  const petugasLabel = 'Petugas BPBD';
  const tindakLanjutStatus = tindakLanjutSource.status || '-';
  const tanggalTanggapan = tindakLanjutSource.tanggal_tanggapan || '';
  const laporanPriority = laporanSource.is_prioritas ? 'Prioritas' : 'Normal';
  const wilayahPelapor = formatAddressHierarchy(laporanSource);

  const handleSubmitVerification = () => {
    if (!canSubmitVerification) {
      return;
    }

    setVerifyDialogVisible(true);
  };

  const submitVerification = () => {
    setVerifyDialogVisible(false);
    updateStatusMutation.mutate(
      { id: laporanSource.id, status: 'Menunggu Verifikasi' },
      {
        onSuccess: () => {
          setResultDialog({
            visible: true,
            title: 'Berhasil',
            message:
              'Status laporan berhasil diubah menjadi Menunggu Verifikasi.',
            variant: 'success',
          });
        },
        onError: (error: unknown) => {
          const typedError = error as ApiError | undefined;
          const message =
            typedError?.errors?.status?.[0] ||
            typedError?.message ||
            'Gagal memperbarui status laporan.';
          setResultDialog({
            visible: true,
            title: 'Gagal',
            message,
            variant: 'error',
          });
        },
      },
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Badge */}
      <View style={styles.statusSection}>
        <Badge
          text={laporanStatus}
          variant={
            laporanStatus === 'Selesai'
              ? 'success'
              : laporanStatus === 'Diproses'
              ? 'info'
              : laporanStatus === 'Ditolak'
              ? 'error'
              : laporanStatus === 'Draft'
              ? 'gray'
              : 'warning'
          }
          size="large"
        />
        {Boolean(laporanSource.is_verified) && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedIcon}>✅</Text>
            <Text style={styles.verifiedText}>Terverifikasi</Text>
          </View>
        )}
      </View>

      {/* Main Info Card */}
      <Card elevation="small" padding="large">
        <Text style={styles.formalHeader}>Rincian Laporan</Text>
        <Text style={styles.title}>{judul}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Tanggal Laporan</Text>
          <Text style={styles.metaValue}>{formatDisplayDate(createdAt)}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Kategori Bencana</Text>
          <Text style={styles.metaValue}>{kategoriNama}</Text>
        </View>

        {(laporanSource.pelapor || laporanSource.warga) && (
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Nama Pelapor</Text>
            <Text style={styles.metaValue}>{pelaporNama}</Text>
          </View>
        )}

        {laporanSource.tingkat_keparahan && (
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Tingkat Keparahan</Text>
            <Text style={styles.metaValue}>
              {laporanSource.tingkat_keparahan}
            </Text>
          </View>
        )}

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Jumlah Dilihat</Text>
          <Text style={styles.metaValue}>
            {laporanSource.view_count ?? 0} kali
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Status Prioritas</Text>
          <Text style={styles.metaValue}>{laporanPriority}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Dampak Kejadian</Text>
          <Text style={styles.metaValue}>
            Korban: {laporanSource.jumlah_korban ?? 0}, Rumah Rusak:{' '}
            {laporanSource.jumlah_rumah_rusak ?? 0}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Status Tindak Lanjut</Text>
          <Text style={styles.metaValue}>{tindakLanjutStatus}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Tanggal Tanggapan</Text>
          <Text style={styles.metaValue}>
            {formatDisplayDate(tanggalTanggapan)}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Wilayah Pelapor</Text>
          <Text style={styles.metaValue}>{wilayahPelapor}</Text>
        </View>
      </Card>

      {/* Description Card */}
      <Card elevation="small" padding="large">
        <Text style={styles.sectionTitle}>Deskripsi</Text>
        <Text style={styles.description}>{laporanSource.deskripsi || '-'}</Text>
      </Card>

      {/* Location Card */}
      {hasValidCoordinates && (
        <Card elevation="small" padding="large">
          <Text style={styles.sectionTitle}>Lokasi Kejadian</Text>

          <View style={styles.mapContainer}>
            <LeafletMap latitude={latitude} longitude={longitude} />
          </View>

          <View style={styles.locationInfo}>
            <Text style={styles.locationIcon}>📍</Text>
            <View style={styles.locationDetails}>
              <Text style={styles.locationText}>{lokasiUtama}</Text>
              {desaNama ? (
                <Text style={styles.locationText}>Desa: {desaNama}</Text>
              ) : null}
              {kecamatanNama ? (
                <Text style={styles.locationText}>
                  Kecamatan: {kecamatanNama}
                </Text>
              ) : null}
              {kabupatenNama ? (
                <Text style={styles.locationText}>
                  Kabupaten/Kota: {kabupatenNama}
                </Text>
              ) : null}
              {provinsiNama ? (
                <Text style={styles.locationText}>
                  Provinsi: {provinsiNama}
                </Text>
              ) : null}
              <Text style={styles.locationText}>Latitude: {latitude}</Text>
              <Text style={styles.locationText}>Longitude: {longitude}</Text>
            </View>
          </View>
        </Card>
      )}

      {/* Lampiran Card */}
      {(imageAttachments.length > 0 || videoAttachment) && (
        <Card elevation="small" padding="large">
          <Text style={styles.sectionTitle}>Lampiran Bukti</Text>
          <Text style={styles.lampiranDescription}>
            Dokumen visual berikut merupakan bukti pendukung resmi dari laporan
            yang diajukan.
          </Text>

          {imageAttachments.length > 0 && (
            <View style={styles.galleryGrid}>
              {imageGallery.map((url, index) => (
                <TouchableOpacity
                  key={`${url}-${index}`}
                  style={styles.imageThumbWrap}
                  activeOpacity={0.8}
                  onPress={() => setActiveImageUrl(url)}
                >
                  <Image
                    source={{ uri: url }}
                    style={styles.imageThumb}
                    onError={() => onImageLoadError(url)}
                  />
                  <View style={styles.imageCaptionWrap}>
                    <Text style={styles.imageCaption}>
                      Foto Bukti {index + 1}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {imageAttachments.length > 0 && imageGallery.length === 0 && (
            <View style={styles.mediaErrorBox}>
              <Text style={styles.mediaErrorText}>
                Seluruh gambar bukti gagal dimuat pada aplikasi. Silakan periksa
                izin akses jaringan HTTP Android (cleartext) dan ketersediaan
                URL media.
              </Text>
            </View>
          )}

          {videoAttachment && (
            <TouchableOpacity
              style={styles.videoButton}
              activeOpacity={0.8}
              onPress={() => {
                setVideoErrorMessage(null);
                setIsVideoVisible(true);
              }}
            >
              <Text style={styles.videoButtonLabel}>Putar Video Bukti</Text>
            </TouchableOpacity>
          )}

          <View style={styles.photoContainer}>
            <Text style={styles.photoText}>
              Ketuk gambar untuk melihat ukuran penuh.
            </Text>
          </View>
        </Card>
      )}

      {/* Detail Tindak Lanjut Card */}
      <Card elevation="small" padding="large">
        <Text style={styles.sectionTitle}>Detail Tindak Lanjut</Text>
        {tindakLanjutItems.length > 0 ? (
          <>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Status</Text>
              <Text style={styles.metaValue}>{tindakLanjutStatus}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Tanggal Tanggapan</Text>
              <Text style={styles.metaValue}>
                {formatDisplayDate(tanggalTanggapan)}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Petugas</Text>
              <Text style={styles.metaValue}>{petugasLabel}</Text>
            </View>
          </>
        ) : (
          <Text style={styles.riwayatEmptyText}>
            Belum ada data tindak lanjut pada laporan ini.
          </Text>
        )}
      </Card>

      {/* Riwayat Tindakan Card */}
      <Card elevation="small" padding="large">
        <Text style={styles.sectionTitle}>Riwayat Tindakan Petugas</Text>
        {riwayatTindakanItems.length > 0 ? (
          riwayatTindakanItems.map((item, index) => (
            <View
              key={item.id}
              style={[
                styles.riwayatItem,
                index === riwayatTindakanItems.length - 1 &&
                  styles.riwayatItemLast,
              ]}
            >
              <View style={[styles.riwayatDot, styles.riwayatTindakanDot]} />
              <View style={styles.riwayatContent}>
                <Text style={styles.riwayatStatus}>Tindakan Petugas</Text>
                <Text style={styles.riwayatDate}>
                  {formatDisplayDate(item.waktu_tindakan || '')}
                </Text>
                <Text style={styles.riwayatCatatan}>
                  {item.keterangan || '-'}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.riwayatEmptyText}>
            Belum ada riwayat tindakan untuk laporan ini.
          </Text>
        )}
      </Card>

      {/* Action Buttons */}
      <Card elevation="small" padding="medium">
        {canSubmitVerification && (
          <Button
            title="Kirim untuk Verifikasi"
            onPress={handleSubmitVerification}
            loading={updateStatusMutation.isPending}
            variant="success"
            style={styles.actionButton}
          />
        )}
        {canEditLaporan && (
          <Button
            title="Edit Laporan"
            onPress={() => {
              Alert.alert('Info', 'Fitur edit akan diimplementasikan');
            }}
            variant="outline"
            style={styles.actionButton}
          />
        )}
      </Card>

      <View style={{ height: Spacing.xl }} />

      <Modal
        visible={!!activeImageUrl}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveImageUrl(null)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalCloseButton}
            onPress={() => setActiveImageUrl(null)}
          >
            <Text style={styles.modalCloseText}>Tutup</Text>
          </Pressable>
          {activeImageUrl ? (
            <Image
              source={{ uri: activeImageUrl }}
              style={styles.fullscreenImage}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>

      <Modal
        visible={isVideoVisible}
        animationType="slide"
        onRequestClose={() => setIsVideoVisible(false)}
      >
        <View style={styles.videoModalContainer}>
          <View style={styles.videoModalHeader}>
            <Text style={styles.videoModalTitle}>Video Bukti Laporan</Text>
            <Pressable onPress={() => setIsVideoVisible(false)}>
              <Text style={styles.videoModalClose}>Selesai</Text>
            </Pressable>
          </View>
          {videoAttachment ? (
            <>
              <WebView
                source={{ uri: videoAttachment }}
                allowsFullscreenVideo
                mediaPlaybackRequiresUserAction={false}
                mixedContentMode="always"
                originWhitelist={['*']}
                javaScriptEnabled
                domStorageEnabled
                onError={event => {
                  setVideoErrorMessage(
                    event.nativeEvent.description ||
                      'Video gagal dimuat di aplikasi.',
                  );
                }}
                onHttpError={event => {
                  setVideoErrorMessage(
                    `Permintaan video gagal (HTTP ${event.nativeEvent.statusCode}).`,
                  );
                }}
              />
              {videoErrorMessage ? (
                <View style={styles.mediaErrorBox}>
                  <Text style={styles.mediaErrorText}>{videoErrorMessage}</Text>
                </View>
              ) : null}
            </>
          ) : (
            <View style={styles.videoEmptyState}>
              <Text style={styles.errorText}>Video tidak tersedia</Text>
            </View>
          )}
        </View>
      </Modal>

      <AppDialog
        visible={verifyDialogVisible}
        title="Kirim Verifikasi"
        message="Ubah status laporan menjadi Menunggu Verifikasi?"
        variant="warning"
        confirmText="Kirim"
        cancelText="Batal"
        showCancel
        onConfirm={submitVerification}
        onCancel={() => setVerifyDialogVisible(false)}
      />

      <AppDialog
        visible={resultDialog.visible}
        title={resultDialog.title}
        message={resultDialog.message}
        variant={resultDialog.variant}
        confirmText="Tutup"
        onConfirm={() =>
          setResultDialog(prev => ({
            ...prev,
            visible: false,
          }))
        }
        onCancel={() =>
          setResultDialog(prev => ({
            ...prev,
            visible: false,
          }))
        }
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  content: {
    padding: Spacing.lg,
  },
  statusSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.status.success + '30',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  verifiedIcon: {
    fontSize: 16,
    marginRight: Spacing.xs,
  },
  verifiedText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.status.success,
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  formalHeader: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  metaLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    width: '42%',
  },
  metaValue: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    flex: 1,
    textAlign: 'right',
    lineHeight: 20,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  description: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    lineHeight: 24,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  mapContainer: {
    height: 220,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  locationDetails: {
    flex: 1,
  },
  locationText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  photoContainer: {
    backgroundColor: Colors.background.tertiary,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  photoText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
  lampiranDescription: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  galleryGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  imageThumbWrap: {
    width: '31%',
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border.light,
    backgroundColor: Colors.background.secondary,
  },
  imageThumb: {
    width: '100%',
    height: 90,
    backgroundColor: Colors.background.tertiary,
  },
  imageCaptionWrap: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.xs,
  },
  imageCaption: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  videoButton: {
    marginTop: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
  },
  videoButtonLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.overlay.dark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseButton: {
    position: 'absolute',
    top: Spacing['2xl'],
    right: Spacing.lg,
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    zIndex: 2,
  },
  modalCloseText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
  },
  fullscreenImage: {
    width: '94%',
    height: '80%',
  },
  videoModalContainer: {
    flex: 1,
    backgroundColor: Colors.background.secondary,
  },
  videoModalHeader: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  videoModalTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  videoModalClose: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
  },
  videoEmptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaErrorBox: {
    marginTop: Spacing.md,
    backgroundColor: Colors.status.error + '14',
    borderWidth: 1,
    borderColor: Colors.status.error + '30',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
  },
  mediaErrorText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.error,
    lineHeight: 18,
  },
  riwayatItem: {
    flexDirection: 'row',
    paddingBottom: Spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: Colors.border.light,
    paddingLeft: Spacing.md,
    marginLeft: Spacing.sm,
  },
  riwayatItemLast: {
    paddingBottom: 0,
    borderLeftColor: 'transparent',
  },
  riwayatDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    position: 'absolute',
    left: -7,
    top: 4,
  },
  riwayatTindakanDot: {
    backgroundColor: Colors.status.info,
  },
  riwayatContent: {
    flex: 1,
  },
  riwayatStatus: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  riwayatDate: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    marginBottom: Spacing.xs,
  },
  riwayatCatatan: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontStyle: 'italic',
  },
  riwayatEmptyText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    lineHeight: 20,
  },
  riwayatErrorText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.error,
    lineHeight: 20,
  },
  actionButton: {
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.secondary,
    textAlign: 'center',
    padding: Spacing.xl,
  },
});

export default LaporanDetailScreen;
