import Constants from 'expo-constants';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { useBLE } from '../hooks/useBLE';
import ExpoGoWarning from './ExpoGoWarning';

type ExtraBLE = {
  ble?: {
    serviceUUID: string;
    rxCharUUID: string;
    txCharUUID: string;
  };
};

const extra = (Constants.expoConfig?.extra || {}) as ExtraBLE;

export default function BLEScanner() {
  const {
    scanning,
    devices,
    connectedDevice,
    lastNotification,
    startScan,
    stopScan,
    connectTo,
    disconnect,
    readValue,
    writeValue,
    subscribe,
  } = useBLE();

  const [inputText, setInputText] = useState('');

  const serviceUUID = extra.ble?.serviceUUID ?? '0000180F-0000-1000-8000-00805F9B34FB';
  const rxUUID = extra.ble?.rxCharUUID ?? '00002A19-0000-1000-8000-00805F9B34FB'; // read/notify
  const txUUID = extra.ble?.txCharUUID ?? '00002A19-0000-1000-8000-00805F9B34FB'; // write

  const isConnected = !!connectedDevice;

  const header = useMemo(() => {
    return (
      <View style={styles.header}>
        <Text style={styles.title}>Expo BLE Starter</Text>
        <Text style={styles.status}>
          Status: {isConnected 
            ? `Connected to ${connectedDevice?.name || connectedDevice?.localName || connectedDevice?.id}` 
            : scanning ? 'Scanning…' : 'Idle'
          }
        </Text>
        <View style={styles.buttonRow}>
          {!scanning && !isConnected && (
            <Pressable onPress={startScan} style={styles.button}>
              <Text style={styles.buttonText}>Scan</Text>
            </Pressable>
          )}
          {scanning && (
            <Pressable onPress={stopScan} style={[styles.button, styles.stopButton]}>
              <Text style={styles.buttonText}>Stop</Text>
            </Pressable>
          )}
          {isConnected && (
            <Pressable onPress={disconnect} style={[styles.button, styles.disconnectButton]}>
              <Text style={styles.buttonText}>Disconnect</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }, [scanning, isConnected, connectedDevice, startScan, stopScan, disconnect]);

  async function onConnect(item: Device) {
    try {
      const ready = await connectTo(item);
      Alert.alert('Connected', ready.name || ready.localName || ready.id);
    } catch (e: any) {
      Alert.alert('Connect error', String(e?.message || e));
    }
  }

  async function onRead() {
    try {
      const value = await readValue(serviceUUID, rxUUID);
      const decoded = value || '(empty)';
      Alert.alert('Read', decoded);
    } catch (e: any) {
      Alert.alert('Read error', String(e?.message || e));
    }
  }

  async function onWrite() {
    if (!inputText.trim()) {
      Alert.alert('Error', 'Please enter some text to write');
      return;
    }
    
    try {
      await writeValue(serviceUUID, txUUID, inputText);
      Alert.alert('Success', `Wrote: ${inputText}`);
      setInputText('');
    } catch (e: any) {
      Alert.alert('Write error', String(e?.message || e));
    }
  }

  function onSubscribe() {
    try {
      subscribe(
        serviceUUID,
        rxUUID,
        (value) => {
          console.log('Received notification:', value);
        },
        (e) => Alert.alert('Notify error', String((e as any)?.message || e))
      );
      Alert.alert('Subscribed', 'Listening for notifications…');
    } catch (e: any) {
      Alert.alert('Subscribe error', String(e?.message || e));
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ExpoGoWarning />
      {header}

      {!isConnected && (
        <FlatList
          data={devices}
          keyExtractor={(d) => d.id}
          renderItem={({ item }) => (
            <Pressable onPress={() => onConnect(item)} style={styles.deviceRow}>
              <Text style={styles.deviceName}>
                {item.name || item.localName || 'Unnamed Device'}
              </Text>
              <Text style={styles.deviceId}>{item.id}</Text>
              {item.rssi && (
                <Text style={styles.deviceRssi}>RSSI: {item.rssi} dBm</Text>
              )}
            </Pressable>
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {scanning ? 'Scanning for BLE devices…' : 'No devices found. Tap Scan to start.'}
            </Text>
          }
        />
      )}

      {isConnected && (
        <View style={styles.connectedView}>
          <TextInput
            placeholder="Type message to write"
            value={inputText}
            onChangeText={setInputText}
            style={styles.textInput}
            multiline
          />
          
          <View style={styles.actionButtons}>
            <Pressable onPress={onRead} style={styles.actionButton}>
              <Text style={styles.buttonText}>Read</Text>
            </Pressable>
            <Pressable onPress={onWrite} style={styles.actionButton}>
              <Text style={styles.buttonText}>Write</Text>
            </Pressable>
            <Pressable onPress={onSubscribe} style={styles.actionButton}>
              <Text style={styles.buttonText}>Subscribe</Text>
            </Pressable>
          </View>

          {lastNotification != null && (
            <View style={styles.notificationBox}>
              <Text style={styles.notificationTitle}>Last Notification</Text>
              <Text style={styles.notificationText}>{lastNotification}</Text>
            </View>
          )}

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>BLE Configuration</Text>
            <Text style={styles.infoText}>Service: {serviceUUID}</Text>
            <Text style={styles.infoText}>RX (read/notify): {rxUUID}</Text>
            <Text style={styles.infoText}>TX (write): {txUUID}</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  header: {
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
  },
  status: {
    fontSize: 16,
    color: '#64748b',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
    minWidth: 80,
    alignItems: 'center',
  },
  stopButton: {
    backgroundColor: '#f59e0b',
  },
  disconnectButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
  deviceRow: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  deviceName: {
    fontWeight: '600',
    fontSize: 16,
    color: '#1e293b',
  },
  deviceId: {
    opacity: 0.7,
    marginTop: 4,
    fontSize: 12,
    color: '#64748b',
  },
  deviceRssi: {
    opacity: 0.7,
    marginTop: 2,
    fontSize: 12,
    color: '#64748b',
  },
  separator: {
    height: 8,
  },
  emptyText: {
    opacity: 0.6,
    textAlign: 'center',
    marginTop: 32,
    fontSize: 16,
    color: '#64748b',
  },
  connectedView: {
    gap: 16,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#ffffff',
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#10b981',
    flex: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  notificationBox: {
    padding: 16,
    backgroundColor: '#eef2ff',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  notificationTitle: {
    fontWeight: '600',
    fontSize: 16,
    color: '#1e293b',
  },
  notificationText: {
    marginTop: 6,
    fontSize: 14,
    color: '#475569',
  },
  infoBox: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    opacity: 0.7,
    color: '#64748b',
    fontFamily: 'monospace',
  },
});
