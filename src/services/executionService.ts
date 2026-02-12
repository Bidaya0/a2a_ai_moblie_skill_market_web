/**
 * 执行记录 API 服务
 * 参考: doc/手机托管项目.md § 3.1.4
 */

import request from './request';
import { useAuthStore } from '@/stores/useAuthStore';
import type { SkillExecution, ExecutionQueryParams } from '@/types/execution';
import type { PageResult } from '@/types/common';

// 获取当前用户 ID 的辅助函数
function getCurrentUserId(): string | null {
  const user = useAuthStore.getState().user;
  return user?.userId || null;
}

export const executionService = {
  /** 获取调用记录列表 GET /api/market/executions */
  getExecutions: async (params?: ExecutionQueryParams): Promise<PageResult<SkillExecution>> => {
    const callerId = getCurrentUserId();
    if (!callerId) throw new Error('未登录');
    return request.get('/market/executions', { params: { ...params, caller_id: callerId } });
  },

  /** 获取执行详情 GET /api/market/executions/:id */
  getExecutionDetail: async (executionId: string): Promise<SkillExecution> => {
    return request.get(`/market/executions/${executionId}`);
  },

  /** 取消执行 POST /api/market/executions/:id/cancel */
  cancelExecution: async (executionId: string): Promise<void> => {
    return request.post(`/market/executions/${executionId}/cancel`);
  },
};
