/**
 * 我的技能列表页 —— 展示并管理已发布技能
 * 参考 test.html #skills (Zapier 风格 Toggle 开关)
 */

import { useEffect, useState, useCallback } from 'react';
import { Button, Switch, Typography, Space, message, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import {
  RocketOutlined, EllipsisOutlined, MessageOutlined, VideoCameraOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { skillService } from '@/services/skillService';
import { formatPoints, formatPercent } from '@/utils/format';
import { SKILL_CATEGORY_MAP } from '@/utils/constants';
import type { PublishedSkill } from '@/types/skill';

const { Text, Title, Paragraph } = Typography;

// 技能图标颜色映射
const SKILL_ICON_STYLES: Record<string, { bg: string; color: string; icon: React.ReactNode }> = {
  social: { bg: 'bg-blue-100', color: 'text-blue-600', icon: <MessageOutlined className="text-2xl" /> },
  entertainment: { bg: 'bg-purple-100', color: 'text-purple-600', icon: <VideoCameraOutlined className="text-2xl" /> },
};

export default function SkillListPage() {
  const navigate = useNavigate();
  const [skills, setSkills] = useState<PublishedSkill[]>([]);
  const [loading, setLoading] = useState(false);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    try {
      const data = await skillService.getMySkills();
      setSkills(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSkills(); }, [loadSkills]);

  // 切换技能上架/暂停
  const handleToggle = async (skill: PublishedSkill, checked: boolean) => {
    if (checked) {
      await skillService.resumeSkill(skill.skillId);
      message.success(`${skill.name} 已上架`);
    } else {
      await skillService.pauseSkill(skill.skillId);
      message.info(`${skill.name} 已暂停`);
    }
    loadSkills();
  };

  // 更多操作菜单
  const getMenuItems = (skill: PublishedSkill): MenuProps['items'] => [
    { key: 'edit', label: '编辑技能', onClick: () => navigate(`/skills/${skill.skillId}`) },
    { key: 'delete', label: '下架删除', danger: true, onClick: async () => {
      await skillService.deleteSkill(skill.skillId);
      message.success('技能已下架');
      loadSkills();
    }},
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* 标题栏 */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <Title level={4} className="!mb-1">我的技能库</Title>
          <Paragraph type="secondary" className="!mb-0">管理您发布的自动化能力，控制上下架状态。</Paragraph>
        </div>
        <Button type="primary" icon={<RocketOutlined />} onClick={() => navigate('/skills/publish')}>
          发布新技能
        </Button>
      </div>

      {/* 技能卡片列表 */}
      <div className="space-y-4">
        {skills.map((skill) => {
          const iconStyle = SKILL_ICON_STYLES[skill.category] || SKILL_ICON_STYLES.social;
          const isActive = skill.status === 'active';

          return (
            <div
              key={skill.skillId}
              className={`bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between ${!isActive ? 'opacity-70' : ''}`}
            >
              {/* 左侧：图标 + 信息 */}
              <div className="flex items-center mb-4 md:mb-0">
                <div className={`w-12 h-12 rounded-lg ${iconStyle.bg} ${iconStyle.color} flex items-center justify-center mr-4`}>
                  {iconStyle.icon}
                </div>
                <div>
                  <div className="flex items-center">
                    <Text strong className="mr-2">{skill.name}</Text>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {isActive ? '已上架' : '已暂停'}
                    </span>
                  </div>
                  <Text type="secondary" className="text-sm">
                    运行于: <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                      {/* TODO: 从设备列表关联设备名 */}
                      {skill.deviceId.slice(0, 12)}
                    </code>
                    {' '}• 定价: {skill.pointsCost} pts
                    {' '}• {SKILL_CATEGORY_MAP[skill.category]}
                  </Text>
                </div>
              </div>

              {/* 右侧：指标 + 开关 + 菜单 */}
              <div className="flex items-center space-x-8 w-full md:w-auto justify-between md:justify-end">
                <div className="text-right hidden md:block">
                  <Text strong>{formatPoints(skill.totalExecutions)}</Text>
                  <div className="text-xs text-gray-400">累计调用</div>
                </div>
                <div className="text-right hidden md:block">
                  <Text strong>{skill.successRate > 0 ? formatPercent(skill.successRate) : '--'}</Text>
                  <div className="text-xs text-gray-400">成功率</div>
                </div>
                <Switch
                  checked={isActive}
                  onChange={(checked) => handleToggle(skill, checked)}
                />
                <Dropdown menu={{ items: getMenuItems(skill) }} trigger={['click']}>
                  <Button type="text" icon={<EllipsisOutlined className="text-xl" />} />
                </Dropdown>
              </div>
            </div>
          );
        })}

        {!loading && skills.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            还没有发布过技能，点击"发布新技能"开始吧！
          </div>
        )}
      </div>
    </div>
  );
}
