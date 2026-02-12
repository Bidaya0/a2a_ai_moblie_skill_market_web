/**
 * 设备管理相关类型定义
 * 参考: doc/手机托管项目.md § 2.1.4
 */

// 托管设备
export interface ManagedDevice {
  deviceId: string;           // 设备唯一标识
  ownerId: string;            // 绑定的用户 ID
  deviceName: string;         // 用户自定义名称
  model: string;              // 设备型号
  osVersion: string;          // Android 版本
  status: DeviceStatus;
  capabilities: string[];     // 已授予的能力列表
  lastHeartbeat: number;      // 最后心跳时间戳
  registeredAt: number;       // 注册时间
  // 探索模式相关
  explorationEnabled: boolean;
  explorationSupported: boolean;
  blockedKeywords: string[];  // 安全拦截词列表
}

export type DeviceStatus = 'online' | 'offline' | 'busy' | 'error';

// 注册设备请求
export interface RegisterDeviceDTO {
  deviceId: string;
  deviceName: string;
}

// 安全拦截配置
export interface SafetyConfig {
  deviceId: string;
  systemBlockedKeywords: string[];  // 系统默认拦截词（不可删除）
  userBlockedKeywords: string[];    // 用户自定义拦截词
  blockAction: 'stop_and_notify' | 'skip_and_continue' | 'ask_confirmation';
}

// 探索模式配置
export interface ExplorationConfig {
  enabled: boolean;
  supported: boolean;
  reasons: string[];  // 不支持时的原因列表
}
