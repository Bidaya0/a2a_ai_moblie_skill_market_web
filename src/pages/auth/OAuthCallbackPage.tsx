/**
 * OAuth 回调页面
 * 处理 SecondMe OAuth 授权回调，提取 token 和 user 信息并登录
 */

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Spin, Result, Button } from 'antd';
import { useAuthStore } from '@/stores/useAuthStore';
import type { UserInfo } from '@/types/auth';

export default function OAuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    const handleCallback = async () => {
      // 从 URL 参数中提取 token 和 user 信息
      const token = searchParams.get('token');
      const userEncoded = searchParams.get('user');
      const error = searchParams.get('error');

      // 如果有错误参数，显示错误
      if (error) {
        setStatus('error');
        setErrorMessage(decodeURIComponent(error));
        return;
      }

      // 检查必要的参数
      if (!token || !userEncoded) {
        setStatus('error');
        setErrorMessage('缺少必要的授权信息');
        return;
      }

      try {
        // 解码 user 信息
        const userJson = decodeURIComponent(userEncoded);
        const user: UserInfo = JSON.parse(userJson);

        // 保存到 auth store
        login(token, user);

        // 跳转到工作台
        setStatus('success');
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 1500);
      } catch (err) {
        console.error('OAuth 回调处理失败:', err);
        setStatus('error');
        setErrorMessage(err instanceof Error ? err.message : '处理授权信息失败');
      }
    };

    handleCallback();
  }, [searchParams, login, navigate]);

  if (status === 'loading') {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spin size="large" tip="正在处理授权..." />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="h-screen flex items-center justify-center">
        <Result
          status="error"
          title="授权失败"
          subTitle={errorMessage}
          extra={[
            <Button type="primary" key="retry" onClick={() => navigate('/login', { replace: true })}>
              返回登录页
            </Button>,
          ]}
        />
      </div>
    );
  }

  return (
    <div className="h-screen flex items-center justify-center">
      <Result
        status="success"
        title="登录成功"
        subTitle="正在跳转到工作台..."
      />
    </div>
  );
}
