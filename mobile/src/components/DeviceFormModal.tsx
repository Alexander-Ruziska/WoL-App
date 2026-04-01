import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { Device, DeviceFormValues } from '../types/device';

type DeviceFormModalProps = {
  visible: boolean;
  device: Device | null;
  onClose: () => void;
  onSave: (values: DeviceFormValues) => Promise<void>;
};

const EMPTY_VALUES: DeviceFormValues = {
  name: '',
  macAddress: '',
  relayUrl: '',
  statusIp: '',
};

export const DeviceFormModal = ({ visible, device, onClose, onSave }: DeviceFormModalProps) => {
  const [values, setValues] = useState<DeviceFormValues>(EMPTY_VALUES);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!device) {
      setValues(EMPTY_VALUES);
      return;
    }

    setValues({
      name: device.name,
      macAddress: device.macAddress,
      relayUrl: device.relayUrl,
      statusIp: device.statusIp || '',
    });
  }, [device, visible]);

  const updateValue = (key: keyof DeviceFormValues, value: string) => {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      await onSave(values);
    } catch (error) {
      Alert.alert('Validation error', error instanceof Error ? error.message : 'Unable to save this device.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>{device ? 'Edit device' : 'Add device'}</Text>
            <Text style={styles.subtitle}>Provide the MAC address and the relay endpoint that accepts GET /wake?mac=...</Text>

            <Text style={styles.label}>Device name</Text>
            <TextInput
              value={values.name}
              onChangeText={(text) => updateValue('name', text)}
              placeholder="Gaming PC"
              placeholderTextColor="#9d8b77"
              style={styles.input}
            />

            <Text style={styles.label}>MAC address</Text>
            <TextInput
              value={values.macAddress}
              onChangeText={(text) => updateValue('macAddress', text)}
              placeholder="00:11:22:33:44:55"
              autoCapitalize="characters"
              placeholderTextColor="#9d8b77"
              style={styles.input}
            />

            <Text style={styles.label}>Relay URL</Text>
            <TextInput
              value={values.relayUrl}
              onChangeText={(text) => updateValue('relayUrl', text)}
              placeholder="http://192.168.1.2:3000/wake"
              autoCapitalize="none"
              placeholderTextColor="#9d8b77"
              style={styles.input}
            />

            <Text style={styles.label}>Status IP (optional)</Text>
            <TextInput
              value={values.statusIp}
              onChangeText={(text) => updateValue('statusIp', text)}
              placeholder="192.168.1.50"
              autoCapitalize="none"
              placeholderTextColor="#9d8b77"
              style={styles.input}
            />

            <View style={styles.actions}>
              <Pressable onPress={onClose} style={({ pressed }) => [styles.secondaryButton, pressed ? styles.buttonPressed : null]}>
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={() => void handleSave()} style={({ pressed }) => [styles.primaryButton, pressed ? styles.buttonPressed : null]}>
                <Text style={styles.primaryButtonText}>{isSaving ? 'Saving...' : 'Save'}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(17, 24, 39, 0.35)',
  },
  modalCard: {
    maxHeight: '88%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: '#fffaf1',
  },
  content: {
    padding: 22,
    paddingBottom: 34,
  },
  title: {
    color: '#233142',
    fontSize: 26,
    fontFamily: 'serif',
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 10,
    color: '#6b5846',
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    color: '#7d5f43',
    fontSize: 13,
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: 1,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eadcc7',
    backgroundColor: '#fffdf8',
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: '#243447',
    fontSize: 16,
  },
  actions: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1c0ab',
    alignItems: 'center',
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#d86a2f',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#5d4d3f',
    fontWeight: '700',
    fontSize: 15,
  },
  primaryButtonText: {
    color: '#fffaf1',
    fontWeight: '700',
    fontSize: 15,
  },
  buttonPressed: {
    opacity: 0.86,
  },
});