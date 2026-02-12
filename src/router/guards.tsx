/**
 * 路由守卫 —— 检查登录态
 * 未登录时重定向到 /login
 */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    // 记录当前路径，登录后可回跳
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
