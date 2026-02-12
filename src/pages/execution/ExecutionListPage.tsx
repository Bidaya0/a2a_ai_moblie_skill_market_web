/**
 * 调用记录列表页 —— 状态筛选 + 表格
 * 参考 test.html #executions (GitHub Actions 风格)
 */

import { useEffect, useState, useCallback } from 'react';
import { Table, Select, Space, Typography, Tag, Button } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CheckCircleFilled, CloseCircleFilled, LoadingOutlined, ClockCircleOutlined, StopOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { executionService } from '@/services/executionService';
import { EXECUTION_STATUS_MAP } from '@/utils/constants';
import { formatTime, formatDuration, formatPoints } from '@/utils/format';
import type { SkillExecution, ExecutionStatus } from '@/types/execution';

// 状态图标映射
const STATUS_ICONS: Record<ExecutionStatus, React.ReactNode> = {
  completed: <CheckCircleFilled className="text-green-500 text-lg" />,
  running:   <LoadingOutlined spin className="text-blue-500 text-lg" />,
  failed:    <CloseCircleFilled className="text-red-500 text-lg" />,
  queued:    <ClockCircleOutlined className="text-gray-400 text-lg" />,
  cancelled: <StopOutlined className="text-yellow-500 text-lg" />,
};

export default function ExecutionListPage() {
  const navigate = useNavigate();
  const [executions, setExecutions] = useState<SkillExecution[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await executionService.getExecutions(params as never);
      setExecutions(res.items);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const columns: ColumnsType<SkillExecution> = [
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: ExecutionStatus) => (
        <Space>
          {STATUS_ICONS[status]}
          <span className={`text-sm ${status === 'failed' ? 'text-red-700' : status === 'running' ? 'text-blue-700 font-medium' : 'text-gray-700'}`}>
            {EXECUTION_STATUS_MAP[status].label}
          </span>
        </Space>
      ),
    },
    {
      title: '任务名称 / ID',
      key: 'skill',
      render: (_, record) => (
        <div>
          <div className="text-sm font-medium text-slate-900">{record.skillName}</div>
          <div className={`text-xs font-mono ${record.status === 'failed' ? 'text-red-500' : 'text-gray-500'}`}>
            {record.status === 'failed' && record.errorMessage ? record.errorMessage : record.executionId}
          </div>
        </div>
      ),
    },
    {
      title: '执行设备',
      dataIndex: 'deviceName',
      key: 'device',
      width: 130,
      render: (text) => <span className="text-gray-500">{text}</span>,
    },
    {
      title: '开始时间',
      dataIndex: 'createdAt',
      key: 'time',
      width: 160,
      render: (ts: number) => <span className="text-gray-500">{formatTime(ts)}</span>,
    },
    {
      title: '耗时',
      key: 'duration',
      width: 80,
      render: (_, record) => {
        if (!record.startedAt || !record.completedAt) return <span className="text-gray-400">--</span>;
        return <span className="text-gray-500">{formatDuration(record.completedAt - record.startedAt)}</span>;
      },
    },
    {
      title: '费用',
      dataIndex: 'pointsCharged',
      key: 'cost',
      width: 100,
      render: (pts: number, record) => (
        <span className={`font-medium ${record.status === 'failed' ? 'text-gray-500' : 'text-slate-900'}`}>
          {pts > 0 ? `-${formatPoints(pts)} pts` : '0 pts'}
        </span>
      ),
    },
    {
      title: '',
      key: 'action',
      width: 120,
      align: 'right',
      render: (_, record) => (
        record.status === 'running'
          ? <Button size="small" onClick={() => navigate(`/executions/${record.executionId}`)}>查看实时日志</Button>
          : <Button type="text" onClick={() => navigate(`/executions/${record.executionId}`)}>详情 →</Button>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* 筛选栏 */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 flex flex-wrap gap-4 items-center justify-between">
        <Space>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            className="!w-32"
            options={[
              { value: 'all', label: '所有状态' },
              { value: 'completed', label: '执行成功' },
              { value: 'failed', label: '执行失败' },
              { value: 'running', label: '进行中' },
            ]}
          />
        </Space>
        <Typography.Text type="secondary">
          共找到 <Typography.Text strong>{total}</Typography.Text> 条记录
        </Typography.Text>
      </div>

      {/* 执行记录表格 */}
      <Table
        columns={columns}
        dataSource={executions}
        rowKey="executionId"
        loading={loading}
        className="bg-white rounded-xl shadow-sm overflow-hidden"
        rowClassName={(record) => record.status === 'running' ? 'bg-blue-50/30' : ''}
        onRow={(record) => ({
          onClick: () => navigate(`/executions/${record.executionId}`),
          className: 'cursor-pointer hover:bg-gray-50 transition-colors',
        })}
        pagination={{
          total,
          pageSize: 20,
          showTotal: (t, range) => `显示 ${range[0]} 到 ${range[1]} 条，共 ${t} 条`,
        }}
      />
    </div>
  );
}
