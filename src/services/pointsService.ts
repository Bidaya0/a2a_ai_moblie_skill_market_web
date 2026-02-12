/**
 * 点数系统 API 服务
 * 参考: doc/手机托管项目.md § 3.2.4
 */

import request from './request';
import { useAuthStore } from '@/stores/useAuthStore';
import type { PointsAccount, PointsTransaction, AutoDelegateConfig } from '@/types/points';
import type { PageResult, PaginationParams } from '@/types/common';

// 获取当前用户 ID 的辅助函数
function getCurrentUserId(): string | null {
  const user = useAuthStore.getState().user;
  return user?.userId || null;
}

export const pointsService = {
  /** 获取点数余额 GET /api/points/balance */
  getBalance: async (): Promise<PointsAccount> => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('未登录');
    return request.get('/points/balance', { params: { user_id: userId } });
  },

  /** 获取交易记录 GET /api/points/transactions */
  getTransactions: async (params?: PaginationParams): Promise<PageResult<PointsTransaction>> => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('未登录');
    return request.get('/points/transactions', { params: { ...params, user_id: userId } });
  },

  /** 获取自动托管配置 GET /api/points/auto-delegate */
  getAutoDelegateConfig: async (): Promise<AutoDelegateConfig> => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('未登录');
    return request.get('/points/auto-delegate', { params: { user_id: userId } });
  },

  /** 更新自动托管配置 PUT /api/points/auto-delegate */
  updateAutoDelegateConfig: async (config: Partial<AutoDelegateConfig>): Promise<void> => {
    const userId = getCurrentUserId();
    if (!userId) throw new Error('未登录');
    return request.put('/points/auto-delegate', config, { params: { user_id: userId } });
  },
};
