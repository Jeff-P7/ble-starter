import { Device } from 'react-native-ble-plx';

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

// Mock device data for Expo Go development
const MOCK_DEVICES: BleDevice[] = [
  {
    id: 'mock-device-1',
    name: 'Mock BLE Device 1',
    localName: 'Mock BLE Device 1',
    rssi: -45,
    isConnectable: true,
    serviceUUIDs: ['0000180F-0000-1000-8000-00805F9B34FB'],
    manufacturerData: null,
    serviceData: null,
    txPowerLevel: null,
    solicitedServiceUUIDs: null,
    overflowServiceUUIDs: null,
    isConnected: false,
    lastSeen: new Date(),
  },
  {
    id: 'mock-device-2',
    name: 'Mock BLE Device 2',
    localName: 'Mock BLE Device 2',
    rssi: -67,
    isConnectable: true,
    serviceUUIDs: ['0000180F-0000-1000-8000-00805F9B34FB'],
    manufacturerData: null,
    serviceData: null,
    txPowerLevel: null,
    solicitedServiceUUIDs: null,
    overflowServiceUUIDs: null,
    isConnected: false,
    lastSeen: new Date(),
  },
];

class MockBleServiceManager {
  private connectedDevices: Map<string, Device> = new Map();
  private discoveredDevices: Map<string, BleDevice> = new Map();
  private isScanning: boolean = false;
  private scanTimeout: NodeJS.Timeout | null = null;
  private scanInterval: NodeJS.Timeout | null = null;

  async initialize(): Promise<boolean> {
    console.log('Mock BLE Service initialized for Expo Go');
    return true;
  }

  async startScanning(
    onDeviceFound: (device: BleDevice) => void,
    serviceUUIDs?: string[]
  ): Promise<void> {
    if (this.isScanning) {
      return;
    }

    console.log('Mock BLE: Starting scan...');
    this.isScanning = true;
    
    // Simulate finding devices over time
    let deviceIndex = 0;
    this.scanInterval = setInterval(() => {
      if (deviceIndex < MOCK_DEVICES.length) {
        const mockDevice = { ...MOCK_DEVICES[deviceIndex] };
        mockDevice.lastSeen = new Date();
        this.discoveredDevices.set(mockDevice.id, mockDevice);
        onDeviceFound(mockDevice);
        deviceIndex++;
      }
    }, 1000);

    // Stop scanning after 10 seconds
    this.scanTimeout = setTimeout(() => {
      this.stopScanning();
    }, 10000);
  }

  async stopScanning(): Promise<void> {
    if (!this.isScanning) {
      return;
    }

    console.log('Mock BLE: Stopping scan...');
    this.isScanning = false;
    
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
    
    if (this.scanTimeout) {
      clearTimeout(this.scanTimeout);
      this.scanTimeout = null;
    }
  }

  async connectToDevice(deviceId: string): Promise<Device | null> {
    try {
      const device = this.discoveredDevices.get(deviceId);
      if (!device) {
        throw new Error('Device not found');
      }

      console.log(`Mock BLE: Connecting to ${device.name}...`);
      
      // Simulate connection delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const connectedDevice = { ...device, isConnected: true };
      this.connectedDevices.set(deviceId, connectedDevice);
      
      // Update discovered device status
      this.discoveredDevices.set(deviceId, connectedDevice);

      console.log(`Mock BLE: Connected to ${device.name}`);
      return connectedDevice;
    } catch (error) {
      console.error('Mock BLE: Failed to connect to device:', error);
      return null;
    }
  }

  async disconnectDevice(deviceId: string): Promise<void> {
    try {
      const device = this.connectedDevices.get(deviceId);
      if (device) {
        console.log(`Mock BLE: Disconnecting from ${device.name}...`);
        
        // Simulate disconnection delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        this.connectedDevices.delete(deviceId);
        
        // Update discovered device status
        const discoveredDevice = this.discoveredDevices.get(deviceId);
        if (discoveredDevice) {
          const updatedDevice = { ...discoveredDevice, isConnected: false };
          this.discoveredDevices.set(deviceId, updatedDevice);
        }
        
        console.log(`Mock BLE: Disconnected from ${device.name}`);
      }
    } catch (error) {
      console.error('Mock BLE: Failed to disconnect device:', error);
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

      console.log(`Mock BLE: Writing "${data}" to ${characteristicUUID}`);
      
      // Simulate write delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      return true;
    } catch (error) {
      console.error('Mock BLE: Failed to write to characteristic:', error);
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

      console.log(`Mock BLE: Reading from ${characteristicUUID}`);
      
      // Simulate read delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Return mock data
      const mockData = `Mock data from ${characteristicUUID} at ${new Date().toISOString()}`;
      return mockData;
    } catch (error) {
      console.error('Mock BLE: Failed to read from characteristic:', error);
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

      console.log(`Mock BLE: Subscribing to ${characteristicUUID}`);
      
      // Simulate periodic notifications
      const interval = setInterval(() => {
        const mockData = `Mock notification from ${characteristicUUID} at ${new Date().toISOString()}`;
        onDataReceived(mockData);
      }, 3000);

      // Store interval for cleanup
      (device as any)._notificationInterval = interval;
      
      return true;
    } catch (error) {
      console.error('Mock BLE: Failed to subscribe to characteristic:', error);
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
      
      // Disconnect all devices and cleanup intervals
      for (const deviceId of this.connectedDevices.keys()) {
        const device = this.connectedDevices.get(deviceId);
        if (device && (device as any)._notificationInterval) {
          clearInterval((device as any)._notificationInterval);
        }
        await this.disconnectDevice(deviceId);
      }
      
      console.log('Mock BLE Service destroyed');
    } catch (error) {
      console.error('Mock BLE: Failed to destroy service:', error);
    }
  }
}

export default new MockBleServiceManager();

