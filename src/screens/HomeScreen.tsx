import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Animated,
  Alert,
  Modal,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../theme';
import { useAuth } from '../context/AuthContext';
import { useGempaTerbaru, usePeringatanDini } from '../hooks/useBMKG';
import { GradientCard } from '../components/common/GradientCard';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { MagnitudeIndicator } from '../components/common/MagnitudeIndicator';
import Icon from 'react-native-vector-icons/Ionicons';

type QuickActionProps = {
  icon: string;
  label: string;
  color: string;
  onPress: () => void;
};

type EmergencyContact = {
  region: string;
  agency: string;
  number: string;
};

const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    region: 'DKI Jakarta',
    agency: 'Jakarta Siaga (termasuk BPBD)',
    number: '112',
  },
  {
    region: 'Sumatera Barat',
    agency: 'BPBD Provinsi Sumatera Barat',
    number: '(0751) 890721',
  },
  {
    region: 'Sumatera Barat',
    agency: 'BPBD Kota Padang',
    number: '(0751) 778775',
  },
  {
    region: 'Sumatera Barat',
    agency: 'BPBD Kota Padang (WhatsApp)',
    number: '0858-9152-2181',
  },
  {
    region: 'Sumatera Barat',
    agency: 'BPBD Padang Pariaman',
    number: '0811-6662-114',
  },
  {
    region: 'Sumatera Barat',
    agency: 'BPBD Pesisir Selatan',
    number: '0852-6938-0950',
  },
  { region: 'Aceh', agency: 'BPBD Provinsi Aceh', number: '(0651) 34783' },
  {
    region: 'Aceh',
    agency: 'BPBD Kota Banda Aceh (WhatsApp)',
    number: '0822-7670-5800',
  },
  { region: 'Aceh', agency: 'BPBD Aceh Besar', number: '0811-6713-113' },
  { region: 'Aceh', agency: 'BPBD Lhokseumawe', number: '0851-0500-4113' },
  { region: 'Jawa Timur', agency: 'BPBD Banyuwangi', number: '(0333) 415567' },
  { region: 'Jawa Timur', agency: 'BPBD Bojonegoro', number: '(0353) 887811' },
  {
    region: 'Jawa Timur',
    agency: 'BPBD Bojonegoro (WhatsApp)',
    number: '0811-3356-444',
  },
  { region: 'Jawa Timur', agency: 'BPBD Jember', number: '(0331) 321111' },
  {
    region: 'Jawa Timur',
    agency: 'BPBD Jember (WhatsApp)',
    number: '0812-5970-1797',
  },
  { region: 'Jawa Timur', agency: 'BPBD Gresik', number: '(031) 3952819' },
  {
    region: 'Jawa Timur',
    agency: 'BPBD Gresik (WhatsApp)',
    number: '0813-9150-7212',
  },
  {
    region: 'Sumatera Utara',
    agency: 'BPBD Provinsi Sumut',
    number: '0811-6221-733',
  },
  {
    region: 'Sumatera Utara',
    agency: 'BPBD Kota Medan',
    number: '0813-7080-0880',
  },
  {
    region: 'Sumatera Utara',
    agency: 'BPBD Deli Serdang',
    number: '0811-6782-022',
  },
  {
    region: 'Nusa Tenggara Barat (NTB)',
    agency: 'BPBD Provinsi NTB',
    number: '(0370) 646972',
  },
  {
    region: 'Nusa Tenggara Barat (NTB)',
    agency: 'BPBD Kota Mataram (WhatsApp)',
    number: '0896-2045-5712',
  },
  {
    region: 'Nusa Tenggara Barat (NTB)',
    agency: 'BPBD Lombok Barat',
    number: '0819-0732-5300',
  },
];

const QuickAction: React.FC<QuickActionProps> = ({
  icon,
  label,
  color,
  onPress,
}) => (
  <TouchableOpacity
    style={styles.actionItem}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View
      style={[styles.actionIconContainer, { backgroundColor: `${color}20` }]}
    >
      <Icon name={icon} size={28} color={color} />
    </View>
    <Text style={styles.actionLabel}>{label}</Text>
  </TouchableOpacity>
);

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const [isEmergencyModalVisible, setIsEmergencyModalVisible] =
    React.useState(false);
  const groupedEmergencyContacts = React.useMemo(() => {
    return EMERGENCY_CONTACTS.reduce<Record<string, EmergencyContact[]>>(
      (acc, item) => {
        if (!acc[item.region]) {
          acc[item.region] = [];
        }
        acc[item.region].push(item);
        return acc;
      },
      {},
    );
  }, []);

  const {
    data: gempaData,
    isLoading: loadGempa,
    refetch: refetchGempa,
    isRefetching: refetchingGempa,
  } = useGempaTerbaru();

  const {
    data: peringatanData,
    isLoading: loadPeringatan,
    refetch: refetchPeringatan,
    isRefetching: refetchingPeringatan,
  } = usePeringatanDini();

  const isRefreshing = refetchingGempa || refetchingPeringatan;

  const onRefresh = React.useCallback(() => {
    refetchGempa();
    refetchPeringatan();
  }, [refetchGempa, refetchPeringatan]);

  const handleCopyNumber = (number: string) => {
    Clipboard.setString(number);
    Alert.alert('Nomor Disalin', `${number} berhasil disalin.`);
  };

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    );
    pulseLoop.start();

    return () => {
      pulseLoop.stop();
    };
  }, [pulseAnim]);

  const animatedBannerStyle = {
    transform: [{ scale: pulseAnim }],
  };

  const renderHeader = () => (
    <GradientCard variant="hero" padding="large" style={styles.headerCard}>
      <View style={styles.headerContent}>
        <View>
          <Text style={styles.greetingText}>Selamat datang,</Text>
          <Text style={styles.userName}>{user?.nama || 'Pengguna'}</Text>
          <View style={styles.locationBadge}>
            <Icon name="location" size={12} color={Colors.text.primary} />
            <Text style={styles.locationText}>Provinsi Aceh</Text>
          </View>
        </View>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>
            {user?.nama?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>
      </View>
    </GradientCard>
  );

  const renderEmergencyBanner = () => {
    if (!gempaData) return null;
    const source = gempaData as unknown as Record<string, unknown>;
    const magnitudeRaw = source.magnitude ?? source.Magnitude;
    const wilayahRaw = source.wilayah ?? source.Wilayah;
    const mag = parseFloat(
      typeof magnitudeRaw === 'string' ? magnitudeRaw : '0',
    );
    const wilayah =
      typeof wilayahRaw === 'string' ? wilayahRaw : 'wilayah tidak diketahui';

    if (mag >= 5.0) {
      return (
        <Animated.View
          style={[styles.emergencyBanner, animatedBannerStyle]}
          pointerEvents="none"
        >
          <Icon name="warning" size={24} color={Colors.text.primary} />
          <View style={styles.emergencyTextContainer}>
            <Text style={styles.emergencyTitle}>PENGUMUMAN DARURAT</Text>
            <Text style={styles.emergencyDesc}>
              Gempa M{mag} terjadi di {wilayah}. Harap waspada gempa susulan!
            </Text>
          </View>
        </Animated.View>
      );
    }
    return null;
  };

  const gempaSource = gempaData as unknown as
    | Record<string, unknown>
    | undefined;
  const magnitudeText =
    typeof gempaSource?.magnitude === 'string'
      ? gempaSource.magnitude
      : typeof gempaSource?.Magnitude === 'string'
      ? gempaSource.Magnitude
      : '0';
  const tanggalText =
    typeof gempaSource?.tanggal === 'string'
      ? gempaSource.tanggal
      : typeof gempaSource?.Tanggal === 'string'
      ? gempaSource.Tanggal
      : '-';
  const jamText =
    typeof gempaSource?.jam === 'string'
      ? gempaSource.jam
      : typeof gempaSource?.Jam === 'string'
      ? gempaSource.Jam
      : '-';
  const wilayahText =
    typeof gempaSource?.wilayah === 'string'
      ? gempaSource.wilayah
      : typeof gempaSource?.Wilayah === 'string'
      ? gempaSource.Wilayah
      : 'Wilayah tidak diketahui';
  const kedalamanText =
    typeof gempaSource?.kedalaman === 'string'
      ? gempaSource.kedalaman
      : typeof gempaSource?.Kedalaman === 'string'
      ? gempaSource.Kedalaman
      : '-';
  const potensiText =
    typeof gempaSource?.potensi === 'string'
      ? gempaSource.potensi
      : typeof gempaSource?.Potensi === 'string'
      ? gempaSource.Potensi
      : '';
  const isPotensiAman = potensiText.toLowerCase().includes('tidak');
  const potensiLabel = potensiText || 'Potensi belum tersedia';
  const peringatanItems = Array.isArray(peringatanData?.alerts)
    ? peringatanData.alerts
    : [];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          colors={[Colors.accent.red]}
          tintColor={Colors.accent.red}
        />
      }
    >
      {renderHeader()}

      <View style={styles.content}>
        {renderEmergencyBanner()}

        <View style={styles.quickActionsContainer}>
          <QuickAction
            icon="call"
            label="Darurat"
            color={Colors.accent.red}
            onPress={() => setIsEmergencyModalVisible(true)}
          />
          <QuickAction
            icon="add-circle"
            label="Lapor"
            color={Colors.accent.safe}
            onPress={() => navigation.navigate('LaporanForm')}
          />
          <QuickAction
            icon="pulse"
            label="Gempa"
            color={Colors.accent.amber}
            onPress={() => navigation.navigate('Gempa')}
          />
          <QuickAction
            icon="partly-sunny"
            label="Cuaca"
            color={Colors.status.info}
            onPress={() => navigation.navigate('Cuaca')}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Info Gempa Terbaru</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Gempa')}>
            <Text style={styles.seeAllText}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        {loadGempa ? (
          <SkeletonLoader height={120} borderRadius={BorderRadius.lg} />
        ) : gempaData ? (
          <View style={styles.gempaCard}>
            <View style={styles.gempaRow}>
              <MagnitudeIndicator
                magnitude={parseFloat(magnitudeText)}
                size={60}
              />
              <View style={styles.gempaInfo}>
                <Text style={styles.gempaDate}>
                  {tanggalText} {jamText}
                </Text>
                <Text style={styles.gempaWilayah} numberOfLines={2}>
                  {wilayahText}
                </Text>
                <View style={styles.gempaDetails}>
                  <Text style={styles.gempaDetailText}>
                    Kedalaman: {kedalamanText}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.potensiContainer}>
              <Icon
                name={isPotensiAman ? 'checkmark-circle' : 'warning'}
                size={16}
                color={isPotensiAman ? Colors.accent.safe : Colors.accent.red}
              />
              <Text
                style={[
                  styles.potensiText,
                  {
                    color: isPotensiAman
                      ? Colors.accent.safe
                      : Colors.accent.red,
                  },
                ]}
              >
                {potensiLabel}
              </Text>
            </View>
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Peringatan Dini Cuaca</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('PeringatanDini')}
          >
            <Text style={styles.seeAllText}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        {loadPeringatan ? (
          <SkeletonLoader height={100} borderRadius={BorderRadius.lg} />
        ) : peringatanItems.length > 0 ? (
          peringatanItems.map((alertItem, index) => (
            <View
              key={`${alertItem.link}-${index}`}
              style={[
                styles.warningCard,
                index !== peringatanItems.length - 1 &&
                  styles.warningCardSpacing,
              ]}
            >
              <View style={styles.warningHeader}>
                <Icon name="warning" size={20} color={Colors.accent.amber} />
                <Text style={styles.warningDate}>{alertItem.pubDate}</Text>
              </View>
              <Text style={styles.warningTitle}>{alertItem.title}</Text>
              <Text style={styles.warningAuthor}>{alertItem.author}</Text>
              <Text style={styles.warningDesc} numberOfLines={4}>
                {alertItem.description.replace(/<[^>]*>?/gm, '')}
              </Text>
              <TouchableOpacity
                style={styles.warningLinkButton}
                onPress={() => Linking.openURL(alertItem.link)}
              >
                <Text style={styles.warningLinkText}>Buka Link BMKG</Text>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <View style={styles.safeCard}>
            <Icon
              name="checkmark-circle"
              size={24}
              color={Colors.accent.safe}
            />
            <Text style={styles.safeText}>Kondisi cuaca aman terkendali</Text>
          </View>
        )}
      </View>

      <Modal
        visible={isEmergencyModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsEmergencyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nomor Darurat BPBD</Text>
              <TouchableOpacity
                onPress={() => setIsEmergencyModalVisible(false)}
              >
                <Text style={styles.modalClose}>Tutup</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {Object.entries(groupedEmergencyContacts).map(
                ([region, contacts]) => (
                  <View key={region} style={styles.contactGroup}>
                    <Text style={styles.contactGroupTitle}>{region}</Text>
                    {contacts.map((item, index) => (
                      <View
                        key={`${item.region}-${item.agency}-${index}`}
                        style={styles.contactItem}
                      >
                        <Text style={styles.contactAgency}>{item.agency}</Text>
                        <View style={styles.contactNumberRow}>
                          <Text style={styles.contactNumber}>
                            {item.number}
                          </Text>
                          <TouchableOpacity
                            style={styles.copyButton}
                            onPress={() => handleCopyNumber(item.number)}
                          >
                            <Text style={styles.copyButtonText}>Salin</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                ),
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  headerCard: {
    borderBottomLeftRadius: BorderRadius['2xl'],
    borderBottomRightRadius: BorderRadius['2xl'],
    borderRadius: 0,
    paddingTop: Spacing['4xl'],
    paddingBottom: Spacing.xl,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
  },
  greetingText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  userName: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize['2xl'],
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
    gap: Spacing.xs,
  },
  locationText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.primary,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.border.focus,
  },
  avatarText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
  },
  content: {
    padding: Layout.screenPadding.horizontal,
    paddingBottom: Spacing['4xl'],
  },
  emergencyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accent.red,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    elevation: 8,
    shadowColor: Colors.accent.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  emergencyTextContainer: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  emergencyTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  emergencyDesc: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.primary,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  actionItem: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  actionIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    marginTop: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  seeAllText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.primaryLight,
  },
  gempaCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  gempaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  gempaInfo: {
    flex: 1,
  },
  gempaDate: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    marginBottom: 2,
  },
  gempaWilayah: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    lineHeight: 22,
  },
  gempaDetails: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  gempaDetailText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
  potensiContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    gap: Spacing.xs,
  },
  potensiText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    flex: 1,
    flexWrap: 'wrap',
    lineHeight: 20,
  },
  warningCard: {
    backgroundColor: Colors.accent.amber + '15',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent.amber,
  },
  warningCardSpacing: {
    marginBottom: Spacing.md,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  warningTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  warningAuthor: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginBottom: Spacing.xs,
  },
  warningDate: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.accent.amber,
  },
  warningDesc: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  warningLinkButton: {
    marginTop: Spacing.md,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
  },
  warningLinkText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.inverse,
  },
  safeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  safeText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay.dark,
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '84%',
    backgroundColor: Colors.background.secondary,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Layout.screenPadding.horizontal,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  modalClose: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
  },
  contactGroup: {
    marginBottom: Spacing.sm,
  },
  contactGroupTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.base,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  contactItem: {
    borderWidth: 1,
    borderColor: Colors.border.light,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.background.primary,
  },
  contactAgency: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  contactNumberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  contactNumber: {
    flex: 1,
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  copyButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  copyButtonText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.inverse,
  },
});
