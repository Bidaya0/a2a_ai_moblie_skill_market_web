/**
 * 点数中心页 —— 余额卡 + 自动托管设置(内嵌) + 交易明细
 * 参考 test.html #points
 */

import { useEffect, useState } from 'react';
import { Card, Table, Switch, InputNumber, Button, Typography, Space, Tag, Row, Col, Select, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { RobotOutlined, WalletOutlined, DownloadOutlined } from '@ant-design/icons';
import { SKILL_CATEGORY_MAP } from '@/utils/constants';
import type { SkillCategory } from '@/types/skill';
import { pointsService } from '@/services/pointsService';
import { TRANSACTION_TYPE_MAP } from '@/utils/constants';
import { formatTime, formatPoints } from '@/utils/format';
import type { PointsAccount, PointsTransaction } from '@/types/points';

export default function PointsCenterPage() {
  const [account, setAccount] = useState<PointsAccount | null>(null);
  const [transactions, setTransactions] = useState<PointsTransaction[]>([]);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [maxPerTask, setMaxPerTask] = useState(50);   // 单次任务最大点数
  const [maxPerDay, setMaxPerDay] = useState(500);     // 每日最大消耗点数
  const [allowedCategories, setAllowedCategories] = useState<SkillCategory[]>([]);

  // 分类选项
  const categoryOptions = Object.entries(SKILL_CATEGORY_MAP).map(([value, label]) => ({ value, label }));

  useEffect(() => {
    pointsService.getBalance().then((acc) => {
      setAccount(acc);
      setAutoEnabled(acc.autoDelegate.enabled);
      setMaxPerTask(acc.autoDelegate.maxPointsPerTask);
      setMaxPerDay(acc.autoDelegate.maxPointsPerDay);
      setAllowedCategories(acc.autoDelegate.allowedCategories);
    });
    pointsService.getTransactions().then((res) => setTransactions(res.items));
  }, []);

  // 保存自动托管设置
  const handleSaveAutoDelegate = async () => {
    await pointsService.updateAutoDelegateConfig({
      enabled: autoEnabled,
      maxPointsPerTask: maxPerTask,
      maxPointsPerDay: maxPerDay,
      allowedCategories,
    });
    message.success('自动托管设置已保存');
  };

  // 交易明细表格列
  const txColumns: ColumnsType<PointsTransaction> = [
    {
      title: '时间',
      dataIndex: 'createdAt',
      key: 'time',
      width: 140,
      render: (ts: number) => <span className="text-gray-500">{formatTime(ts)}</span>,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 130,
      render: (type: string) => TRANSACTION_TYPE_MAP[type as keyof typeof TRANSACTION_TYPE_MAP] || type,
    },
    {
      title: '详情',
      dataIndex: 'description',
      key: 'desc',
      render: (text) => <span className="text-gray-500">{text}</span>,
    },
    {
      title: '变动',
      dataIndex: 'amount',
      key: 'amount',
      width: 100,
      align: 'right',
      render: (amount: number) => (
        <span className={`font-medium ${amount > 0 ? 'text-green-600' : 'text-slate-900'}`}>
          {amount > 0 ? '+' : ''}{amount.toFixed(2)}
        </span>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <Row gutter={[24, 24]}>
        {/* 左侧：余额 + 自动托管 */}
        <Col xs={24} lg={8}>
          <div className="space-y-6">
            {/* 余额卡片（深色） */}
            <Card className="!bg-slate-800 !border-0 shadow-lg" styles={{ body: { padding: 24 } }}>
              <Typography.Text className="!text-slate-400 text-sm block mb-1">当前余额</Typography.Text>
              <Typography.Title level={2} className="!text-white !mb-2">
                {account ? formatPoints(account.balance) : '--'}
                <span className="text-lg font-normal text-slate-400 ml-2">pts</span>
              </Typography.Title>
              {/* 冻结点数提示（正在执行的任务预扣） */}
              {account && account.frozenPoints > 0 && (
                <div className="text-xs text-slate-400 mb-4">
                  含冻结 <span className="text-yellow-400 font-medium">{formatPoints(account.frozenPoints)}</span> pts（执行中任务预扣）
                </div>
              )}
              {(!account || account.frozenPoints === 0) && <div className="mb-4" />}
              <Button type="primary" block size="large" icon={<WalletOutlined />} disabled>
                立即充值（暂未开放）
              </Button>
              <div className="text-center text-xs text-slate-500 mt-3">100 pts = ¥1.00</div>
            </Card>

            {/* 自动托管设置 */}
            <Card className="shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <Typography.Text strong className="flex items-center">
                  <RobotOutlined className="text-blue-500 mr-2 text-xl" />
                  自动托管
                </Typography.Text>
                <Switch checked={autoEnabled} onChange={setAutoEnabled} />
              </div>
              <Typography.Paragraph type="secondary" className="!text-sm !mb-4">
                开启后，系统将利用空闲设备自动接单赚取点数。
              </Typography.Paragraph>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-700 block mb-1">单次任务最大点数</label>
                  <InputNumber
                    value={maxPerTask}
                    onChange={(v) => setMaxPerTask(v || 0)}
                    min={1}
                    max={1000}
                    addonAfter="pts"
                    className="!w-full"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 block mb-1">每日消耗上限</label>
                  <InputNumber
                    value={maxPerDay}
                    onChange={(v) => setMaxPerDay(v || 0)}
                    min={0}
                    max={10000}
                    addonAfter="pts"
                    className="!w-full"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 block mb-1">允许任务类型</label>
                  <Select
                    mode="multiple"
                    placeholder="请选择允许的任务类型"
                    value={allowedCategories}
                    onChange={setAllowedCategories}
                    options={categoryOptions}
                    className="!w-full"
                  />
                </div>
                <Button type="primary" block onClick={handleSaveAutoDelegate}>保存设置</Button>
              </div>
            </Card>
          </div>
        </Col>

        {/* 右侧：交易明细 */}
        <Col xs={24} lg={16}>
          <Card
            title="交易明细"
            extra={<Button type="text" icon={<DownloadOutlined />} />}
            className="shadow-sm"
          >
            <Table
              columns={txColumns}
              dataSource={transactions}
              rowKey="transactionId"
              pagination={{ pageSize: 10 }}
              size="middle"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
