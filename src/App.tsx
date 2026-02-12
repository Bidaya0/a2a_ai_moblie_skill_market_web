import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { useAuthStore } from './stores/useAuthStore';

/**
 * 根组件 —— 仅负责挂载 Router
 * 全局 Provider (ConfigProvider/zhCN) 已在 main.tsx 中配置
 */
function App() {
  const checkAndRestoreSession = useAuthStore((s) => s.checkAndRestoreSession);

  // 应用启动时检查并恢复 session
  useEffect(() => {
    checkAndRestoreSession();
  }, [checkAndRestoreSession]);

  return <RouterProvider router={router} />;
}

export default App;
