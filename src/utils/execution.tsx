/**
 * 执行结果相关的共享常量和工具函数
 */

import React from 'react';
import {
  RocketOutlined, AimOutlined, EditOutlined, SwapOutlined, SearchOutlined,
  ArrowDownOutlined, CameraOutlined, HourglassOutlined, ClockCircleOutlined,
} from '@ant-design/icons';
import type { ActionType } from '@/types/execution';

// 动作类型 → 图标映射
export const ACTION_ICONS: Record<ActionType, React.ReactNode> = {
  launch:     <RocketOutlined />,
  click:      <AimOutlined />,
  input:      <EditOutlined />,
  scroll:     <ArrowDownOutlined />,
  locate:     <SearchOutlined />,
  wait:       <HourglassOutlined />,
  back:       <SwapOutlined />,
  screenshot: <CameraOutlined />,
  other:      <ClockCircleOutlined />,
};

// 动作类型 → 中文标签
export const ACTION_LABELS: Record<ActionType, string> = {
  launch: '启动应用',
  click: '点击',
  input: '输入',
  scroll: '滚动',
  locate: '定位元素',
  wait: '等待',
  back: '返回',
  screenshot: '截屏',
  other: '其他',
};
