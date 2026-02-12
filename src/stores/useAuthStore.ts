/**
 * 用户认证状态管理
 * 管理 Token、用户信息、登录/登出操作
 */

import { create } from 'zustand';
import type { UserInfo } from '@/types/auth';
import { storage } from '@/utils/storage';
import { STORAGE_KEYS } from '@/utils/constants';
import { authService } from '@/services/authService';

interface AuthState {
  token: string | null;
  user: UserInfo | null;
  isAuthenticated: boolean;
  isCheckingSession: boolean; // 是否正在检查 session

  // Actions
  login: (token: string, user: UserInfo) => void;
  logout: () => void;
  restoreSession: () => void; // 从 localStorage 恢复登录态（不验证）
  checkAndRestoreSession: () => Promise<void>; // 验证并恢复 session
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isCheckingSession: false,

  login: (token, user) => {
    // 持久化到 localStorage
    storage.set(STORAGE_KEYS.TOKEN, token);
    storage.set(STORAGE_KEYS.USER_INFO, user);
    set({ token, user, isAuthenticated: true });
  },

  logout: () => {
    storage.remove(STORAGE_KEYS.TOKEN);
    storage.remove(STORAGE_KEYS.USER_INFO);
    set({ token: null, user: null, isAuthenticated: false });
  },

  restoreSession: () => {
    // 页面刷新时从 localStorage 恢复（不验证，仅用于快速恢复 UI 状态）
    const token = storage.get<string>(STORAGE_KEYS.TOKEN);
    const user = storage.get<UserInfo>(STORAGE_KEYS.USER_INFO);
    if (token && user) {
      set({ token, user, isAuthenticated: true });
    }
  },

  checkAndRestoreSession: async () => {
    // 如果正在检查，避免重复调用
    if (get().isCheckingSession) {
      return;
    }

    set({ isCheckingSession: true });

    try {
      // 先从 localStorage 恢复 token 和 user（用于快速显示 UI）
      const token = storage.get<string>(STORAGE_KEYS.TOKEN);
      const user = storage.get<UserInfo>(STORAGE_KEYS.USER_INFO);

      if (!token || !user) {
        // 没有本地存储的登录信息，直接清除状态
        set({ token: null, user: null, isAuthenticated: false, isCheckingSession: false });
        return;
      }

      // 先设置本地状态（用于快速显示）
      set({ token, user, isAuthenticated: true });

      // 调用后端验证 session
      const result = await authService.checkSession();

      if (result.valid && result.user) {
        // Session 有效，更新用户信息（可能后端返回的用户信息更新）
        storage.set(STORAGE_KEYS.USER_INFO, result.user);
        set({ token, user: result.user, isAuthenticated: true, isCheckingSession: false });
      } else {
        // Session 无效，清除本地存储
        storage.remove(STORAGE_KEYS.TOKEN);
        storage.remove(STORAGE_KEYS.USER_INFO);
        set({ token: null, user: null, isAuthenticated: false, isCheckingSession: false });
      }
    } catch (error) {
      // 验证失败，清除本地存储
      console.error('Session 验证失败:', error);
      storage.remove(STORAGE_KEYS.TOKEN);
      storage.remove(STORAGE_KEYS.USER_INFO);
      set({ token: null, user: null, isAuthenticated: false, isCheckingSession: false });
    }
  },
}));
