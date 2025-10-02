# BLE Starter App

A React Native Expo application that demonstrates Bluetooth Low Energy (BLE) functionality using `react-native-ble-plx`. This app can scan for nearby BLE devices, connect to them, and perform read/write operations on characteristics.

## Features

- 🔍 **BLE Device Scanning**: Scan for nearby Bluetooth Low Energy devices
- 🔗 **Device Connection**: Connect to discovered BLE devices
- 📖 **Read Characteristics**: Read data from BLE characteristics
- ✍️ **Write Characteristics**: Send data to BLE characteristics
- 🔔 **Notifications**: Subscribe to characteristic notifications
- 📱 **Cross-Platform**: Works on both iOS and Android
- 🎨 **Modern UI**: Clean, intuitive user interface

## Prerequisites

- Node.js (v16 or later)
- Expo CLI
- React Native development environment
- Physical device (BLE doesn't work in simulators/emulators)

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Install development client**:
   ```bash
   npx expo install expo-dev-client
   ```

3. **Configure native code**:
   ```bash
   npx expo prebuild
   ```

## Running the App

### Development Build

Since BLE requires native modules, you need to use a development build:

```bash
# For Android
npx expo run:android

# For iOS
npx expo run:ios
```

### Important Notes

- **Physical Device Required**: BLE functionality only works on physical devices, not simulators
- **Bluetooth Permissions**: The app will request necessary Bluetooth permissions on first launch
- **Location Services**: Android requires location services to be enabled for BLE scanning

## Configuration

### BLE Service Configuration

The app uses the following default BLE service configuration (can be modified in `app.json`):

```json
{
  "extra": {
    "ble": {
      "serviceUUID": "0000180F-0000-1000-8000-00805F9B34FB",
      "rxCharUUID": "00002A19-0000-1000-8000-00805F9B34FB",
      "txCharUUID": "00002A19-0000-1000-8000-00805F9B34FB"
    }
  }
}
```

### Customizing for Your Device

To use this app with your specific BLE device:

1. Update the UUIDs in `app.json` under `extra.ble`
2. Modify the service and characteristic UUIDs to match your device
3. Rebuild the app: `npx expo prebuild` then `npx expo run:[platform]`

## App Structure

### Screens

- **BLE Scanner Tab**: Main interface for scanning and connecting to devices
- **Settings Tab**: Shows connection status, configuration, and instructions
- **Info Modal**: Displays app information and current status

### Key Components

- `BleService.ts`: Core BLE management service
- `useBLE.ts`: React hook for BLE state management
- `BLEScanner.tsx`: Main scanner component with device list and controls

## Usage

1. **Enable Bluetooth**: Make sure Bluetooth is enabled on your device
2. **Start Scanning**: Tap the "Scan" button to discover nearby BLE devices
3. **Connect**: Tap on a device from the list to connect
4. **Interact**: Once connected, you can:
   - Read from characteristics
   - Write data to characteristics
   - Subscribe to notifications

## Permissions

### iOS
- `NSBluetoothAlwaysUsageDescription`: Required for BLE operations
- `NSBluetoothPeripheralUsageDescription`: Required for BLE operations
- `UIBackgroundModes`: Includes `bluetooth-central` for background BLE

### Android
- `ACCESS_FINE_LOCATION`: Required for BLE scanning
- `BLUETOOTH`: Basic Bluetooth permission
- `BLUETOOTH_ADMIN`: Bluetooth administration
- `BLUETOOTH_SCAN`: Android 12+ BLE scanning permission
- `BLUETOOTH_CONNECT`: Android 12+ BLE connection permission

## Troubleshooting

### Common Issues

1. **No devices found during scan**:
   - Ensure location services are enabled (Android)
   - Check that your BLE device is in advertising mode
   - Make sure the device is nearby (within 10 meters)

2. **Connection fails**:
   - Verify the device is not already connected to another app
   - Some devices require pairing in system settings first
   - Try restarting the app

3. **Permission denied**:
   - Grant all required permissions when prompted
   - Check system settings if permissions were denied

4. **App crashes on startup**:
   - Ensure you're using a development build, not Expo Go
   - Run `npx expo prebuild` to configure native code

### Debug Tips

- Check the console logs for detailed error messages
- Use the Settings tab to view current configuration
- The Info modal shows real-time app status

## Dependencies

- `react-native-ble-plx`: BLE functionality
- `react-native-permissions`: Permission management
- `expo-dev-client`: Development client for native modules
- `expo-constants`: Access to app configuration

## License

This project is for educational and demonstration purposes.

## Contributing

Feel free to submit issues and enhancement requests!
