import { useBLE } from '@/hooks/useBLE';
import Constants from 'expo-constants';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type ExtraBLE = {
  ble?: {
    serviceUUID: string;
    rxCharUUID: string;
    txCharUUID: string;
  };
};

const extra = (Constants.expoConfig?.extra || {}) as ExtraBLE;

export default function SettingsScreen() {
  const { connectedDevice, disconnect } = useBLE();

  const serviceUUID = extra.ble?.serviceUUID ?? '0000180F-0000-1000-8000-00805F9B34FB';
  const rxUUID = extra.ble?.rxCharUUID ?? '00002A19-0000-1000-8000-00805F9B34FB';
  const txUUID = extra.ble?.txCharUUID ?? '00002A19-0000-1000-8000-00805F9B34FB';

  const handleDisconnect = () => {
    if (connectedDevice) {
      disconnect();
      Alert.alert('Disconnected', 'Device has been disconnected');
    } else {
      Alert.alert('No Device', 'No device is currently connected');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>BLE Settings</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connection Status</Text>
          <Text style={styles.statusText}>
            {connectedDevice 
              ? `Connected to: ${connectedDevice.name || connectedDevice.localName || connectedDevice.id}`
              : 'No device connected'
            }
          </Text>
          {connectedDevice && (
            <Pressable onPress={handleDisconnect} style={styles.disconnectButton}>
              <Text style={styles.buttonText}>Disconnect Device</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BLE Configuration</Text>
          <View style={styles.configItem}>
            <Text style={styles.configLabel}>Service UUID:</Text>
            <Text style={styles.configValue}>{serviceUUID}</Text>
          </View>
          <View style={styles.configItem}>
            <Text style={styles.configLabel}>RX Characteristic:</Text>
            <Text style={styles.configValue}>{rxUUID}</Text>
          </View>
          <View style={styles.configItem}>
            <Text style={styles.configLabel}>TX Characteristic:</Text>
            <Text style={styles.configValue}>{txUUID}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          <Text style={styles.instructionText}>
            1. Make sure Bluetooth is enabled on your device{'\n'}
            2. Ensure your BLE device is in pairing/advertising mode{'\n'}
            3. Go to the BLE Scanner tab to scan for devices{'\n'}
            4. Tap on a device to connect{'\n'}
            5. Once connected, you can read, write, and subscribe to characteristics
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Troubleshooting</Text>
          <Text style={styles.instructionText}>
            • If scanning doesn't find devices, check location permissions{'\n'}
            • Make sure the target device is nearby and advertising{'\n'}
            • Some devices require pairing in system settings first{'\n'}
            • Try restarting the app if connection fails
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 24,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  statusText: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 12,
  },
  disconnectButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  configItem: {
    marginBottom: 8,
  },
  configLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  configValue: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'monospace',
    backgroundColor: '#f3f4f6',
    padding: 8,
    borderRadius: 4,
  },
  instructionText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
});
