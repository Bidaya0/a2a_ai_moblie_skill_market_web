/**
 * 能力市场首页 —— 搜索 + 分类 + 卡片网格
 * 参考 test.html #market (GPT Store 风格)
 */

import { useEffect, useState, useCallback } from 'react';
import { Input, Typography, Row, Col, Card, Tag, Rate, Space } from 'antd';
import { SearchOutlined, DownloadOutlined, ShoppingCartOutlined, MessageOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { marketService } from '@/services/marketService';
import { SKILL_CATEGORY_MAP } from '@/utils/constants';
import { formatPoints } from '@/utils/format';
import type { MarketSkill } from '@/types/market';
import type { SkillCategory } from '@/types/skill';

const { Text } = Typography;

// 分类标签
const CATEGORIES: { key: string; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'social', label: '社交媒体' },
  { key: 'shopping', label: '电商助手' },
  { key: 'entertainment', label: '数据采集' },
];

// 卡片图标渐变色
const CARD_GRADIENTS: Record<string, string> = {
  social: 'from-blue-500 to-cyan-400',
  entertainment: 'from-purple-500 to-pink-500',
  shopping: 'from-green-500 to-emerald-600',
  food_delivery: 'from-orange-500 to-red-400',
  utility: 'from-gray-500 to-slate-600',
};

const CARD_ICONS: Record<string, React.ReactNode> = {
  social: <MessageOutlined className="text-2xl" />,
  entertainment: <VideoCameraOutlined className="text-2xl" />,
  shopping: <ShoppingCartOutlined className="text-2xl" />,
};

export default function MarketHomePage() {
  const navigate = useNavigate();
  const [skills, setSkills] = useState<MarketSkill[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [keyword, setKeyword] = useState('');

  const loadSkills = useCallback(async () => {
    const params: Record<string, unknown> = {};
    if (activeCategory !== 'all') params.category = activeCategory;
    if (keyword) params.keyword = keyword;
    const res = await marketService.getMarketSkills(params as never);
    setSkills(res.items);
  }, [activeCategory, keyword]);

  useEffect(() => { loadSkills(); }, [loadSkills]);

  return (
    <div className="max-w-7xl mx-auto">
      {/* 搜索 + 分类 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <Input
          prefix={<SearchOutlined className="text-gray-400" />}
          placeholder="搜索能力 (例如: 抖音, 微信, 自动化)..."
          size="large"
          className="!w-full md:!w-96 !rounded-xl"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onPressEnter={loadSkills}
          allowClear
        />
        <Space wrap>
          {CATEGORIES.map((cat) => (
            <Tag.CheckableTag
              key={cat.key}
              checked={activeCategory === cat.key}
              onChange={() => setActiveCategory(cat.key)}
              className={`!px-4 !py-1.5 !rounded-full !text-sm !font-medium ${activeCategory === cat.key ? '' : '!bg-white !border !border-gray-200 !text-gray-600'}`}
            >
              {cat.label}
            </Tag.CheckableTag>
          ))}
        </Space>
      </div>

      {/* 热门推荐 */}
      <Typography.Title level={5} className="!mb-4">热门推荐</Typography.Title>

      <Row gutter={[24, 24]}>
        {skills.map((skill) => {
          const gradient = CARD_GRADIENTS[skill.category] || CARD_GRADIENTS.utility;
          const icon = CARD_ICONS[skill.category] || <ShoppingCartOutlined className="text-2xl" />;

          return (
            <Col xs={24} md={12} lg={8} key={skill.skillId}>
              <Card
                hoverable
                className="!rounded-xl !border-gray-200 group"
                styles={{ body: { padding: 20 } }}
                onClick={() => navigate(`/market/${skill.skillId}`)}
              >
                {/* 头部：图标 + 价格 */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-md`}>
                    {icon}
                  </div>
                  <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded">
                    {skill.pointsCost} pts/次
                  </span>
                </div>

                {/* 名称 + 描述 */}
                <Text strong className="text-lg block mb-1 group-hover:text-blue-500 transition-colors">
                  {skill.name}
                </Text>
                <Text type="secondary" className="text-sm block mb-4 line-clamp-2">
                  {skill.description}
                </Text>

                {/* 底部：评分 + 调用量 */}
                <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3">
                  <Space>
                    <Rate disabled defaultValue={skill.rating} count={1} className="!text-sm" />
                    <span>{skill.rating} ({formatPoints(skill.totalExecutions)})</span>
                  </Space>
                  <Space>
                    <DownloadOutlined />
                    <span>{formatPoints(skill.totalExecutions)}+ 调用</span>
                  </Space>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      {skills.length === 0 && (
        <div className="text-center py-16 text-gray-400">暂无匹配的能力</div>
      )}
    </div>
  );
}
