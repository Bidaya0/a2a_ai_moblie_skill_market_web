/**
 * 顶栏组件 —— 点数余额（从 Store 获取）、通知、退出
 */

import { useEffect, useState } from 'react';
import { Badge, Button, Tooltip } from 'antd';
import { BellOutlined, LogoutOutlined, WalletOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { usePointsStore } from '@/stores/usePointsStore';
import { dashboardService } from '@/services/dashboardService';
import { formatPoints } from '@/utils/format';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const { account, fetchBalance } = usePointsStore();
  const [alertCount, setAlertCount] = useState(0);

  // 进入主布局时加载余额和告警数
  useEffect(() => {
    fetchBalance();
    dashboardService.getSummary().then((s) => setAlertCount(s.alerts.count));
  }, [fetchBalance]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6">
      {/* 页面标题 */}
      <h1 className="text-xl font-semibold text-slate-900">{title}</h1>

      {/* 右侧操作区 */}
      <div className="flex items-center space-x-4">
        {/* 点数余额 —— 实时从 Store 读取 */}
        <div
          onClick={() => navigate('/points')}
          className="flex items-center px-3 py-1.5 bg-orange-50 text-orange-700 rounded-full border border-orange-100 text-sm font-medium cursor-pointer hover:bg-orange-100 transition"
        >
          <WalletOutlined className="mr-1.5" />
          <span>{account ? formatPoints(account.balance) : '--'} pts</span>
        </div>

        {/* 通知 —— 角标数与告警数同步 */}
        <Badge count={alertCount} size="small" offset={[-2, 2]}>
          <Button type="text" icon={<BellOutlined className="!text-lg" />} />
        </Badge>

        {/* 退出 */}
        <Tooltip title="退出登录">
          <Button type="text" icon={<LogoutOutlined className="!text-lg" />} onClick={handleLogout} />
        </Tooltip>
      </div>
    </header>
  );
}
