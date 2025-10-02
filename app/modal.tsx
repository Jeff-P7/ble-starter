import { useBLE } from '@/hooks/useBLE';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function ModalScreen() {
  const { connectedDevice, scanning, devices } = useBLE();

  const handleClose = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>BLE Information</Text>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Status</Text>
          <Text style={styles.statusText}>
            Scanning: {scanning ? 'Yes' : 'No'}
          </Text>
          <Text style={styles.statusText}>
            Devices Found: {devices.length}
          </Text>
          <Text style={styles.statusText}>
            Connected: {connectedDevice ? 'Yes' : 'No'}
          </Text>
        </View>

        {connectedDevice && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Connected Device</Text>
            <Text style={styles.deviceInfo}>
              Name: {connectedDevice.name || connectedDevice.localName || 'Unknown'}
            </Text>
            <Text style={styles.deviceInfo}>
              ID: {connectedDevice.id}
            </Text>
            <Text style={styles.deviceInfo}>
              RSSI: {connectedDevice.rssi ? `${connectedDevice.rssi} dBm` : 'Unknown'}
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About BLE Starter</Text>
          <Text style={styles.infoText}>
            This app demonstrates Bluetooth Low Energy (BLE) functionality using React Native and Expo.
            It can scan for nearby BLE devices, connect to them, and perform read/write operations on characteristics.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Features</Text>
          <Text style={styles.featureText}>
            • Scan for nearby BLE devices{'\n'}
            • Connect to BLE devices{'\n'}
            • Read from characteristics{'\n'}
            • Write to characteristics{'\n'}
            • Subscribe to notifications{'\n'}
            • Cross-platform support (iOS/Android)
          </Text>
        </View>

        <Pressable onPress={handleClose} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>Close</Text>
        </Pressable>
      </ScrollView>

      {/* Use a light status bar on iOS to account for the black space above the modal */}
      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 24,
    textAlign: 'center',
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
    marginBottom: 8,
  },
  deviceInfo: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 6,
    fontFamily: 'monospace',
  },
  infoText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  featureText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 22,
  },
  closeButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 16,
  },
  closeButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});
