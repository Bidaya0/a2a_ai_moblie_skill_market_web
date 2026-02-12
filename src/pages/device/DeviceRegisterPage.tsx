/**
 * 设备注册页 —— 生成注册Token，用户在手机端使用Token注册
 */

import { useState, useEffect } from 'react';
import { Button, Card, Alert, Typography, message, Space, Spin } from 'antd';
import { ArrowLeftOutlined, InfoCircleFilled, CopyOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { deviceService } from '@/services/deviceService';

const { Text } = Typography;

export default function DeviceRegisterPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // 页面加载时自动获取或创建token
  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    setLoading(true);
    try {
      // 先尝试获取现有的未使用token，如果没有则自动创建
      const existingToken = await deviceService.getRegistrationToken();
      setToken(existingToken);
    } catch (err: any) {
      message.error(err?.message || '获取Token失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const generateNewToken = async () => {
    setGenerating(true);
    try {
      // 强制生成新的token
      const newToken = await deviceService.generateRegistrationToken();
      setToken(newToken);
      message.success('新的注册Token已生成');
    } catch (err: any) {
      message.error(err?.message || '生成Token失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      message.success('Token已复制到剪贴板');
    } catch (err) {
      // 降级方案
      const textArea = document.createElement('textarea');
      textArea.value = token;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        message.success('Token已复制到剪贴板');
      } catch (e) {
        message.error('复制失败，请手动复制');
      }
      document.body.removeChild(textArea);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-6">
      {/* 返回按钮 */}
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/devices')}
        className="!px-0 mb-6 text-gray-500"
      >
        返回设备列表
      </Button>

      <Card className="shadow-lg" styles={{ body: { padding: 32 } }}>
        <Typography.Title level={3} className="!mb-6">注册新设备</Typography.Title>

        {/* 使用说明 */}
        <Alert
          message="使用说明"
          description={
            <div className="mt-2 space-y-1">
              <p>1. 复制下方的64位注册Token</p>
              <p>2. 在手机端A2A Client App中输入此Token进行注册</p>
              <p>3. 注册成功后，设备将自动出现在设备列表中</p>
              <p className="text-gray-500 text-sm mt-2">提示：如果已有未使用的Token，将自动展示；如需生成新Token，可点击"重新生成"</p>
            </div>
          }
          type="info"
          showIcon
          icon={<InfoCircleFilled />}
          className="!mb-6 !rounded-lg"
        />

        {/* Token展示区域 */}
        <div className="mb-6">
          <Text strong className="block mb-3 text-base">
            设备注册Token（64位）
          </Text>
          {loading || generating ? (
            <div className="flex items-center justify-center py-12">
              <Spin size="large" tip={loading ? "正在加载Token..." : "正在生成Token..."} />
            </div>
          ) : token ? (
            <Card
              className="!bg-gray-50 !border-2 !border-dashed !border-gray-300"
              styles={{ body: { padding: 20 } }}
            >
              <div className="flex items-center justify-between gap-4">
                <Text
                  code
                  className="!text-base !font-mono !bg-transparent !px-0 !m-0 flex-1 break-all"
                  style={{ 
                    fontSize: '15px', 
                    wordBreak: 'break-all',
                    lineHeight: '1.8',
                    color: '#1f2937'
                  }}
                >
                  {token}
                </Text>
                <Button
                  type="text"
                  icon={<CopyOutlined />}
                  onClick={handleCopy}
                  className="!flex-shrink-0"
                >
                  复制
                </Button>
              </div>
            </Card>
          ) : null}
        </div>

        {/* 操作按钮 */}
        {!loading && (
          <Space className="w-full justify-end">
            <Button
              icon={<ReloadOutlined />}
              onClick={generateNewToken}
              loading={generating}
              disabled={generating || !token}
            >
              重新生成
            </Button>
            <Button
              type="primary"
              icon={<CopyOutlined />}
              onClick={handleCopy}
              disabled={!token || generating}
            >
              复制Token
            </Button>
          </Space>
        )}
      </Card>
    </div>
  );
}
