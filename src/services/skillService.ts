/**
 * 技能 API 服务
 * 参考: doc/手机托管项目.md § 2.2.4
 */

import request from './request';
import { useAuthStore } from '@/stores/useAuthStore';
import type { PublishedSkill, PublishSkillDTO, SkillTemplate } from '@/types/skill';

// 获取当前用户 ID 的辅助函数
function getCurrentUserId(): string | null {
  const user = useAuthStore.getState().user;
  return user?.userId || null;
}

export const skillService = {
  /** 获取我发布的所有技能 GET /api/skills/mine */
  getMySkills: async (): Promise<PublishedSkill[]> => {
    const ownerId = getCurrentUserId();
    if (!ownerId) throw new Error('未登录');
    return request.get('/skills/mine', { params: { owner_id: ownerId } });
  },

  /** 获取技能详情 GET /api/skills/:id */
  getSkillDetail: async (skillId: string): Promise<PublishedSkill> => {
    return request.get(`/skills/${skillId}`);
  },

  /** 扫描设备可发布技能 GET /api/skills/scan/:deviceId */
  scanDeviceSkills: async (deviceId: string): Promise<SkillTemplate[]> => {
    const response = await request.get(`/skills/scan/${deviceId}`);
    // 后端返回格式: { templates: [...] }，需要提取 templates 数组
    return (response as any).templates || response;
  },

  /** 发布技能 POST /api/skills/publish */
  publishSkill: async (data: PublishSkillDTO): Promise<PublishedSkill> => {
    const ownerId = getCurrentUserId();
    if (!ownerId) throw new Error('未登录');
    return request.post('/skills/publish', data, { params: { owner_id: ownerId } });
  },

  /** 更新技能 PUT /api/skills/:id */
  updateSkill: async (skillId: string, data: Partial<PublishedSkill>): Promise<void> => {
    return request.put(`/skills/${skillId}`, data);
  },

  /** 暂停技能 POST /api/skills/:id/pause */
  pauseSkill: async (skillId: string): Promise<void> => {
    return request.post(`/skills/${skillId}/pause`);
  },

  /** 恢复技能 POST /api/skills/:id/resume */
  resumeSkill: async (skillId: string): Promise<void> => {
    return request.post(`/skills/${skillId}/resume`);
  },

  /** 下架技能 DELETE /api/skills/:id */
  deleteSkill: async (skillId: string): Promise<void> => {
    return request.delete(`/skills/${skillId}`);
  },

  /** 生成技能提示词 POST /api/skills/generate-prompt */
  generatePrompt: async (data: {
    skillName: string;
    skillDescription: string;
    appName: string;
    appPackage: string;
  }): Promise<{ prompt: string }> => {
    return request.post('/skills/generate-prompt', {
      skill_name: data.skillName,
      skill_description: data.skillDescription,
      app_name: data.appName,
      app_package: data.appPackage,
    });
  },

  /** 自动发布技能 POST /api/skills/auto-publish - AI 自动选择设备、设计技能并发布 */
  autoPublishSkill: async (category: string): Promise<PublishedSkill> => {
    return request.post('/skills/auto-publish', { category });
  },
};
