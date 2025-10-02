import Constants from 'expo-constants';
import { PermissionsAndroid, Platform } from 'react-native';
import { BleManager, Device } from 'react-native-ble-plx';

export interface BleDevice extends Device {
  isConnected?: boolean;
  lastSeen?: Date;
}

export interface BleService {
  serviceUUID: string;
  characteristics: {
    rxCharUUID: string;
    txCharUUID: string;
  };
}

class BleServiceManager {
  private manager: BleManager | null = null;
  private connectedDevices: Map<string, Device> = new Map();
  private discoveredDevices: Map<string, BleDevice> = new Map();
  private isScanning: boolean = false;
  private scanTimeout: NodeJS.Timeout | null = null;
  private isExpoGo: boolean = false;

  constructor() {
    // Check if we're running in Expo Go
    this.isExpoGo = Constants.appOwnership === 'expo';
    
    if (!this.isExpoGo) {
      this.manager = new BleManager();
    } else {
      console.warn('BLE Service: Running in Expo Go - BLE functionality will be limited. Consider creating a development build for full BLE support.');
    }
  }

  async initialize(): Promise<boolean> {
    try {
      if (this.isExpoGo) {
        console.warn('BLE Service: Running in Expo Go - using mock implementation');
        return true;
      }

      if (!this.manager) {
        throw new Error('BLE Manager not initialized');
      }

      // Request permissions
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Bluetooth permissions not granted');
      }

      // Check if Bluetooth is enabled
      const state = await this.manager.state();
      if (state !== 'PoweredOn') {
        throw new Error('Bluetooth is not enabled');
      }

      return true;
    } catch (error) {
      console.error('Failed to initialize BLE service:', error);
      return false;
    }
  }

  private async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ]);

      return Object.values(granted).every(
        permission => permission === PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true; // iOS permissions are handled in Info.plist
  }

  async startScanning(
    onDeviceFound: (device: BleDevice) => void,
    serviceUUIDs?: string[]
  ): Promise<void> {
    if (this.isScanning) {
      return;
    }

    if (this.isExpoGo) {
      console.warn('BLE Service: Scanning not available in Expo Go');
      return;
    }

    try {
      if (!this.manager) {
        throw new Error('BLE Manager not initialized');
      }

      this.isScanning = true;
      
      this.manager.startDeviceScan(serviceUUIDs, null, (error, device) => {
        if (error) {
          console.error('Scan error:', error);
          this.isScanning = false;
          return;
        }

        if (device) {
          const bleDevice: BleDevice = {
            ...device,
            lastSeen: new Date(),
          };
          
          this.discoveredDevices.set(device.id, bleDevice);
          onDeviceFound(bleDevice);
        }
      });

      // Stop scanning after 10 seconds
      this.scanTimeout = setTimeout(() => {
        this.stopScanning();
      }, 10000);

    } catch (error) {
      console.error('Failed to start scanning:', error);
      this.isScanning = false;
    }
  }

  async stopScanning(): Promise<void> {
    if (!this.isScanning) {
      return;
    }

    if (this.isExpoGo) {
      console.warn('BLE Service: Scanning not available in Expo Go');
      return;
    }

    try {
      if (!this.manager) {
        throw new Error('BLE Manager not initialized');
      }

      this.manager.stopDeviceScan();
      this.isScanning = false;
      
      if (this.scanTimeout) {
        clearTimeout(this.scanTimeout);
        this.scanTimeout = null;
      }
    } catch (error) {
      console.error('Failed to stop scanning:', error);
    }
  }

  async connectToDevice(deviceId: string): Promise<Device | null> {
    try {
      const device = this.discoveredDevices.get(deviceId);
      if (!device) {
        throw new Error('Device not found');
      }

      const connectedDevice = await device.connect();
      await connectedDevice.discoverAllServicesAndCharacteristics();
      
      this.connectedDevices.set(deviceId, connectedDevice);
      
      // Update discovered device status
      const updatedDevice = { ...device, isConnected: true };
      this.discoveredDevices.set(deviceId, updatedDevice);

      return connectedDevice;
    } catch (error) {
      console.error('Failed to connect to device:', error);
      return null;
    }
  }

  async disconnectDevice(deviceId: string): Promise<void> {
    try {
      const device = this.connectedDevices.get(deviceId);
      if (device) {
        await device.cancelConnection();
        this.connectedDevices.delete(deviceId);
        
        // Update discovered device status
        const discoveredDevice = this.discoveredDevices.get(deviceId);
        if (discoveredDevice) {
          const updatedDevice = { ...discoveredDevice, isConnected: false };
          this.discoveredDevices.set(deviceId, updatedDevice);
        }
      }
    } catch (error) {
      console.error('Failed to disconnect device:', error);
    }
  }

  async writeToCharacteristic(
    deviceId: string,
    serviceUUID: string,
    characteristicUUID: string,
    data: string
  ): Promise<boolean> {
    try {
      const device = this.connectedDevices.get(deviceId);
      if (!device) {
        throw new Error('Device not connected');
      }

      const service = await device.services();
      const targetService = service.find(s => s.uuid === serviceUUID);
      if (!targetService) {
        throw new Error('Service not found');
      }

      const characteristics = await targetService.characteristics();
      const targetCharacteristic = characteristics.find(c => c.uuid === characteristicUUID);
      if (!targetCharacteristic) {
        throw new Error('Characteristic not found');
      }

      await targetCharacteristic.writeWithResponse(Buffer.from(data, 'utf8').toString('base64'));
      return true;
    } catch (error) {
      console.error('Failed to write to characteristic:', error);
      return false;
    }
  }

  async readFromCharacteristic(
    deviceId: string,
    serviceUUID: string,
    characteristicUUID: string
  ): Promise<string | null> {
    try {
      const device = this.connectedDevices.get(deviceId);
      if (!device) {
        throw new Error('Device not connected');
      }

      const service = await device.services();
      const targetService = service.find(s => s.uuid === serviceUUID);
      if (!targetService) {
        throw new Error('Service not found');
      }

      const characteristics = await targetService.characteristics();
      const targetCharacteristic = characteristics.find(c => c.uuid === characteristicUUID);
      if (!targetCharacteristic) {
        throw new Error('Characteristic not found');
      }

      const value = await targetCharacteristic.read();
      return Buffer.from(value, 'base64').toString('utf8');
    } catch (error) {
      console.error('Failed to read from characteristic:', error);
      return null;
    }
  }

  async subscribeToCharacteristic(
    deviceId: string,
    serviceUUID: string,
    characteristicUUID: string,
    onDataReceived: (data: string) => void
  ): Promise<boolean> {
    try {
      const device = this.connectedDevices.get(deviceId);
      if (!device) {
        throw new Error('Device not connected');
      }

      const service = await device.services();
      const targetService = service.find(s => s.uuid === serviceUUID);
      if (!targetService) {
        throw new Error('Service not found');
      }

      const characteristics = await targetService.characteristics();
      const targetCharacteristic = characteristics.find(c => c.uuid === characteristicUUID);
      if (!targetCharacteristic) {
        throw new Error('Characteristic not found');
      }

      await targetCharacteristic.monitor((error, characteristic) => {
        if (error) {
          console.error('Characteristic monitor error:', error);
          return;
        }

        if (characteristic?.value) {
          const data = Buffer.from(characteristic.value, 'base64').toString('utf8');
          onDataReceived(data);
        }
      });

      return true;
    } catch (error) {
      console.error('Failed to subscribe to characteristic:', error);
      return false;
    }
  }

  getDiscoveredDevices(): BleDevice[] {
    return Array.from(this.discoveredDevices.values());
  }

  getConnectedDevices(): Device[] {
    return Array.from(this.connectedDevices.values());
  }

  isDeviceConnected(deviceId: string): boolean {
    return this.connectedDevices.has(deviceId);
  }

  getIsScanning(): boolean {
    return this.isScanning;
  }

  async destroy(): Promise<void> {
    try {
      await this.stopScanning();
      
      // Disconnect all devices
      for (const deviceId of this.connectedDevices.keys()) {
        await this.disconnectDevice(deviceId);
      }
      
      if (this.manager) {
        this.manager.destroy();
      }
    } catch (error) {
      console.error('Failed to destroy BLE service:', error);
    }
  }
}

export default new BleServiceManager();
