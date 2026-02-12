/**
 * 工作台首页 —— 概览面板
 * 数据全部从 dashboardService + executionService 获取
 */

import { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Typography, List, Button, Space, Progress } from 'antd';
import {
  MobileOutlined, DollarOutlined, ThunderboltOutlined, WarningOutlined,
  PlusCircleOutlined, ShopOutlined, WalletOutlined, RobotOutlined,
  CheckCircleFilled, LoadingOutlined, CloseCircleFilled,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { dashboardService, type DashboardSummary } from '@/services/dashboardService';
import { executionService } from '@/services/executionService';
import { usePointsStore } from '@/stores/usePointsStore';
import { formatRelativeTime } from '@/utils/format';
import type { SkillExecution } from '@/types/execution';

const { Text } = Typography;

export default function DashboardPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recentExecs, setRecentExecs] = useState<SkillExecution[]>([]);
  const fetchBalance = usePointsStore((s) => s.fetchBalance);

  useEffect(() => {
    // 并行加载概览数据、最近执行、点数余额
    dashboardService.getSummary().then(setSummary);
    executionService.getExecutions({ pageSize: 5 }).then((res) => setRecentExecs(res.items));
    fetchBalance();
  }, [fetchBalance]);

  const statusIcon = (status: string) => {
    if (status === 'completed') return <CheckCircleFilled className="text-green-500" />;
    if (status === 'running') return <LoadingOutlined spin className="text-yellow-500" />;
    return <CloseCircleFilled className="text-red-500" />;
  };

  // 概览数据未加载时显示 0
  const s = summary || { devices: { online: 0, total: 0 }, todayEarnings: { amount: 0, changePercent: 0, yesterdaySame: 0 }, todayTasks: { total: 0, running: 0 }, alerts: { count: 0, latestMessage: '', latestDeviceId: '' } };

  return (
    <div className="max-w-7xl mx-auto">
      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="mb-8">
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable onClick={() => navigate('/devices')} className="cursor-pointer">
            <Statistic title="在线设备" value={s.devices.online} suffix={`/ ${s.devices.total}`} prefix={<MobileOutlined />} />
            <Progress percent={s.devices.total > 0 ? Math.round((s.devices.online / s.devices.total) * 100) : 0} size="small" showInfo={false} className="mt-3" />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable onClick={() => navigate('/points')} className="cursor-pointer">
            <Statistic title="今日预估收益" value={s.todayEarnings.amount} suffix="pts" prefix={<DollarOutlined />} valueStyle={{ color: '#52c41a' }} />
            <Text type="secondary" className="text-xs mt-2 block">
              {s.todayEarnings.changePercent > 0 ? '↑' : '↓'} {Math.abs(s.todayEarnings.changePercent)}% 较昨日 ({s.todayEarnings.yesterdaySame} pts)
            </Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable onClick={() => navigate('/executions')} className="cursor-pointer">
            <Statistic title="今日执行任务" value={s.todayTasks.total} prefix={<ThunderboltOutlined />} />
            <Text type="secondary" className="text-xs mt-2 block">运行中 {s.todayTasks.running} 个</Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic title="异常告警" value={s.alerts.count} prefix={<WarningOutlined />} valueStyle={s.alerts.count > 0 ? { color: '#ff4d4f' } : undefined} />
            {s.alerts.count > 0 && (
              <Text type="secondary" className="text-xs mt-2 block cursor-pointer hover:underline text-red-500" onClick={() => s.alerts.latestDeviceId && navigate(`/devices/${s.alerts.latestDeviceId}`)}>
                查看: {s.alerts.latestMessage}
              </Text>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        {/* 最近执行记录 */}
        <Col xs={24} lg={16}>
          <Card title="最近执行记录" extra={<Button type="link" onClick={() => navigate('/executions')}>查看全部</Button>} className="shadow-sm">
            <List
              dataSource={recentExecs}
              locale={{ emptyText: '暂无执行记录' }}
              renderItem={(item) => (
                <List.Item
                  className="cursor-pointer hover:bg-gray-50 !px-2 rounded transition-colors"
                  onClick={() => navigate(`/executions/${item.executionId}`)}
                  extra={
                    <div className="text-right">
                      <div className="text-sm font-medium">{item.pointsCharged > 0 ? `-${item.pointsCharged} pts` : '--'}</div>
                      <div className="text-xs text-gray-400">{formatRelativeTime(item.createdAt)}</div>
                    </div>
                  }
                >
                  <List.Item.Meta
                    avatar={<div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">{statusIcon(item.status)}</div>}
                    title={<Text className="!text-sm">{item.skillName}</Text>}
                    description={
                      <Text type="secondary" className="!text-xs">
                        {item.deviceName} • {item.status === 'running' ? '执行中...' : item.status === 'failed' ? item.errorMessage : `耗时 ${item.completedAt && item.startedAt ? Math.round((item.completedAt - item.startedAt) / 1000) + 's' : '--'}`}
                      </Text>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 快捷入口 + 系统状态 */}
        <Col xs={24} lg={8}>
          <Space direction="vertical" className="w-full" size="middle">
            <Card title="快捷入口" className="shadow-sm">
              <Row gutter={[12, 12]}>
                <Col span={12}>
                  <Button block className="!h-20 !flex !flex-col !items-center !justify-center" onClick={() => navigate('/devices/register')}>
                    <PlusCircleOutlined className="!text-2xl text-blue-500 mb-1" />
                    <span className="text-xs">注册设备</span>
                  </Button>
                </Col>
                <Col span={12}>
                  <Button block className="!h-20 !flex !flex-col !items-center !justify-center" onClick={() => navigate('/market')}>
                    <ShopOutlined className="!text-2xl text-purple-500 mb-1" />
                    <span className="text-xs">浏览市场</span>
                  </Button>
                </Col>
                <Col span={12}>
                  <Button block className="!h-20 !flex !flex-col !items-center !justify-center" onClick={() => navigate('/points')}>
                    <WalletOutlined className="!text-2xl text-green-500 mb-1" />
                    <span className="text-xs">充值点数</span>
                  </Button>
                </Col>
                <Col span={12}>
                  <Button block className="!h-20 !flex !flex-col !items-center !justify-center" onClick={() => navigate('/points')}>
                    <RobotOutlined className="!text-2xl text-orange-500 mb-1" />
                    <span className="text-xs">自动托管</span>
                  </Button>
                </Col>
              </Row>
            </Card>

            <Card className="!bg-slate-900 !border-0 shadow-sm" styles={{ body: { padding: 24 } }}>
              <div className="flex items-center mb-2">
                <span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
                <Text strong className="!text-white">系统状态正常</Text>
              </div>
              <Text className="!text-slate-400 text-xs block mb-3">所有服务节点运行良好，WebSocket 连接稳定。</Text>
              <Text className="!text-slate-500 text-xs font-mono">v1.2.0-beta</Text>
            </Card>
          </Space>
        </Col>
      </Row>
    </div>
  );
}
