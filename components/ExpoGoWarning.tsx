import Constants from 'expo-constants';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

interface ExpoGoWarningProps {
  visible?: boolean;
}

export default function ExpoGoWarning({ visible = true }: ExpoGoWarningProps) {
  const isExpoGo = Constants.appOwnership === 'expo';

  if (!isExpoGo || !visible) {
    return null;
  }

  const showInfo = () => {
    Alert.alert(
      'Expo Go Limitation',
      'This app uses Bluetooth Low Energy (BLE) functionality which is not available in Expo Go. To use full BLE features, you need to create a development build.\n\nFor now, you can explore the app interface, but BLE scanning and connections will be limited.',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>⚠️ Expo Go Detected</Text>
      <Text style={styles.message}>
        BLE functionality is limited in Expo Go. For full BLE support, create a development build.
      </Text>
      <Text style={styles.link} onPress={showInfo}>
        Tap for more info
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    margin: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    color: '#92400e',
    marginBottom: 8,
  },
  link: {
    fontSize: 14,
    color: '#1d4ed8',
    textDecorationLine: 'underline',
  },
});

