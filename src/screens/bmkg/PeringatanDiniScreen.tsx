import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Linking,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { Colors, Typography, Spacing, Layout, BorderRadius } from '../../theme';
import { usePeringatanDini } from '../../hooks/useBMKG';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import Icon from 'react-native-vector-icons/Ionicons';
import { PeringatanDiniAlert } from '../../types';
import { TouchableOpacity } from 'react-native';

export const PeringatanDiniScreen = () => {
  const { data, isLoading, isError, refetch, isRefetching } =
    usePeringatanDini();
  const [selectedAlert, setSelectedAlert] =
    React.useState<PeringatanDiniAlert | null>(null);

  const handleOpenLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error('Failed to open URL', error);
    }
  };

  const renderAlert = ({ item }: { item: PeringatanDiniAlert }) => {
    // Basic severity detection based on description text
    const descLower = item.description.toLowerCase();
    let severityColor: string = Colors.status.info;
    let iconName = 'information-circle';

    if (descLower.includes('siaga') || descLower.includes('waspada')) {
      severityColor = Colors.accent.amber;
      iconName = 'warning';
    } else if (descLower.includes('awas') || descLower.includes('bahaya')) {
      severityColor = Colors.accent.red;
      iconName = 'alert-circle';
    }

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() => handleOpenLink(item.link)}
      >
        <View style={styles.cardHeader}>
          <Icon name={iconName} size={24} color={severityColor} />
          <Text style={styles.dateText}>{item.pubDate}</Text>
        </View>

        <Text style={styles.titleText}>{item.title}</Text>

        <View style={styles.cardFooter}>
          <Text style={styles.descText}>
            {item.description.replace(/<[^>]*>?/gm, '')}
          </Text>
        </View>

        <View style={styles.linkContainer}>
          <Text
            style={styles.linkText}
            onPress={() => {
              setSelectedAlert(item);
            }}
          >
            Lihat Detail
          </Text>
          <Text style={styles.linkSeparator}>•</Text>
          <Text style={styles.linkText}>Buka Sumber</Text>
          <Icon name="arrow-forward" size={14} color={Colors.primaryLight} />
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={{ padding: Layout.screenPadding.horizontal }}>
          <SkeletonLoader height={150} style={{ marginBottom: Spacing.md }} />
          <SkeletonLoader height={150} style={{ marginBottom: Spacing.md }} />
          <SkeletonLoader height={150} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon
          name="thunderstorm-outline"
          size={28}
          color={Colors.accent.amber}
        />
        <View style={{ marginLeft: Spacing.md }}>
          <Text style={styles.headerTitle}>Peringatan Dini</Text>
          <Text style={styles.headerSubtitle}>
            Update: {data?.updated_at || 'Tidak diketahui'}
          </Text>
        </View>
      </View>

      <FlatList
        data={data?.alerts || []}
        keyExtractor={(item, index) => `${item.link}-${index}`}
        renderItem={renderAlert}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[Colors.accent.red]}
            tintColor={Colors.accent.red}
          />
        }
        ListEmptyComponent={
          !isError ? (
            <EmptyState
              icon="checkmark-circle-outline"
              title="Aman Terkendali"
              message="Saat ini tidak ada peringatan dini cuaca dari BMKG untuk provinsi Anda."
            />
          ) : (
            <EmptyState
              icon="warning-outline"
              title="Gagal Memuat"
              message="Terjadi kesalahan saat memuat data peringatan dini. Coba lagi nanti."
            />
          )
        }
      />

      <Modal
        visible={!!selectedAlert}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedAlert(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detail Peringatan Dini</Text>
              <Pressable onPress={() => setSelectedAlert(null)}>
                <Text style={styles.modalClose}>Tutup</Text>
              </Pressable>
            </View>

            {selectedAlert ? (
              <ScrollView contentContainerStyle={styles.modalContent}>
                <Text style={styles.modalFieldLabel}>Judul</Text>
                <Text style={styles.modalFieldValue}>
                  {selectedAlert.title}
                </Text>

                <Text style={styles.modalFieldLabel}>Waktu Publikasi</Text>
                <Text style={styles.modalFieldValue}>
                  {selectedAlert.pubDate}
                </Text>

                <Text style={styles.modalFieldLabel}>Author</Text>
                <Text style={styles.modalFieldValue}>
                  {selectedAlert.author}
                </Text>

                <Text style={styles.modalFieldLabel}>Last Build Date</Text>
                <Text style={styles.modalFieldValue}>
                  {selectedAlert.lastBuildDate}
                </Text>

                <Text style={styles.modalFieldLabel}>Deskripsi Lengkap</Text>
                <Text style={styles.modalFieldValue}>
                  {selectedAlert.description.replace(/<[^>]*>?/gm, '')}
                </Text>

                <TouchableOpacity
                  style={styles.sourceButton}
                  onPress={() => handleOpenLink(selectedAlert.link)}
                >
                  <Text style={styles.sourceButtonText}>Buka Sumber BMKG</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding.horizontal,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  headerTitle: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
    color: Colors.text.primary,
  },
  headerSubtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  listContainer: {
    padding: Layout.screenPadding.horizontal,
    paddingBottom: Layout.screenPadding.vertical * 2,
  },
  card: {
    backgroundColor: Colors.background.secondary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent.amber,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  dateText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
  titleText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    lineHeight: 22,
  },
  cardFooter: {
    marginTop: Spacing.xs,
  },
  descText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
    gap: Spacing.xs,
  },
  linkText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.primaryLight,
  },
  linkSeparator: {
    color: Colors.text.tertiary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay.dark,
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '85%',
    backgroundColor: Colors.background.secondary,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Layout.screenPadding.horizontal,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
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
  modalContent: {
    padding: Layout.screenPadding.horizontal,
    paddingBottom: Spacing['4xl'],
  },
  modalFieldLabel: {
    marginTop: Spacing.md,
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
  modalFieldValue: {
    marginTop: 2,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    lineHeight: 21,
  },
  sourceButton: {
    marginTop: Spacing.lg,
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  sourceButtonText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
  },
});

export default PeringatanDiniScreen;
