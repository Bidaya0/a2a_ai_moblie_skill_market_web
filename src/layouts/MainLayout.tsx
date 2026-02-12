/**
 * 主布局 —— 侧边栏 + 顶栏 + 内容区
 * 参考 test.html 整体布局结构
 */

import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuthStore } from '@/stores/useAuthStore';

// 路由路径 → 页面标题映射
const PAGE_TITLES: Record<string, string> = {
  '/dashboard': '工作台概览',
  '/devices': '设备管理列表',
  '/devices/register': '注册新设备',
  '/skills': '我的技能库',
  '/market': '能力市场',
  '/executions': '调用记录',
  '/points': '点数资产中心',
};

// 根据路径获取标题（支持动态路由匹配）
function getPageTitle(pathname: string): string {
  // 精确匹配
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  // 动态路由模糊匹配
  if (pathname.startsWith('/devices/') && pathname !== '/devices/register') return '设备详情';
  if (pathname.startsWith('/skills/publish')) return '发布新技能';
  if (pathname.startsWith('/skills/')) return '技能详情';
  if (pathname.startsWith('/market/')) return '能力详情';
  if (pathname.startsWith('/executions/')) return '执行控制台';
  return 'A2A Cluster';
}

export default function MainLayout() {
  const location = useLocation();
  const restoreSession = useAuthStore((s) => s.restoreSession);

  // 页面加载时恢复登录态
  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const title = getPageTitle(location.pathname);

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* 侧边栏 */}
      <Sidebar />

      {/* 右侧主内容区 */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* 顶栏 */}
        <Header title={title} />

        {/* 页面内容区（可滚动） */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-64">
                <Spin size="large" tip="页面加载中..." />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
