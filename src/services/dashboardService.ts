/**
 * 工作台聚合数据 API
 */

import request from './request';

// 工作台概览数据结构
export interface DashboardSummary {
  devices: { online: number; total: number };
  todayEarnings: { amount: number; changePercent: number; yesterdaySame: number };
  todayTasks: { total: number; running: number };
  alerts: { count: number; latestMessage: string; latestDeviceId?: string };
}

export const dashboardService = {
  /** 获取工作台概览 GET /api/dashboard/summary */
  getSummary: async (): Promise<DashboardSummary> => {
    return request.get('/dashboard/summary');
  },
};
