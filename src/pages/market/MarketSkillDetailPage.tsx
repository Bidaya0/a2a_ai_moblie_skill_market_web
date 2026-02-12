/**
 * 市场能力详情页 —— 能力信息 + 立即运行
 * 参考 test.html #market-detail
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Descriptions, Rate, Space, Tag, Typography, message, Modal, Input } from 'antd';
import { ArrowLeftOutlined, HeartOutlined, ThunderboltOutlined, MessageOutlined, VideoCameraOutlined, ShoppingCartOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { marketService } from '@/services/marketService';
import { usePointsStore } from '@/stores/usePointsStore';
import { SKILL_CATEGORY_MAP } from '@/utils/constants';
import { formatPoints, formatPercent, formatDuration } from '@/utils/format';
import type { MarketSkill } from '@/types/market';

// 图标映射
const ICONS: Record<string, React.ReactNode> = {
  social: <MessageOutlined className="text-4xl" />,
  entertainment: <VideoCameraOutlined className="text-4xl" />,
  shopping: <ShoppingCartOutlined className="text-4xl" />,
};
const GRADIENTS: Record<string, string> = {
  social: 'from-blue-500 to-cyan-400',
  entertainment: 'from-purple-500 to-pink-500',
  shopping: 'from-green-500 to-emerald-600',
};

export default function MarketSkillDetailPage() {
  const { skillId } = useParams<{ skillId: string }>();
  const navigate = useNavigate();
  const [skill, setSkill] = useState<MarketSkill | null>(null);
  const [executing, setExecuting] = useState(false);
  const { account, fetchBalance } = usePointsStore();

  useEffect(() => {
    if (skillId) marketService.getSkillDetail(skillId).then(setSkill);
    fetchBalance(); // 确保余额是最新的
  }, [skillId, fetchBalance]);

  if (!skill) return <div className="text-center py-16 text-gray-400">加载中...</div>;

  // 可用余额 = 总余额 - 冻结点数（正在执行的任务预扣）
  const availableBalance = (account?.balance ?? 0) - (account?.frozenPoints ?? 0);
  const balanceSufficient = availableBalance >= skill.pointsCost;

  // 立即运行 —— 含余额校验 + 确认弹窗
  const handleExecute = () => {
    // 余额不足时提示
    if (!balanceSufficient) {
      Modal.warning({
        title: '点数余额不足',
        content: `该能力需要 ${skill.pointsCost} pts，您当前可用余额为 ${formatPoints(availableBalance)} pts（含冻结 ${formatPoints(account?.frozenPoints ?? 0)} pts）。请先充值。`,
        okText: '去充值',
        onOk: () => navigate('/points'),
      });
      return;
    }

    // 确认弹窗
    Modal.confirm({
      title: '确认调用',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div className="mt-2 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">能力名称</span>
            <span className="font-medium">{skill.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">费用</span>
            <span className="font-medium text-orange-600">{skill.pointsCost} pts</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">可用余额</span>
            <span className="font-medium">{formatPoints(availableBalance)} pts</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">扣费后余额</span>
            <span className="font-medium">{formatPoints(availableBalance - skill.pointsCost)} pts</span>
          </div>
          {/* 注意：新技能设计为场景化，不需要参数输入 */}
          {/* 参数输入区域已移除，技能提示词已包含所有必要信息 */}
        </div>
      ),
      okText: '确认执行',
      cancelText: '取消',
      onOk: async () => {
        setExecuting(true);
        try {
          // 新技能是场景化的，不需要参数，直接执行
          const execution = await marketService.executeSkill(skill.skillId, {});
          message.success('任务已提交！正在跳转控制台...');
          fetchBalance(); // 刷新余额
          navigate(`/executions/${execution.executionId}`);
        } catch {
          message.error('调用失败');
        } finally {
          setExecuting(false);
        }
      },
    });
  };

  const gradient = GRADIENTS[skill.category] || 'from-gray-500 to-slate-600';
  const icon = ICONS[skill.category] || <ShoppingCartOutlined className="text-4xl" />;

  return (
    <div className="max-w-5xl mx-auto">
      <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/market')} className="!px-0 mb-4 text-gray-500">
        返回市场
      </Button>

      {/* 能力信息卡 */}
      <Card className="mb-6 shadow-sm !rounded-2xl" styles={{ body: { padding: 32 } }}>
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          {/* 图标 */}
          <div className={`w-24 h-24 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
            {icon}
          </div>

          {/* 信息 */}
          <div className="flex-1">
            <Typography.Title level={2} className="!mb-2">{skill.name}</Typography.Title>
            <Typography.Paragraph type="secondary" className="!text-lg !mb-4">
              {skill.description}
            </Typography.Paragraph>

            {/* 标签行 */}
            <div className="flex items-center flex-wrap gap-4 mb-8">
              <Tag color="orange" className="!px-3 !py-1 !text-sm !font-bold !m-0">{skill.pointsCost} pts / 次</Tag>
              <Space size={4}>
                <Rate disabled defaultValue={skill.rating} allowHalf className="!text-sm" />
                <span className="text-sm text-gray-500">{skill.rating}</span>
              </Space>
              <span className="text-sm text-gray-500">{formatPoints(skill.totalExecutions)} 次调用</span>
              <Tag className="!m-0">{SKILL_CATEGORY_MAP[skill.category]}</Tag>
            </div>

            {/* 操作按钮 */}
            <div className="space-y-2">
              <Space size={16}>
                <Button
                  type="primary"
                  size="large"
                  icon={<ThunderboltOutlined />}
                  loading={executing}
                  onClick={handleExecute}
                  className="!rounded-xl !font-bold !px-8 !shadow-lg"
                >
                  立即运行
                </Button>
                <Button size="large" icon={<HeartOutlined />} className="!rounded-xl !w-12" />
              </Space>
              {/* 余额不足提示 */}
              {!balanceSufficient && (
                <div className="text-xs text-red-500">
                  ⚠️ 余额不足（需 {skill.pointsCost} pts，可用 {formatPoints(availableBalance)} pts）
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* 详细指标 */}
      <Card title="能力指标" className="shadow-sm">
        <Descriptions column={{ xs: 1, sm: 2, md: 4 }}>
          <Descriptions.Item label="成功率">{formatPercent(skill.successRate)}</Descriptions.Item>
          <Descriptions.Item label="平均耗时">{formatDuration(skill.avgExecutionTime)}</Descriptions.Item>
          <Descriptions.Item label="发布者">{skill.publisherName}</Descriptions.Item>
          <Descriptions.Item label="发布者信誉">{skill.publisherRating} 分</Descriptions.Item>
          <Descriptions.Item label="当前可用">{skill.isAvailable ? '是' : '否'}</Descriptions.Item>
          <Descriptions.Item label="排队数">{skill.queueLength}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}
