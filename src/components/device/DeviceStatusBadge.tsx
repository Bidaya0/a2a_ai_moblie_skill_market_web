/**
 * 设备状态徽章组件
 * 参考 test.html 设备列表中的状态指示灯
 */

import { Badge, Tag } from 'antd';
import type { DeviceStatus } from '@/types/device';
import { DEVICE_STATUS_MAP } from '@/utils/constants';

interface Props {
  status: DeviceStatus;
}

export default function DeviceStatusBadge({ status }: Props) {
  const config = DEVICE_STATUS_MAP[status];
  // 忙碌状态使用动态闪烁效果
  const processing = status === 'busy';

  return (
    <Tag color={config.color}>
      <Badge status={processing ? 'processing' : config.color as 'success' | 'default' | 'error'} />
      <span className="ml-1">{config.label}</span>
    </Tag>
  );
}
