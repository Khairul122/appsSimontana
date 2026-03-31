import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import {
  useProvinsi,
  useKabupaten,
  useKecamatan,
  useDesa,
} from '../../hooks/useWilayah';

interface Wilayah {
  id: number;
  nama: string;
  kode_wilayah?: string;
  kode_adm4?: string;
}

interface PickerOptionProps {
  label: string;
  value: Wilayah | null;
  placeholder: string;
  onPress: () => void;
  disabled?: boolean;
}

const PickerOption: React.FC<PickerOptionProps> = ({
  label,
  value,
  placeholder,
  onPress,
  disabled,
}) => (
  <View style={styles.pickerContainer}>
    <Text style={styles.pickerLabel}>{label}</Text>
    <TouchableOpacity
      style={[styles.pickerButton, disabled && styles.pickerButtonDisabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.pickerValue, !value && styles.pickerPlaceholder]}>
        {value ? value.nama : placeholder}
      </Text>
      <Icon
        name="chevron-down"
        size={20}
        color={disabled ? Colors.text.tertiary : Colors.text.secondary}
      />
    </TouchableOpacity>
  </View>
);

interface WilayahPickerProps {
  onDesaChange: (desaId: number, name: string, wilayahCode?: string) => void;
  defaultWilayah?: {
    provinsi?: Wilayah;
    kabupaten?: Wilayah;
    kecamatan?: Wilayah;
    desa?: Wilayah;
  };
}

export const WilayahPicker: React.FC<WilayahPickerProps> = ({
  onDesaChange,
  defaultWilayah,
}) => {
  const [provinsi, setProvinsi] = useState<Wilayah | null>(
    defaultWilayah?.provinsi || null,
  );
  const [kabupaten, setKabupaten] = useState<Wilayah | null>(
    defaultWilayah?.kabupaten || null,
  );
  const [kecamatan, setKecamatan] = useState<Wilayah | null>(
    defaultWilayah?.kecamatan || null,
  );
  const [desa, setDesa] = useState<Wilayah | null>(
    defaultWilayah?.desa || null,
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [activePicker, setActivePicker] = useState<
    'provinsi' | 'kabupaten' | 'kecamatan' | 'desa' | null
  >(null);

  const { data: provinsis, isLoading: loadProv } = useProvinsi();
  const { data: kabupatens, isLoading: loadKab } = useKabupaten(
    provinsi?.id || null,
  );
  const { data: kecamatans, isLoading: loadKec } = useKecamatan(
    kabupaten?.id || null,
  );
  const { data: desas, isLoading: loadDesa } = useDesa(kecamatan?.id || null);

  const handleOpenPicker = (
    picker: 'provinsi' | 'kabupaten' | 'kecamatan' | 'desa',
  ) => {
    setActivePicker(picker);
    setModalVisible(true);
  };

  const handleSelect = (item: Wilayah) => {
    switch (activePicker) {
      case 'provinsi':
        setProvinsi(item);
        setKabupaten(null);
        setKecamatan(null);
        setDesa(null);
        break;
      case 'kabupaten':
        setKabupaten(item);
        setKecamatan(null);
        setDesa(null);
        break;
      case 'kecamatan':
        setKecamatan(item);
        setDesa(null);
        break;
      case 'desa':
        setDesa(item);
        onDesaChange(
          item.id,
          item.nama,
          item.kode_adm4 || item.id.toString() || item.kode_wilayah,
        );
        break;
    }
    setModalVisible(false);
    setActivePicker(null);
  };

  const getActiveData = () => {
    switch (activePicker) {
      case 'provinsi':
        return {
          data: provinsis || [],
          loading: loadProv,
          title: 'Pilih Provinsi',
        };
      case 'kabupaten':
        return {
          data: kabupatens || [],
          loading: loadKab,
          title: 'Pilih Kabupaten/Kota',
        };
      case 'kecamatan':
        return {
          data: kecamatans || [],
          loading: loadKec,
          title: 'Pilih Kecamatan',
        };
      case 'desa':
        return {
          data: desas || [],
          loading: loadDesa,
          title: 'Pilih Desa/Kelurahan',
        };
      default:
        return { data: [], loading: false, title: '' };
    }
  };

  const currentSettings = getActiveData();

  return (
    <View style={styles.container}>
      <PickerOption
        label="Provinsi"
        value={provinsi}
        placeholder="Pilih Provinsi"
        onPress={() => handleOpenPicker('provinsi')}
      />
      <PickerOption
        label="Kabupaten/Kota"
        value={kabupaten}
        placeholder="Pilih Kabupaten/Kota"
        onPress={() => handleOpenPicker('kabupaten')}
        disabled={!provinsi}
      />
      <PickerOption
        label="Kecamatan"
        value={kecamatan}
        placeholder="Pilih Kecamatan"
        onPress={() => handleOpenPicker('kecamatan')}
        disabled={!kabupaten}
      />
      <PickerOption
        label="Desa/Kelurahan"
        value={desa}
        placeholder="Pilih Desa/Kelurahan"
        onPress={() => handleOpenPicker('desa')}
        disabled={!kecamatan}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentSettings.title}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close" size={24} color={Colors.text.primary} />
              </TouchableOpacity>
            </View>

            {currentSettings.loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primaryLight} />
              </View>
            ) : (
              <FlatList
                data={currentSettings.data}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => handleSelect(item)}
                  >
                    <Text style={styles.modalItemText}>{item.nama}</Text>
                  </TouchableOpacity>
                )}
                contentContainerStyle={{ paddingBottom: Spacing.xl }}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  pickerContainer: {
    marginBottom: Spacing.md,
  },
  pickerLabel: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.background.input,
    borderWidth: 1,
    borderColor: Colors.border.light,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 52,
  },
  pickerButtonDisabled: {
    opacity: 0.5,
  },
  pickerValue: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  pickerPlaceholder: {
    color: Colors.text.tertiary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay.dark,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background.secondary,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '70%',
    padding: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.light,
  },
  modalTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
  },
  modalItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.dark,
  },
  modalItemText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
  },
  loadingContainer: {
    padding: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
