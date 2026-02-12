/**
 * 侧边栏导航组件
 * 参考 test.html 侧边栏结构
 */

import { Menu } from 'antd';
import type { MenuProps } from 'antd';
import {
  AppstoreOutlined,
  MobileOutlined,
  ThunderboltOutlined,
  ShopOutlined,
  FileTextOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';

// 菜单项配置 —— 与路由表保持一致
const menuItems: MenuProps['items'] = [
  {
    key: '/dashboard',
    icon: <AppstoreOutlined />,
    label: '工作台',
  },
  {
    type: 'group',
    label: '设备管理',
    children: [
      { key: '/devices', icon: <MobileOutlined />, label: '设备列表' },
    ],
  },
  {
    type: 'group',
    label: '生态中心',
    children: [
      { key: '/skills', icon: <ThunderboltOutlined />, label: '我的技能' },
      { key: '/market', icon: <ShopOutlined />, label: '能力市场' },
      { key: '/executions', icon: <FileTextOutlined />, label: '调用记录' },
    ],
  },
  {
    type: 'group',
    label: '财务与设置',
    children: [
      { key: '/points', icon: <WalletOutlined />, label: '点数中心' },
    ],
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  // 根据当前路由高亮菜单项（支持二级路由匹配到一级）
  const selectedKey = '/' + location.pathname.split('/')[1];

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key);
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 h-full">
      {/* Logo */}
      <div
        className="h-16 flex items-center px-6 border-b border-gray-100 cursor-pointer"
        onClick={() => navigate('/dashboard')}
      >
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white mr-3 font-bold text-sm">
          A2
        </div>
        <span className="font-bold text-lg tracking-tight text-slate-900">A2A Cluster</span>
      </div>

      {/* 导航菜单 */}
      <div className="flex-1 overflow-y-auto">
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleMenuClick}
          className="!border-r-0 !py-2"
        />
      </div>

      {/* 用户信息 */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center">
          <img
            className="h-9 w-9 rounded-full bg-gray-300"
            src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'}
            alt="avatar"
          />
          <div className="ml-3">
            <p className="text-sm font-medium text-slate-900">{user?.username || 'User'}</p>
            <p className="text-xs text-slate-500">{user?.plan === 'pro' ? 'Pro Plan' : 'Free Plan'}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
