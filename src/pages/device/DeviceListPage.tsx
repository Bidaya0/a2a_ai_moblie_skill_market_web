/**
 * 设备列表页 —— 表格展示所有托管设备状态
 * 参考 test.html #devices
 */

import { useEffect } from 'react';
import { Button, Table, Space, Popconfirm, message, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { PlusOutlined, ReloadOutlined, AndroidOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useDeviceStore } from '@/stores/useDeviceStore';
import DeviceStatusBadge from '@/components/device/DeviceStatusBadge';
import { formatRelativeTime } from '@/utils/format';
import type { ManagedDevice } from '@/types/device';

export default function DeviceListPage() {
  const navigate = useNavigate();
  const { devices, loading, fetchDevices, deleteDevice } = useDeviceStore();

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  // 删除设备
  const handleDelete = async (deviceId: string) => {
    await deleteDevice(deviceId);
    message.success('设备已删除');
  };

  // 表格列定义
  const columns: ColumnsType<ManagedDevice> = [
    {
      title: '设备名称 / ID',
      dataIndex: 'deviceName',
      key: 'device',
      render: (_, record) => (
        <div className="flex items-center cursor-pointer" onClick={() => navigate(`/devices/${record.deviceId}`)}>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 ${record.status === 'offline' ? 'bg-gray-200' : 'bg-gray-100'}`}>
            <AndroidOutlined className={`text-xl ${record.status === 'offline' ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <div>
            <div className={`font-medium ${record.status === 'offline' ? 'text-gray-500' : 'text-slate-900'}`}>
              {record.deviceName}
            </div>
            <div className="text-xs text-gray-500 font-mono">
              {record.deviceId.slice(0, 12)}...
            </div>
          </div>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => <DeviceStatusBadge status={status} />,
    },
    {
      title: '设备型号',
      dataIndex: 'model',
      key: 'model',
      width: 160,
      render: (text) => <span className="text-gray-500">{text}</span>,
    },
    {
      title: '系统版本',
      dataIndex: 'osVersion',
      key: 'osVersion',
      width: 130,
      render: (text) => <span className="text-gray-500">{text}</span>,
    },
    {
      title: '最后心跳',
      dataIndex: 'lastHeartbeat',
      key: 'lastHeartbeat',
      width: 130,
      render: (ts: number) => (
        <span className="text-gray-500">{ts ? formatRelativeTime(ts) : '--'}</span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      align: 'right',
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" onClick={(e) => { e.stopPropagation(); navigate(`/devices/${record.deviceId}`); }}>
            管理
          </Button>
          {record.status === 'offline' && (
            <Popconfirm
              title="确定删除该设备？"
              description="删除后需要重新注册绑定"
              onConfirm={(e) => { e?.stopPropagation(); handleDelete(record.deviceId); }}
              onCancel={(e) => e?.stopPropagation()}
              okText="确定"
              cancelText="取消"
            >
              <Button type="link" size="small" danger onClick={(e) => e.stopPropagation()}>
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* 操作栏 */}
      <div className="flex justify-between items-center mb-6">
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchDevices} loading={loading}>
            刷新
          </Button>
          <Typography.Text type="secondary">
            共 {devices.length} 台设备，{devices.filter((d) => d.status === 'online').length} 台在线
          </Typography.Text>
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/devices/register')}
        >
          注册新设备
        </Button>
      </div>

      {/* 设备表格 */}
      <Table
        columns={columns}
        dataSource={devices}
        rowKey="deviceId"
        loading={loading}
        pagination={false}
        className="bg-white rounded-xl shadow-sm overflow-hidden"
        rowClassName={(record) => record.status === 'offline' ? 'opacity-60' : ''}
        onRow={(record) => ({
          onClick: () => navigate(`/devices/${record.deviceId}`),
          className: 'cursor-pointer hover:bg-gray-50 transition-colors',
        })}
      />
    </div>
  );
}
