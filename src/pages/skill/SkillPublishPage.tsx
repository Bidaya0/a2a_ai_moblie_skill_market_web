/**
 * 技能发布页 —— 简化版：用户只需选择类别，AI 自动生成并发布
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Select, Typography, message, Spin, Alert } from 'antd';
import { ArrowLeftOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { skillService } from '@/services/skillService';
import { SKILL_CATEGORY_MAP } from '@/utils/constants';
import type { SkillCategory } from '@/types/skill';

export default function SkillPublishPage() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | null>(null);
  const [publishing, setPublishing] = useState(false);

  const categoryOptions = Object.entries(SKILL_CATEGORY_MAP).map(([value, label]) => ({
    value: value as SkillCategory,
    label,
  }));

  // 自动发布技能
  const handleAutoPublish = async () => {
    if (!selectedCategory) {
      message.warning('请先选择技能类别');
      return;
    }

    setPublishing(true);
    try {
      const skill = await skillService.autoPublishSkill(selectedCategory);
      message.success('技能发布成功！AI 已自动选择设备、设计技能并发布');
      setTimeout(() => navigate('/skills'), 1500);
    } catch (err: any) {
      message.error(err?.message || '发布失败，请重试');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/skills')} className="!px-0 mb-6 text-gray-500">
        返回技能列表
      </Button>

      <Card className="shadow-sm">
        <div className="text-center mb-8">
          <ThunderboltOutlined className="text-5xl text-blue-500 mb-4" />
          <Typography.Title level={3}>AI 自动发布技能</Typography.Title>
          <Typography.Paragraph type="secondary" className="text-base">
            只需选择你倾向的技能类别，AI 将自动为你选择设备、设计技能并发布
          </Typography.Paragraph>
        </div>

        <Alert
          message="智能发布"
          description="系统会自动分析你的设备、已安装应用，并基于你选择的类别设计一个完整的技能。你无需手动填写任何信息。"
          type="info"
          showIcon
          className="mb-6"
        />

        <div className="space-y-6">
          <div>
            <Typography.Text strong className="text-base block mb-3">
              选择技能类别
            </Typography.Text>
            <Select
              size="large"
              placeholder="请选择你倾向的技能类别"
              options={categoryOptions}
              value={selectedCategory}
              onChange={(value) => setSelectedCategory(value)}
              className="w-full"
              disabled={publishing}
            />
            <Typography.Paragraph type="secondary" className="mt-2 text-sm">
              选择类别后，AI 会根据你的设备情况自动设计一个相关技能
            </Typography.Paragraph>
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              type="primary"
              size="large"
              icon={<ThunderboltOutlined />}
              loading={publishing}
              onClick={handleAutoPublish}
              disabled={!selectedCategory}
              className="min-w-[120px]"
            >
              {publishing ? 'AI 正在生成中...' : 'AI 自动发布'}
            </Button>
          </div>
        </div>

        {publishing && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Spin />
              <div>
                <Typography.Text strong>AI 正在工作</Typography.Text>
                <Typography.Paragraph type="secondary" className="mb-0 text-sm">
                  正在分析设备、选择应用、设计技能并发布，请稍候...
                </Typography.Paragraph>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
