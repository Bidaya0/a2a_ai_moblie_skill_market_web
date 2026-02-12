/**
 * 设备管理 API 服务
 * 参考: doc/手机托管项目.md § 2.1.5
 */

import request from './request';
import { useAuthStore } from '@/stores/useAuthStore';
import type { ManagedDevice, RegisterDeviceDTO, SafetyConfig } from '@/types/device';

// 获取当前用户 ID 的辅助函数
function getCurrentUserId(): string | null {
  const user = useAuthStore.getState().user;
  return user?.userId || null;
}

export const deviceService = {
  /** 获取当前用户的所有托管设备 GET /api/devices */
  getDevices: async (): Promise<ManagedDevice[]> => {
    // 不再需要owner_id参数，后端会自动从session获取
    return request.get('/devices');
  },

  /** 获取或创建设备注册token GET /api/devices/registration-token */
  getRegistrationToken: async (): Promise<string> => {
    const response = await request.get<{ token: string }>('/devices/registration-token');
    return (response as any).token;
  },

  /** 强制生成新的设备注册token POST /api/devices/registration-token */
  generateRegistrationToken: async (): Promise<string> => {
    const response = await request.post<{ token: string }>('/devices/registration-token');
    return (response as any).token;
  },

  /** 获取设备详情 GET /api/devices/:id */
  getDeviceDetail: async (deviceId: string): Promise<ManagedDevice> => {
    return request.get(`/devices/${deviceId}`);
  },

  /** 注册新设备 POST /api/devices/register 
   * @param data 设备注册信息
   * @param token 可选的注册token（客户端使用），如果不提供则使用owner_id（向后兼容）
   */
  registerDevice: async (data: RegisterDeviceDTO, token?: string): Promise<ManagedDevice> => {
    if (token) {
      // 使用token注册（客户端使用）
      return request.post('/devices/register', { ...data, token });
    } else {
      // 向后兼容：使用owner_id注册
      const ownerId = getCurrentUserId();
      if (!ownerId) throw new Error('未登录或未提供token');
      return request.post('/devices/register', data, { params: { owner_id: ownerId } });
    }
  },

  /** 设备心跳上报 POST /api/devices/:id/heartbeat */
  heartbeat: async (deviceId: string): Promise<void> => {
    return request.post(`/devices/${deviceId}/heartbeat`);
  },

  /** 获取设备实时状态 GET /api/devices/:id/status */
  getDeviceStatus: async (deviceId: string): Promise<{ status: ManagedDevice['status']; battery?: number }> => {
    const response = await request.get<ManagedDevice>(`/devices/${deviceId}/status`);
    // 后端返回完整device对象，提取status和battery
    return { 
      status: (response.status as unknown) as ManagedDevice['status'], 
      battery: (response as any).battery 
    };
  },

  /** 更新设备信息 PUT /api/devices/:id */
  updateDevice: async (deviceId: string, data: Partial<ManagedDevice>): Promise<void> => {
    return request.put(`/devices/${deviceId}`, data);
  },

  /** 删除设备 DELETE /api/devices/:id */
  deleteDevice: async (deviceId: string): Promise<void> => {
    return request.delete(`/devices/${deviceId}`);
  },

  /** 获取探索模式配置 GET /api/devices/:id/exploration */
  getExplorationConfig: async (deviceId: string): Promise<{ enabled: boolean; supported: boolean; reasons: string[] }> => {
    return request.get(`/devices/${deviceId}/exploration`);
  },

  /** 更新探索模式 PUT /api/devices/:id/exploration */
  updateExplorationConfig: async (deviceId: string, config: { enabled: boolean }): Promise<void> => {
    return request.put(`/devices/${deviceId}/exploration`, config);
  },

  /** 获取安全拦截词 GET /api/devices/:id/safety */
  getSafetyConfig: async (deviceId: string): Promise<SafetyConfig> => {
    return request.get(`/devices/${deviceId}/safety`);
  },

  /** 更新安全拦截词 PUT /api/devices/:id/safety */
  updateSafetyConfig: async (deviceId: string, keywords: string[]): Promise<void> => {
    return request.put(`/devices/${deviceId}/safety`, { userBlockedKeywords: keywords });
  },

  /** 下发设备动作 POST /api/devices/:id/invoke */
  invokeAction: async (deviceId: string, description: string, timeoutMs?: number): Promise<{ actionId: string; invokeId: string; status: string }> => {
    return request.post(`/devices/${deviceId}/invoke`, { description, timeout_ms: timeoutMs });
  },

  /** 获取设备动作执行历史 GET /api/devices/:id/actions */
  getActionHistory: async (deviceId: string, limit?: number): Promise<any[]> => {
    return request.get(`/devices/${deviceId}/actions`, { params: { limit } });
  },

  /** 获取设备动作执行详情 GET /api/devices/:id/actions/:actionId */
  getActionDetail: async (deviceId: string, actionId: string): Promise<any> => {
    return request.get(`/devices/${deviceId}/actions/${actionId}`);
  },
};
