# Expo Go Limitations for BLE

This app uses Bluetooth Low Energy (BLE) functionality which has limitations when running in Expo Go.

## Current Status

✅ **Fixed Issues:**
- Missing `expo-build-properties` plugin dependency
- Incorrect adaptive icon path in `app.json`
- Missing linking scheme configuration
- BLE service compatibility with Expo Go

## Expo Go vs Development Build

### Expo Go (Current)
- ❌ **BLE scanning**: Not available
- ❌ **BLE connections**: Not available  
- ❌ **BLE read/write operations**: Not available
- ✅ **UI navigation**: Fully functional
- ✅ **App interface**: Fully functional

### Development Build (Recommended for BLE)
- ✅ **Full BLE functionality**: Complete access to all BLE features
- ✅ **Native modules**: Full support for `react-native-ble-plx`
- ✅ **Performance**: Better performance for BLE operations

## How to Create a Development Build

### Option 1: EAS Build (Recommended)
```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for your platform
eas build --platform android
# or
eas build --platform ios
```

### Option 2: Local Development Build
```bash
# Install Expo CLI
npm install -g @expo/cli

# Create development build locally
npx expo run:android
# or
npx expo run:ios
```

## Current App Features

The app now includes:
- **Expo Go Warning**: Clear notification about limitations
- **Graceful Degradation**: App runs without crashing in Expo Go
- **Mock BLE Service**: Safe fallback for development
- **Full UI**: Complete interface for testing

## Next Steps

1. **For Testing UI**: Continue using Expo Go
2. **For BLE Testing**: Create a development build
3. **For Production**: Always use development build or standalone app

## Troubleshooting

If you encounter issues:
1. Check that `expo-build-properties` is installed
2. Verify adaptive icon path in `app.json`
3. Ensure you're using a development build for BLE features
4. Check device Bluetooth permissions

## BLE Configuration

The app is configured to work with:
- **Service UUID**: `0000180F-0000-1000-8000-00805F9B34FB`
- **RX Characteristic**: `00002A19-0000-1000-8000-00805F9B34FB`
- **TX Characteristic**: `00002A19-0000-1000-8000-00805F9B34FB`

These can be modified in `app.json` under the `extra.ble` section.

