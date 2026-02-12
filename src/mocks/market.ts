/**
 * 能力市场 Mock 数据
 */

import type { MarketSkill } from '@/types/market';

export const mockMarketSkills: MarketSkill[] = [
  {
    skillId: 'mkt_001',
    name: '微信朋友圈自动点赞',
    description: '自动浏览朋友圈并对前10条内容进行点赞，支持配置排除关键词和特定好友。',
    category: 'social',
    appName: '微信',
    pointsCost: 10,
    rating: 4.8,
    totalExecutions: 5200,
    successRate: 0.98,
    avgExecutionTime: 45000,
    publisherName: 'DevMaster',
    publisherRating: 4.9,
    isAvailable: true,
    queueLength: 0,
  },
  {
    skillId: 'mkt_002',
    name: '抖音视频评论采集',
    description: '指定视频链接，自动采集前500条评论内容、用户ID及点赞数，导出为Excel。',
    category: 'entertainment',
    appName: '抖音',
    pointsCost: 25,
    rating: 4.9,
    totalExecutions: 2100,
    successRate: 0.95,
    avgExecutionTime: 120000,
    publisherName: 'DataHunter',
    publisherRating: 4.7,
    isAvailable: true,
    queueLength: 2,
  },
  {
    skillId: 'mkt_003',
    name: '京东每日签到合集',
    description: '自动完成京东系APP的所有每日签到任务，领取京豆和红包。',
    category: 'shopping',
    appName: '京东',
    pointsCost: 50,
    rating: 4.5,
    totalExecutions: 1050,
    successRate: 0.92,
    avgExecutionTime: 90000,
    publisherName: 'ShopBot',
    publisherRating: 4.5,
    isAvailable: true,
    queueLength: 0,
  },
];
