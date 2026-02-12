/**
 * 路由配置
 * 参考: doc/前端页面拆分与关系.md § 3.1 路由表
 * 所有页面组件采用 React.lazy 懒加载
 */

import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy } from 'react';
import MainLayout from '@/layouts/MainLayout';
import AuthLayout from '@/layouts/AuthLayout';
import { AuthGuard } from './guards';

// ---- 页面懒加载 ----
const LoginPage = lazy(() => import('@/pages/login/LoginPage'));
const OAuthCallbackPage = lazy(() => import('@/pages/auth/OAuthCallbackPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));

// 设备管理
const DeviceListPage = lazy(() => import('@/pages/device/DeviceListPage'));
const DeviceRegisterPage = lazy(() => import('@/pages/device/DeviceRegisterPage'));
const DeviceDetailPage = lazy(() => import('@/pages/device/DeviceDetailPage'));

// 技能中心
const SkillListPage = lazy(() => import('@/pages/skill/SkillListPage'));
const SkillPublishPage = lazy(() => import('@/pages/skill/SkillPublishPage'));
const SkillDetailPage = lazy(() => import('@/pages/skill/SkillDetailPage'));

// 能力市场
const MarketHomePage = lazy(() => import('@/pages/market/MarketHomePage'));
const MarketSkillDetailPage = lazy(() => import('@/pages/market/MarketSkillDetailPage'));

// 执行记录
const ExecutionListPage = lazy(() => import('@/pages/execution/ExecutionListPage'));
const ExecutionDetailPage = lazy(() => import('@/pages/execution/ExecutionDetailPage'));

// 点数中心（自动托管已合并到该页面内）
const PointsCenterPage = lazy(() => import('@/pages/points/PointsCenterPage'));

// 系统设置
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));

export const router = createBrowserRouter([
  // ---- 登录页（独立布局，无侧边栏） ----
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/auth/callback', element: <OAuthCallbackPage /> },
    ],
  },

  // ---- 主布局（需要登录） ----
  {
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      // 根路径重定向到工作台
      { path: '/', element: <Navigate to="/dashboard" replace /> },
      { path: '/dashboard', element: <DashboardPage /> },

      // 设备管理（探索设置已合并到详情页内嵌展示）
      { path: '/devices', element: <DeviceListPage /> },
      { path: '/devices/register', element: <DeviceRegisterPage /> },
      { path: '/devices/:deviceId', element: <DeviceDetailPage /> },

      // 技能中心
      { path: '/skills', element: <SkillListPage /> },
      { path: '/skills/publish', element: <SkillPublishPage /> },  // 设备选择页面
      { path: '/skills/publish/:deviceId', element: <SkillPublishPage /> },
      { path: '/skills/:skillId', element: <SkillDetailPage /> },

      // 能力市场
      { path: '/market', element: <MarketHomePage /> },
      { path: '/market/:skillId', element: <MarketSkillDetailPage /> },

      // 执行记录
      { path: '/executions', element: <ExecutionListPage /> },
      { path: '/executions/:executionId', element: <ExecutionDetailPage /> },

      // 点数中心（自动托管已合并到该页面内嵌展示）
      { path: '/points', element: <PointsCenterPage /> },
      // TODO: P1 二期 —— 预设任务管理页
      // { path: '/points/scheduled-tasks', element: <ScheduledTasksPage /> },

      // 系统设置
      { path: '/settings', element: <SettingsPage /> },
    ],
  },
]);
