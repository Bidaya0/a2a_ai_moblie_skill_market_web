/**
 * 系统设置 API 服务
 */

import request from './request';
import type { UserInfo } from '@/types/auth';

export interface NotificationPreferences {
  channels: { email: boolean; browser: boolean; wechat: boolean };
  events: { taskCompleted: boolean; taskFailed: boolean; deviceStatusChanged: boolean; pointsChanged: boolean; systemNotice: boolean };
}

export interface UserPreferences {
  darkMode: boolean;
  lowBalanceAlert: boolean;
  deviceOfflineAlert: boolean;
}

export const settingsService = {
  /** 更新个人资料 PUT /api/user/profile */
  updateProfile: async (data: Partial<Pick<UserInfo, 'username' | 'email'>>): Promise<void> => {
    return request.put('/user/profile', data);
  },

  /** 上传头像 POST /api/user/avatar */
  uploadAvatar: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('avatar', file);
    return request.post('/user/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /** 获取通知偏好 GET /api/user/notifications */
  getNotificationPreferences: async (): Promise<NotificationPreferences> => {
    return request.get('/user/notifications');
  },

  /** 更新通知偏好 PUT /api/user/notifications */
  updateNotificationPreferences: async (data: Partial<NotificationPreferences>): Promise<void> => {
    return request.put('/user/notifications', data);
  },

  /** 获取用户偏好设置 GET /api/user/preferences */
  getUserPreferences: async (): Promise<UserPreferences> => {
    return request.get('/user/preferences');
  },

  /** 更新用户偏好设置 PUT /api/user/preferences */
  updateUserPreferences: async (data: Partial<UserPreferences>): Promise<void> => {
    return request.put('/user/preferences', data);
  },

  /** 重新生成 API Key POST /api/user/api-key/regenerate */
  regenerateApiKey: async (): Promise<{ apiKey: string }> => {
    return request.post('/user/api-key/regenerate');
  },
};
