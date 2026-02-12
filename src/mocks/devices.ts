/**
 * 设备 Mock 数据 —— 3台设备，覆盖在线/忙碌/离线三种状态
 */

import type { ManagedDevice } from '@/types/device';

export const mockDevices: ManagedDevice[] = [
  {
    deviceId: 'dev_8x92ka1b',
    ownerId: 'user_001',
    deviceName: 'Pixel 6 Pro',
    model: 'Pixel 6 Pro',
    osVersion: 'Android 14',
    status: 'online',
    capabilities: ['accessibility', 'screenshot', 'adb', 'overlay'],
    lastHeartbeat: Date.now() - 5000,
    registeredAt: Date.now() - 86400000 * 30,
    explorationEnabled: true,
    explorationSupported: true,
    blockedKeywords: ['支付', '密码', '转账', '银行'],
  },
  {
    deviceId: 'dev_7y21kc9d',
    ownerId: 'user_001',
    deviceName: 'Samsung S21',
    model: 'Samsung Galaxy S21',
    osVersion: 'Android 13',
    status: 'busy',
    capabilities: ['accessibility', 'screenshot', 'overlay'],
    lastHeartbeat: Date.now() - 2000,
    registeredAt: Date.now() - 86400000 * 15,
    explorationEnabled: false,
    explorationSupported: true,
    blockedKeywords: ['支付', '密码'],
  },
  {
    deviceId: 'dev_3z11kf2e',
    ownerId: 'user_001',
    deviceName: 'Xiaomi 13',
    model: 'Xiaomi 13',
    osVersion: 'Android 14',
    status: 'offline',
    capabilities: ['accessibility'],
    lastHeartbeat: Date.now() - 3600000,
    registeredAt: Date.now() - 86400000 * 7,
    explorationEnabled: false,
    explorationSupported: false,
    blockedKeywords: [],
  },
];
