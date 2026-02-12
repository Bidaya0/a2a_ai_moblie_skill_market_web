/**
 * 能力市场 API 服务
 * 参考: doc/手机托管项目.md § 3.1.4
 */

import request from './request';
import { useAuthStore } from '@/stores/useAuthStore';
import type { MarketSkill, MarketQueryParams } from '@/types/market';
import type { SkillExecution } from '@/types/execution';
import type { PageResult } from '@/types/common';

// 获取当前用户 ID 的辅助函数
function getCurrentUserId(): string | null {
  const user = useAuthStore.getState().user;
  return user?.userId || null;
}

export const marketService = {
  /** 浏览市场能力 GET /api/market/skills */
  getMarketSkills: async (params?: MarketQueryParams): Promise<PageResult<MarketSkill>> => {
    return request.get('/market/skills', { params });
  },

  /** 获取能力详情 GET /api/market/skills/:id */
  getSkillDetail: async (skillId: string): Promise<MarketSkill> => {
    return request.get(`/market/skills/${skillId}`);
  },

  /** 调用能力 POST /api/market/skills/:id/execute */
  /** 注意：新技能设计为场景化，不需要参数，input 参数保留用于向后兼容 */
  executeSkill: async (skillId: string, input: Record<string, unknown> = {}): Promise<SkillExecution> => {
    const callerId = getCurrentUserId();
    if (!callerId) throw new Error('未登录');
    return request.post(`/market/skills/${skillId}/execute`, { input_params: input }, { params: { caller_id: callerId } });
  },
};
