/**
 * 认证页面独立布局（登录/注册页使用）
 * 无侧边栏和顶栏
 */

import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return <Outlet />;
}
