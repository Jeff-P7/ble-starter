import { useEffect, useMemo, useRef, useState } from 'react';
import { Device } from 'react-native-ble-plx';
import BleServiceManager from '../services/BleService';

export function useBLE() {
  const [devices, setDevices] = useState<Map<string, Device>>(new Map());
  const [scanning, setScanning] = useState(false);
  const [connectedDevice, setConnectedDevice] = useState<Device | null>(null);
  const [lastNotification, setLastNotification] = useState<string | null>(null);
  const monitorSub = useRef<{ remove: () => void } | null>(null);

  useEffect(() => {
    return () => {
      monitorSub.current?.remove?.();
      BleServiceManager.destroy();
    };
  }, []);

  async function startScan() {
    setDevices(new Map());
    setScanning(true);
    try {
      const initialized = await BleServiceManager.initialize();
      if (!initialized) {
        throw new Error('Failed to initialize BLE service');
      }

      BleServiceManager.startScanning((device) => {
        // Filter devices with names or specific criteria
        if (!device.name && !device.localName) return;
        
        setDevices(prev => {
          const copy = new Map(prev);
          copy.set(device.id, device);
          return copy;
        });
      });
    } catch (e) {
      console.warn('Scan error:', e);
      setScanning(false);
    }
  }

  function stopScan() {
    BleServiceManager.stopScanning();
    setScanning(false);
  }

  async function connectTo(device: Device) {
    stopScan();
    try {
      const connected = await BleServiceManager.connectToDevice(device.id);
      if (connected) {
        setConnectedDevice(connected);
        return connected;
      } else {
        throw new Error('Failed to connect to device');
      }
    } catch (error) {
      console.error('Connection error:', error);
      throw error;
    }
  }

  function disconnect() {
    if (connectedDevice) {
      BleServiceManager.disconnectDevice(connectedDevice.id);
      setConnectedDevice(null);
      monitorSub.current?.remove?.();
      monitorSub.current = null;
      setLastNotification(null);
    }
  }

  async function readValue(serviceUUID: string, charUUID: string) {
    if (!connectedDevice) throw new Error('No device connected');
    
    try {
      const value = await BleServiceManager.readFromCharacteristic(
        connectedDevice.id,
        serviceUUID,
        charUUID
      );
      return value;
    } catch (error) {
      console.error('Read error:', error);
      throw error;
    }
  }

  async function writeValue(serviceUUID: string, charUUID: string, data: string) {
    if (!connectedDevice) throw new Error('No device connected');
    
    try {
      const success = await BleServiceManager.writeToCharacteristic(
        connectedDevice.id,
        serviceUUID,
        charUUID,
        data
      );
      if (!success) {
        throw new Error('Failed to write to characteristic');
      }
    } catch (error) {
      console.error('Write error:', error);
      throw error;
    }
  }

  function subscribe(
    serviceUUID: string,
    charUUID: string,
    onValue: (value: string) => void,
    onError: (e: unknown) => void
  ) {
    if (!connectedDevice) throw new Error('No device connected');
    
    try {
      monitorSub.current?.remove?.();
      
      const success = BleServiceManager.subscribeToCharacteristic(
        connectedDevice.id,
        serviceUUID,
        charUUID,
        (data) => {
          setLastNotification(data);
          onValue(data);
        }
      );
      
      if (success) {
        monitorSub.current = { 
          remove: () => {
            // Note: react-native-ble-plx doesn't provide a direct way to unsubscribe
            // The subscription will be removed when the device disconnects
          }
        };
      }
    } catch (error) {
      console.error('Subscribe error:', error);
      onError(error);
    }
  }

  return {
    scanning,
    devices: useMemo(() => Array.from(devices.values()), [devices]),
    connectedDevice,
    lastNotification,
    startScan,
    stopScan,
    connectTo,
    disconnect,
    readValue,
    writeValue,
    subscribe,
  };
}
