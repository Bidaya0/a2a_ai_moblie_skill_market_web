/**
 * 系统设置页 —— Tab 页签 (通用/通知/安全)
 * 参考 test.html #settings
 */

import { useState } from 'react';
import { Card, Form, Input, Switch, Button, Tabs, Typography, Avatar, Upload, message, Descriptions } from 'antd';
import { UserOutlined, BellOutlined, SafetyOutlined, UploadOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/stores/useAuthStore';

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // TODO: 调用后端 API 保存设置
    await new Promise((r) => setTimeout(r, 500)); // 模拟延迟
    message.success('设置已保存');
    setSaving(false);
  };

  const tabItems = [
    {
      key: 'general',
      label: <span><UserOutlined className="mr-1" />通用设置</span>,
      children: (
        <div className="space-y-8">
          {/* 个人资料 */}
          <div>
            <Typography.Title level={5} className="!mb-4">个人资料</Typography.Title>
            <div className="flex items-center mb-6">
              <Avatar
                size={64}
                src={user?.avatar}
                className="mr-4"
              />
              <div>
                <Upload showUploadList={false}>
                  <Button icon={<UploadOutlined />}>更换头像</Button>
                </Upload>
                <div className="text-xs text-gray-500 mt-1">支持 JPG, PNG 格式，最大 2MB</div>
              </div>
            </div>

            <Form
              form={form}
              layout="vertical"
              initialValues={{
                username: user?.username || 'Admin User',
                email: user?.email || 'admin@example.com',
              }}
              requiredMark={false}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Form.Item label="用户名" name="username" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
                <Form.Item label="邮箱地址" name="email" rules={[{ required: true, type: 'email' }]}>
                  <Input />
                </Form.Item>
              </div>
            </Form>
          </div>

          <hr className="border-gray-100" />

          {/* 系统偏好 */}
          <div>
            <Typography.Title level={5} className="!mb-4">系统偏好</Typography.Title>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Typography.Text strong>深色模式</Typography.Text>
                  <div className="text-xs text-gray-500">调整界面的外观主题</div>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Typography.Text strong>低余额提醒</Typography.Text>
                  <div className="text-xs text-gray-500">当点数低于 100 pts 时发送邮件</div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Typography.Text strong>设备离线告警</Typography.Text>
                  <div className="text-xs text-gray-500">设备离线超过 10 分钟时推送通知</div>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="primary" loading={saving} onClick={handleSave}>保存更改</Button>
          </div>
        </div>
      ),
    },
    {
      key: 'notifications',
      label: <span><BellOutlined className="mr-1" />通知偏好</span>,
      children: (
        <div className="space-y-4">
          <Typography.Title level={5}>通知渠道</Typography.Title>
          {['邮件通知', '浏览器推送', '微信通知'].map((item) => (
            <div key={item} className="flex items-center justify-between py-2">
              <Typography.Text>{item}</Typography.Text>
              <Switch defaultChecked={item === '邮件通知'} />
            </div>
          ))}

          <hr className="border-gray-100" />

          <Typography.Title level={5}>通知事件</Typography.Title>
          {['任务执行完成', '任务执行失败', '设备上下线', '点数变动', '系统公告'].map((item) => (
            <div key={item} className="flex items-center justify-between py-2">
              <Typography.Text>{item}</Typography.Text>
              <Switch defaultChecked />
            </div>
          ))}

          <div className="pt-4 flex justify-end">
            <Button type="primary" onClick={() => message.success('通知偏好已保存')}>保存更改</Button>
          </div>
        </div>
      ),
    },
    {
      key: 'security',
      label: <span><SafetyOutlined className="mr-1" />安全与密钥</span>,
      children: (
        <div className="space-y-6">
          <div>
            <Typography.Title level={5}>API 密钥</Typography.Title>
            <Typography.Paragraph type="secondary" className="!text-sm">
              用于通过 API 直接调用能力市场服务，请妥善保管。
            </Typography.Paragraph>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="API Key">
                <code className="bg-gray-50 px-2 py-1 rounded">sk_live_a2a_xxxxxxxxxxxxx</code>
                <Button type="link" size="small" className="ml-2">复制</Button>
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">2024-01-15</Descriptions.Item>
            </Descriptions>
            <Button danger className="mt-4">重新生成密钥</Button>
          </div>

          <hr className="border-gray-100" />

          <div>
            <Typography.Title level={5}>登录安全</Typography.Title>
            <div className="flex items-center justify-between py-2">
              <div>
                <Typography.Text strong>双因素认证 (2FA)</Typography.Text>
                <div className="text-xs text-gray-500">使用验证器 App 增强登录安全</div>
              </div>
              <Switch />
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="shadow-sm !rounded-xl overflow-hidden">
        <Tabs items={tabItems} />
      </Card>
    </div>
  );
}
