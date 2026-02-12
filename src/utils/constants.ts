/**
 * 全局常量定义 —— 避免代码中出现魔法字符串
 */

import type { SkillCategory } from '@/types/skill';
import type { DeviceStatus } from '@/types/device';
import type { ExecutionStatus } from '@/types/execution';
import type { TransactionType } from '@/types/points';

// 技能分类映射
export const SKILL_CATEGORY_MAP: Record<SkillCategory, string> = {
  food_delivery: '外卖',
  transportation: '出行',
  shopping: '购物',
  social: '社交',
  information: '资讯',
  finance: '金融',
  entertainment: '娱乐',
  utility: '工具',
};

// 设备状态映射
export const DEVICE_STATUS_MAP: Record<DeviceStatus, { label: string; color: string }> = {
  online:  { label: '在线', color: 'green' },
  offline: { label: '离线', color: 'default' },
  busy:    { label: '忙碌', color: 'blue' },
  error:   { label: '异常', color: 'red' },
};

// 执行状态映射
export const EXECUTION_STATUS_MAP: Record<ExecutionStatus, { label: string; color: string }> = {
  queued:    { label: '排队中', color: 'default' },
  running:   { label: '进行中', color: 'processing' },
  completed: { label: '成功',   color: 'success' },
  failed:    { label: '失败',   color: 'error' },
  cancelled: { label: '已取消', color: 'warning' },
};

// 交易类型映射
export const TRANSACTION_TYPE_MAP: Record<TransactionType, string> = {
  earn_hosting: '设备在线奖励',
  earn_service: '能力被调用收入',
  spend_execution: '调用能力消耗',
  spend_auto_delegate: '自动托管消费',
  bonus_register: '注册奖励',
  refund: '执行失败退款',
};

// 本地存储 Key
export const STORAGE_KEYS = {
  TOKEN: 'a2a_token',
  USER_INFO: 'a2a_user_info',
} as const;
