/**
 * 设备列表/状态 Zustand Store
 */

import { create } from 'zustand';
import type { ManagedDevice, RegisterDeviceDTO } from '@/types/device';
import { deviceService } from '@/services/deviceService';

interface DeviceState {
  devices: ManagedDevice[];
  currentDevice: ManagedDevice | null;
  loading: boolean;

  fetchDevices: () => Promise<void>;
  fetchDeviceDetail: (id: string) => Promise<void>;
  registerDevice: (data: RegisterDeviceDTO) => Promise<void>;
  deleteDevice: (id: string) => Promise<void>;
}

export const useDeviceStore = create<DeviceState>((set) => ({
  devices: [],
  currentDevice: null,
  loading: false,

  fetchDevices: async () => {
    set({ loading: true });
    try {
      const devices = await deviceService.getDevices();
      set({ devices });
    } catch (error) {
      console.error('获取设备列表失败:', error);
      // 错误信息已在 request.ts 的响应拦截器中显示
      set({ devices: [] });
    } finally {
      set({ loading: false });
    }
  },

  fetchDeviceDetail: async (id: string) => {
    set({ loading: true });
    try {
      const device = await deviceService.getDeviceDetail(id);
      set({ currentDevice: device });
    } catch (error) {
      console.error('获取设备详情失败:', error);
      set({ currentDevice: null });
    } finally {
      set({ loading: false });
    }
  },

  registerDevice: async (data: RegisterDeviceDTO) => {
    const newDevice = await deviceService.registerDevice(data);
    set((state) => ({ devices: [...state.devices, newDevice] }));
  },

  deleteDevice: async (id: string) => {
    await deviceService.deleteDevice(id);
    set((state) => ({ devices: state.devices.filter((d) => d.deviceId !== id) }));
  },
}));
