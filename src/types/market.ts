/**
 * 能力市场相关类型定义
 * 参考: doc/手机托管项目.md § 3.1.3
 */

import type { SkillCategory } from './skill';

// 市场中的能力展示
export interface MarketSkill {
  skillId: string;
  name: string;
  description: string;
  category: SkillCategory;
  appName: string;
  pointsCost: number;
  rating: number;              // 平均评分 1-5
  totalExecutions: number;
  successRate: number;
  avgExecutionTime: number;    // 平均耗时(ms)
  publisherName: string;       // 发布者昵称（脱敏）
  publisherRating: number;     // 发布者信誉分
  isAvailable: boolean;        // 当前是否可调用
  queueLength: number;         // 当前排队数
}

// 市场查询参数
export interface MarketQueryParams {
  page?: number;
  pageSize?: number;
  category?: SkillCategory;
  keyword?: string;
  sortBy?: 'rating' | 'executions' | 'newest';
}
