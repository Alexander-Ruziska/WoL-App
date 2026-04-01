import { StatusBar } from 'expo-status-bar';
import * as QuickActions from 'expo-quick-actions';
import { useQuickActionCallback } from 'expo-quick-actions/hooks';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DeviceCard } from './src/components/DeviceCard';
import { DeviceFormModal } from './src/components/DeviceFormModal';
import { useDevices } from './src/hooks/useDevices';
import { wakeDeviceThroughRelay } from './src/services/wakeClient';
import type { Device, DeviceFormValues } from './src/types/device';

type WakeState = {
  status: 'idle' | 'success' | 'error';
  message: string;
};

const INITIAL_WAKE_STATE: WakeState = {
  status: 'idle',
  message: 'Ready to wake devices through your relay.',
};

export default function App() {
  const { devices, isLoading, saveDevice, removeDevice } = useDevices();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [activeDeviceId, setActiveDeviceId] = useState<string | null>(null);
  const [quickActionsSupported, setQuickActionsSupported] = useState(false);
  const [wakeState, setWakeState] = useState<WakeState>(INITIAL_WAKE_STATE);

  const quickActionItems = useMemo(
    () =>
      devices.slice(0, 4).map((device) => ({
        id: `wake-${device.id}`,
        title: `Wake ${device.name}`,
        subtitle: device.macAddress,
        icon: 'shortcut_wake',
        params: {
          deviceId: device.id,
        },
      })),
    [devices],
  );

  useEffect(() => {
    let isMounted = true;

    QuickActions.isSupported()
      .then((supported) => {
        if (isMounted) {
          setQuickActionsSupported(supported);
        }
        if (supported) {
          return QuickActions.setItems(quickActionItems);
        }

        return Promise.resolve();
      })
      .catch(() => {
        if (isMounted) {
          setQuickActionsSupported(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [quickActionItems]);

  const handleWake = async (device: Device, launchedFromShortcut = false) => {
    setActiveDeviceId(device.id);

    try {
      const result = await wakeDeviceThroughRelay(device);
      const message = result.message || `${device.name} wake request sent.`;

      setWakeState({ status: 'success', message });

      if (!launchedFromShortcut) {
        Alert.alert('Wake request sent', message);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Wake request failed.';
      setWakeState({ status: 'error', message });

      if (!launchedFromShortcut) {
        Alert.alert('Wake request failed', message);
      }
    } finally {
      setActiveDeviceId(null);
    }
  };

  useQuickActionCallback((action) => {
    const deviceId = typeof action.params?.deviceId === 'string' ? action.params.deviceId : null;

    if (!deviceId) {
      return;
    }

    const device = devices.find((entry) => entry.id === deviceId);
    if (device) {
      void handleWake(device, true);
    }
  });

  const openAddModal = () => {
    setEditingDevice(null);
    setModalVisible(true);
  };

  const openEditModal = (device: Device) => {
    setEditingDevice(device);
    setModalVisible(true);
  };

  const closeModal = () => {
    setEditingDevice(null);
    setModalVisible(false);
  };

  const handleSave = async (values: DeviceFormValues) => {
    await saveDevice(values, editingDevice?.id);
    closeModal();
  };

  const handleDelete = (device: Device) => {
    Alert.alert('Remove device', `Delete ${device.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removeDevice(device.id);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.screen}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>ANDROID-FIRST WOL</Text>
          <Text style={styles.title}>Wake PCs through a relay, not a fragile broadcast from your phone.</Text>
          <Text style={styles.subtitle}>
            Save relay endpoints, trigger one-tap wake requests, and expose up to four devices as Android home screen shortcuts.
          </Text>
        </View>

        <View style={styles.statusPanel}>
          <Text style={styles.statusLabel}>Wake status</Text>
          <Text
            style={[
              styles.statusMessage,
              wakeState.status === 'success' ? styles.successText : null,
              wakeState.status === 'error' ? styles.errorText : null,
            ]}
          >
            {wakeState.message}
          </Text>
          <Text style={styles.shortcutText}>
            {quickActionsSupported
              ? 'Shortcuts enabled for the first four devices in a development build or installed app.'
              : 'Home screen shortcuts are unavailable in Expo Go. Build the app to enable them.'}
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Devices</Text>
          <Text style={styles.addAction} onPress={openAddModal}>
            + Add device
          </Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color="#d86a2f" />
            <Text style={styles.loadingText}>Loading saved devices...</Text>
          </View>
        ) : (
          <FlatList
            data={devices}
            keyExtractor={(item) => item.id}
            contentContainerStyle={devices.length === 0 ? styles.emptyListContent : styles.listContent}
            renderItem={({ item }) => (
              <DeviceCard
                device={item}
                isWaking={activeDeviceId === item.id}
                onWake={() => {
                  void handleWake(item);
                }}
                onEdit={() => openEditModal(item)}
                onDelete={() => handleDelete(item)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No devices saved yet</Text>
                <Text style={styles.emptyBody}>
                  Add a PC, NAS, or workstation with its MAC address and relay endpoint to start waking it from anywhere your relay is reachable.
                </Text>
              </View>
            }
          />
        )}

        <DeviceFormModal
          visible={modalVisible}
          device={editingDevice}
          onClose={closeModal}
          onSave={handleSave}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3efe6',
  },
  screen: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#f3efe6',
  },
  hero: {
    marginTop: 18,
    padding: 20,
    borderRadius: 28,
    backgroundColor: '#1d3557',
    shadowColor: '#1d3557',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  eyebrow: {
    color: '#f4d8b5',
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: '700',
  },
  title: {
    marginTop: 10,
    color: '#fff8ee',
    fontSize: 28,
    lineHeight: 34,
    fontFamily: 'serif',
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 12,
    color: '#d5dfec',
    fontSize: 15,
    lineHeight: 22,
  },
  statusPanel: {
    marginTop: 16,
    padding: 18,
    borderRadius: 22,
    backgroundColor: '#fffaf1',
    borderWidth: 1,
    borderColor: '#eadcc7',
  },
  statusLabel: {
    color: '#7d5f43',
    fontSize: 12,
    letterSpacing: 1.5,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  statusMessage: {
    marginTop: 8,
    color: '#243447',
    fontSize: 16,
    lineHeight: 22,
  },
  successText: {
    color: '#1f7a4f',
  },
  errorText: {
    color: '#b4452f',
  },
  shortcutText: {
    marginTop: 10,
    color: '#6e5a47',
    fontSize: 13,
    lineHeight: 19,
  },
  sectionHeader: {
    marginTop: 22,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#233142',
    fontSize: 22,
    fontWeight: '700',
  },
  addAction: {
    color: '#d86a2f',
    fontSize: 16,
    fontWeight: '700',
  },
  listContent: {
    gap: 12,
    paddingBottom: 24,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyState: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: '#fffaf1',
    borderWidth: 1,
    borderColor: '#eadcc7',
  },
  emptyTitle: {
    color: '#233142',
    fontSize: 22,
    fontFamily: 'serif',
    fontWeight: '700',
  },
  emptyBody: {
    marginTop: 12,
    color: '#5d4d3f',
    fontSize: 15,
    lineHeight: 22,
  },
  loadingState: {
    marginTop: 30,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#5d4d3f',
    fontSize: 14,
  },
});
