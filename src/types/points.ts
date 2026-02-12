/**
 * 点数系统相关类型定义
 * 参考: doc/手机托管项目.md § 3.2.3
 */

import type { SkillCategory } from './skill';

// 用户积分账户
export interface PointsAccount {
  userId: string;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  frozenPoints: number;        // 冻结中（正在执行的任务预扣）
  autoDelegate: AutoDelegateConfig;
}

// 自动托管配置
export interface AutoDelegateConfig {
  enabled: boolean;
  maxPointsPerTask: number;    // 单次任务最大点数
  maxPointsPerDay: number;     // 每日最大消耗点数
  allowedCategories: SkillCategory[];
}

// 点数交易记录
export interface PointsTransaction {
  transactionId: string;
  userId: string;
  type: TransactionType;
  amount: number;              // 正数=收入，负数=支出
  balance: number;             // 交易后余额
  relatedExecutionId?: string;
  description: string;
  createdAt: number;
}

export type TransactionType =
  | 'earn_hosting'           // 设备在线奖励
  | 'earn_service'           // 能力被调用收入
  | 'spend_execution'        // 调用他人能力
  | 'spend_auto_delegate'    // 自动托管消费
  | 'bonus_register'         // 注册奖励
  | 'refund';                // 执行失败退款
