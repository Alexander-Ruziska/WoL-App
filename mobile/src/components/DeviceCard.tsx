import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Device } from '../types/device';

type DeviceCardProps = {
  device: Device;
  isWaking: boolean;
  onWake: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export const DeviceCard = ({ device, isWaking, onWake, onEdit, onDelete }: DeviceCardProps) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <View style={styles.deviceTitleBlock}>
        <Text style={styles.deviceName}>{device.name}</Text>
        <Text style={styles.deviceMac}>{device.macAddress}</Text>
      </View>
      <Pressable onPress={onWake} style={({ pressed }) => [styles.wakeButton, pressed ? styles.buttonPressed : null]}>
        {isWaking ? <ActivityIndicator color="#fffaf1" size="small" /> : <Text style={styles.wakeButtonText}>Wake</Text>}
      </Pressable>
    </View>

    <View style={styles.metaBlock}>
      <Text style={styles.metaLabel}>Relay</Text>
      <Text style={styles.metaValue}>{device.relayUrl}</Text>
    </View>

    {device.statusIp ? (
      <View style={styles.metaBlock}>
        <Text style={styles.metaLabel}>Status IP</Text>
        <Text style={styles.metaValue}>{device.statusIp}</Text>
      </View>
    ) : null}

    <View style={styles.actionRow}>
      <Text style={styles.inlineAction} onPress={onEdit}>
        Edit
      </Text>
      <Text style={styles.inlineActionDanger} onPress={onDelete}>
        Remove
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: '#fffaf1',
    borderWidth: 1,
    borderColor: '#eadcc7',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  deviceTitleBlock: {
    flex: 1,
  },
  deviceName: {
    color: '#233142',
    fontSize: 21,
    fontFamily: 'serif',
    fontWeight: '700',
  },
  deviceMac: {
    marginTop: 6,
    color: '#7d5f43',
    fontFamily: 'monospace',
    fontSize: 13,
  },
  wakeButton: {
    minWidth: 82,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#d86a2f',
    alignItems: 'center',
  },
  wakeButtonText: {
    color: '#fffaf1',
    fontWeight: '700',
    fontSize: 15,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  metaBlock: {
    marginTop: 14,
  },
  metaLabel: {
    color: '#7d5f43',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  metaValue: {
    marginTop: 4,
    color: '#32485f',
    fontSize: 14,
    lineHeight: 20,
  },
  actionRow: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 18,
  },
  inlineAction: {
    color: '#1d5f8c',
    fontWeight: '700',
    fontSize: 14,
  },
  inlineActionDanger: {
    color: '#b4452f',
    fontWeight: '700',
    fontSize: 14,
  },
});