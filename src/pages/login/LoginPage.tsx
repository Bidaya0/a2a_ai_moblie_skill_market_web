/**
 * 登录页 —— SecondMe OAuth2 登录
 * 所有登录逻辑通过 authService 调用，生产环境直接对接后端
 */

import { useEffect } from 'react';
import { Button, Card, Typography, message } from 'antd';
import { GoogleOutlined } from '@ant-design/icons';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { authService } from '@/services/authService';

const { Title, Paragraph, Text } = Typography;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isCheckingSession = useAuthStore((s) => s.isCheckingSession);

  // 如果已经登录，重定向到主页
  useEffect(() => {
    if (!isCheckingSession && isAuthenticated) {
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, isCheckingSession, navigate, location]);

  // 检查 URL 中是否有错误参数（OAuth 回调失败时）
  useEffect(() => {
    const error = searchParams.get('error');
    if (error) {
      message.error(decodeURIComponent(error));
      // 清除 URL 中的错误参数
      navigate('/login', { replace: true });
    }
  }, [searchParams, navigate]);

  // OAuth 登录（启动授权流程）
  const handleOAuthLogin = async () => {
    try {
      await authService.startOAuthLogin();
      // startOAuthLogin 会跳转到授权页面，这里不需要额外处理
    } catch (err) {
      message.error('启动授权失败，请重试');
      console.error('OAuth 登录失败:', err);
    }
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md shadow-xl border-0" styles={{ body: { padding: 32 } }}>
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white mx-auto mb-4 shadow-lg text-xl font-bold">
            A2
          </div>
          <Title level={3} className="!mb-2">A2A Cluster</Title>
          <Paragraph type="secondary">智能手机集群托管与能力交易平台</Paragraph>
        </div>

        {/* OAuth 登录 */}
        <div className="space-y-3">
          <Button
            type="primary"
            size="large"
            block
            icon={<GoogleOutlined />}
            onClick={handleOAuthLogin}
            className="!h-12 !rounded-xl !font-bold"
          >
            使用 SecondMe 账号登录
          </Button>
        </div>

        <div className="mt-8 text-center">
          <Text type="secondary" className="!text-xs">
            登录即代表同意 <a href="#">服务条款</a> 和 <a href="#">隐私协议</a>
          </Text>
        </div>
      </Card>
    </div>
  );
}
