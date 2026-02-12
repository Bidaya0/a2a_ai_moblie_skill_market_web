/**
 * 技能 Mock 数据
 */

import type { PublishedSkill } from '@/types/skill';

export const mockMySkills: PublishedSkill[] = [
  {
    skillId: 'skill_001',
    deviceId: 'dev_8x92ka1b',
    ownerId: 'user_001',
    name: '微信朋友圈自动点赞',
    description: '自动浏览朋友圈并对前10条内容进行点赞，支持配置排除关键词和特定好友。',
    category: 'social',
    appPackage: 'com.tencent.mm',
    appName: '微信',
    pointsCost: 10,
    isPublic: true,
    maxConcurrency: 1,
    status: 'active',
    totalExecutions: 1204,
    avgExecutionTime: 45000,
    successRate: 0.98,
    createdAt: Date.now() - 86400000 * 20,
  },
  {
    skillId: 'skill_002',
    deviceId: 'dev_7y21kc9d',
    ownerId: 'user_001',
    name: '抖音视频评论采集',
    description: '指定视频链接，自动采集前500条评论内容、用户ID及点赞数，导出为Excel。',
    category: 'entertainment',
    appPackage: 'com.ss.android.ugc.aweme',
    appName: '抖音',
    pointsCost: 25,
    isPublic: true,
    maxConcurrency: 1,
    status: 'paused',
    totalExecutions: 45,
    avgExecutionTime: 120000,
    successRate: 0,
    createdAt: Date.now() - 86400000 * 5,
  },
];
