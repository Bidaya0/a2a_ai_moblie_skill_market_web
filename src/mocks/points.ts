/**
 * 点数系统 Mock 数据
 */

import type { PointsAccount, PointsTransaction } from '@/types/points';

export const mockPointsAccount: PointsAccount = {
  userId: 'user_001',
  balance: 2450,
  totalEarned: 5600,
  totalSpent: 3150,
  frozenPoints: 25, // 正在执行的抖音采集预扣
  autoDelegate: {
    enabled: true,
    maxPointsPerTask: 50,
    maxPointsPerDay: 500,
    allowedCategories: ['social', 'entertainment'],
  },
};

export const mockTransactions: PointsTransaction[] = [
  {
    transactionId: 'txn_001',
    userId: 'user_001',
    type: 'spend_execution',
    amount: -10,
    balance: 2450,
    relatedExecutionId: 'exec_8a7b2',
    description: '微信朋友圈自动点赞 (exec_8a7...b2)',
    createdAt: Date.now() - 120000,
  },
  {
    transactionId: 'txn_002',
    userId: 'user_001',
    type: 'earn_service',
    amount: 45,
    balance: 2460,
    description: '设备 Pixel 6 Pro 完成采集任务',
    createdAt: Date.now() - 7200000,
  },
  {
    transactionId: 'txn_003',
    userId: 'user_001',
    type: 'earn_hosting',
    amount: 8,
    balance: 2415,
    description: '设备在线奖励 (Pixel 6 Pro, 8小时)',
    createdAt: Date.now() - 28800000,
  },
  {
    transactionId: 'txn_004',
    userId: 'user_001',
    type: 'bonus_register',
    amount: 100,
    balance: 2407,
    description: '新用户注册奖励',
    createdAt: Date.now() - 86400000,
  },
];
