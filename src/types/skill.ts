/**
 * 技能中心相关类型定义
 * 参考: doc/手机托管项目.md § 2.2.3
 */

// 技能分类
export type SkillCategory =
  | 'food_delivery'    // 外卖
  | 'transportation'   // 出行
  | 'shopping'         // 购物
  | 'social'           // 社交
  | 'information'      // 资讯
  | 'finance'          // 金融
  | 'entertainment'    // 娱乐
  | 'utility';         // 工具

// 已发布的技能
export interface PublishedSkill {
  skillId: string;
  deviceId: string;
  ownerId: string;
  name: string;
  description: string;
  category: SkillCategory;
  appPackage: string;
  appName: string;
  inputSchema?: object;
  outputSchema?: object;
  prompt: string;            // 下发给设备客户端的场景化提示词，完全自包含，不需要参数占位符
  isPublic: boolean;         // 是否公开到能力市场
  pointsCost: number;        // 单次调用消耗点数
  maxConcurrency: number;    // 最大并发数
  status: 'active' | 'paused' | 'offline';
  totalExecutions: number;
  avgExecutionTime: number;  // 平均执行耗时(ms)
  successRate: number;       // 成功率 0-1
  createdAt: number;
}

// 技能模板（系统预置，扫描设备后匹配推荐）
export interface SkillTemplate {
  templateId: string;
  appPackage: string;
  appName: string;
  skills: {
    name: string;
    description: string;
    inputSchema?: object;
    outputSchema?: object;
    defaultPointsCost: number;
    category?: SkillCategory;
  }[];
}

// 发布技能请求
export interface PublishSkillDTO {
  deviceId: string;
  name: string;
  description: string;
  category: SkillCategory;
  appPackage: string;
  appName: string;
  pointsCost: number;
  isPublic: boolean;
  inputSchema?: object;
  outputSchema?: object;
  prompt?: string;  // 下发给设备客户端的场景化提示词，完全自包含，不需要参数占位符
}
