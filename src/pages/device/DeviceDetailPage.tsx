/**
 * 设备详情页 —— 设备信息 + 探索模式设置
 * 参考 test.html #device-detail
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button, Card, Space, Switch, Tag, Input, Descriptions, Typography, message, Select, Modal, List,
} from 'antd';
import {
  ArrowLeftOutlined, CompassOutlined, AndroidOutlined, ThunderboltOutlined, PlayCircleOutlined, ClockCircleOutlined,
} from '@ant-design/icons';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { deviceService } from '@/services/deviceService';
import { executionService } from '@/services/executionService';
import DeviceStatusBadge from '@/components/device/DeviceStatusBadge';
import ExecutionResultView from '@/components/execution/ExecutionResultView';
import { formatTime, formatRelativeTime, formatDuration } from '@/utils/format';
import type { SkillExecution } from '@/types/execution';

const { TextArea } = Input;
const { Text } = Typography;

export default function DeviceDetailPage() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const navigate = useNavigate();
  const { currentDevice, loading, fetchDeviceDetail } = useDeviceStore();

  // 探索模式本地状态
  const [explorationEnabled, setExplorationEnabled] = useState(false);
  const [explorationReasons, setExplorationReasons] = useState<string[]>([]);
  const [keywords, setKeywords] = useState('');
  const [blockAction, setBlockAction] = useState<string>('stop_and_notify');
  
  // 设备动作相关状态
  const [actionDescription, setActionDescription] = useState('');
  const [invoking, setInvoking] = useState(false);
  const [actionHistory, setActionHistory] = useState<any[]>([]);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [pollingTimer, setPollingTimer] = useState<number | null>(null);
  const [latestAction, setLatestAction] = useState<any | null>(null); // 最近一次执行结果（原始格式）
  const [latestExecution, setLatestExecution] = useState<SkillExecution | null>(null); // 最近一次执行结果（统一格式）

  useEffect(() => {
    if (deviceId) fetchDeviceDetail(deviceId);
    
    // 清理轮询定时器
    return () => {
      if (pollingTimer) {
        clearTimeout(pollingTimer);
      }
    };
  }, [deviceId, fetchDeviceDetail, pollingTimer]);

  // 同步设备数据到本地状态 + 获取探索模式详细原因
  useEffect(() => {
    if (currentDevice) {
      setExplorationEnabled(currentDevice.explorationEnabled);
      setKeywords(currentDevice.blockedKeywords.join(', '));
      // 动态获取探索模式支持原因
      deviceService.getExplorationConfig(currentDevice.deviceId).then((config) => {
        setExplorationReasons(config.reasons || []);
      });
    }
  }, [currentDevice]);

  if (loading || !currentDevice) {
    return <div className="flex items-center justify-center h-64"><Text type="secondary">加载中...</Text></div>;
  }

  // 切换探索模式
  const handleToggleExploration = async (checked: boolean) => {
    setExplorationEnabled(checked);
    await deviceService.updateExplorationConfig(currentDevice.deviceId, { enabled: checked });
    message.success(checked ? '探索模式已开启' : '探索模式已关闭');
  };

  // 保存安全拦截词
  const handleSaveKeywords = async () => {
    const keywordList = keywords.split(/[,，\s]+/).filter(Boolean);
    await deviceService.updateSafetyConfig(currentDevice.deviceId, keywordList);
    message.success('安全拦截词已保存');
  };

  // 下发设备动作
  const handleInvokeAction = async () => {
    if (!actionDescription.trim()) {
      message.warning('请输入动作描述');
      return;
    }
    
    if (currentDevice.status !== 'online') {
      message.error('设备不在线，无法下发指令');
      return;
    }
    
    setInvoking(true);
    try {
      const result = await deviceService.invokeAction(currentDevice.deviceId, actionDescription.trim());
      const actionId = result.actionId;
      message.success('指令已下发，等待设备执行...');
      setActionDescription('');
      
      // 轮询 action 状态直到不再是 pending
      let pollCount = 0;
      const maxPollCount = 60; // 最多轮询60次（2分钟）
      
      const pollActionStatus = async (): Promise<void> => {
        pollCount++;
        
        // 防止无限轮询
        if (pollCount > maxPollCount) {
          setInvoking(false);
          message.warning('执行超时，请查看执行历史获取最新状态');
          loadActionHistory();
          return;
        }
        
        try {
          const action = await deviceService.getActionDetail(currentDevice.deviceId, actionId);
          
          if (action.status === 'pending' || action.status === 'running') {
            // 继续轮询
            const timer = setTimeout(() => pollActionStatus(), 2000); // 每2秒轮询一次
            setPollingTimer(timer);
          } else {
            // 执行完成（成功或失败）
            setInvoking(false);
            setPollingTimer(null);
            setLatestAction(action); // 保存最新执行结果（原始格式）
            
            // 获取统一格式的执行结果
            try {
              const execution = await executionService.getExecutionDetail(actionId);
              setLatestExecution(execution);
            } catch (error) {
              console.error('获取执行详情失败:', error);
              // 即使获取失败，也保存原始数据
            }
            
            if (action.status === 'success') {
              message.success(action.message || '执行成功');
            } else if (action.status === 'failed') {
              message.error(action.message || '执行失败');
            }
            // 刷新历史记录
            loadActionHistory();
          }
        } catch (error) {
          console.error('轮询 action 状态失败:', error);
          // 即使轮询失败，也停止 loading，避免一直卡住
          setInvoking(false);
          setPollingTimer(null);
          loadActionHistory();
        }
      };
      
      // 开始轮询
      const timer = setTimeout(() => pollActionStatus(), 2000); // 2秒后开始第一次轮询
      setPollingTimer(timer);
    } catch (error: any) {
      message.error(error.message || '下发指令失败');
      setInvoking(false);
    }
  };

  // 加载动作执行历史
  const loadActionHistory = async () => {
    try {
      const history = await deviceService.getActionHistory(currentDevice.deviceId, 20);
      setActionHistory(history);
    } catch (error) {
      console.error('加载执行历史失败:', error);
    }
  };

  // 打开历史记录弹窗
  const handleShowHistory = () => {
    setHistoryModalVisible(true);
    loadActionHistory();
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* 返回按钮 */}
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/devices')}
        className="!px-0 mb-4 text-gray-500"
      >
        返回设备列表
      </Button>

      {/* ---- 设备信息卡片 ---- */}
      <Card className="mb-6 shadow-sm">
        <div className="flex justify-between items-start">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mr-5">
              <AndroidOutlined className="text-3xl text-slate-600" />
            </div>
            <div>
              <Typography.Title level={3} className="!mb-1">{currentDevice.deviceName}</Typography.Title>
              <Space size="middle">
                <DeviceStatusBadge status={currentDevice.status} />
                <Text type="secondary">ID: {currentDevice.deviceId}</Text>
                <Text type="secondary">{currentDevice.model}</Text>
                <Text type="secondary">{currentDevice.osVersion}</Text>
              </Space>
            </div>
          </div>
          <Space>
            <Button
              icon={<PlayCircleOutlined />}
              type="primary"
              onClick={handleInvokeAction}
              loading={invoking}
              disabled={currentDevice.status !== 'online'}
            >
              执行动作
            </Button>
            <Button
              icon={<ClockCircleOutlined />}
              onClick={handleShowHistory}
            >
              执行历史
            </Button>
            <Button
              icon={<ThunderboltOutlined />}
              onClick={() => navigate(`/skills/publish/${currentDevice.deviceId}`)}
            >
              发布技能
            </Button>
          </Space>
        </div>

        {/* 设备详细信息 */}
        <Descriptions className="mt-4" column={{ xs: 1, sm: 2, md: 4 }} size="small">
          <Descriptions.Item label="注册时间">{formatTime(currentDevice.registeredAt)}</Descriptions.Item>
          <Descriptions.Item label="最后心跳">{currentDevice.lastHeartbeat ? formatTime(currentDevice.lastHeartbeat) : '--'}</Descriptions.Item>
          <Descriptions.Item label="权限列表">
            {currentDevice.capabilities.map((cap) => (
              <Tag key={cap} color="blue" className="!mb-1">{cap}</Tag>
            ))}
            {currentDevice.capabilities.length === 0 && <Text type="secondary">无</Text>}
          </Descriptions.Item>
          <Descriptions.Item label="探索模式">
            {currentDevice.explorationSupported
              ? <Tag color="green">支持</Tag>
              : <Tag color="default">不支持</Tag>
            }
          </Descriptions.Item>
        </Descriptions>
        
        {/* 快速执行动作 - 紧凑版 */}
        <div className="mt-4">
          <Space.Compact className="w-full" size="small">
            <Input
              placeholder="输入动作描述，例如：打开微信..."
              value={actionDescription}
              onChange={(e) => setActionDescription(e.target.value)}
              onPressEnter={handleInvokeAction}
              disabled={invoking || currentDevice.status !== 'online'}
              size="small"
            />
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={handleInvokeAction}
              loading={invoking}
              disabled={currentDevice.status !== 'online'}
              size="small"
            >
              执行
            </Button>
          </Space.Compact>
          {currentDevice.status !== 'online' && (
            <Text type="secondary" className="text-xs block mt-1">
              设备不在线
            </Text>
          )}
        </div>
      </Card>

      {/* 最近执行结果展示 */}
      {latestExecution && (
        <Card className="mb-6 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2">
              <Text strong>执行结果</Text>
              <Tag color={latestExecution.status === 'completed' ? 'green' : latestExecution.status === 'failed' ? 'red' : 'default'}>
                {latestExecution.status === 'completed' ? '成功' : latestExecution.status === 'failed' ? '失败' : latestExecution.status}
              </Tag>
            </div>
            <Button
              type="text"
              size="small"
              onClick={() => {
                setLatestAction(null);
                setLatestExecution(null);
              }}
            >
              关闭
            </Button>
          </div>
          
          <ExecutionResultView execution={latestExecution} />
        </Card>
      )}

      {/* 探索模式设置 */}
      <Card
        title={
          <span className="flex items-center">
            <CompassOutlined className="text-blue-500 mr-2" />
            探索模式设置
          </span>
        }
        className="shadow-sm"
      >
        {/* 开关区域 */}
        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg mb-6">
          <div>
            <Text strong>允许自动探索</Text>
            <div className="text-xs text-gray-500 mt-1">
              设备将在空闲时自动分析屏幕内容并上报潜在技能
            </div>
          </div>
          <Switch
            checked={explorationEnabled}
            onChange={handleToggleExploration}
            disabled={!currentDevice.explorationSupported}
          />
        </div>

        {/* 不支持/建议信息 —— 动态展示具体原因 */}
        {explorationReasons.length > 0 && (
          <div className={`mb-4 p-3 rounded-lg text-sm ${!currentDevice.explorationSupported ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-yellow-50 border border-yellow-200 text-yellow-700'}`}>
            <ul className="list-disc pl-4 space-y-1">
              {explorationReasons.map((reason, i) => (
                <li key={i}>{reason}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 安全拦截词 */}
        <div className="space-y-4">
          <div>
            <Text strong className="block mb-2">安全拦截关键词</Text>
            <Text type="secondary" className="block mb-2 text-xs">
              多个关键词用逗号分隔。包含这些词的界面操作将被自动拦截。
            </Text>
            <TextArea
              rows={4}
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="例如: 支付, 密码, 设置, 银行, 转账..."
              className="!rounded-lg"
            />
            <Text type="secondary" className="text-xs block mt-1">
              系统默认拦截词: 支付, 转账, 密码, 删除（不可修改）
            </Text>
          </div>

          {/* 拦截行为选择（文档 §2.3.3 blockAction） */}
          <div>
            <Text strong className="block mb-2">触发拦截时的行为</Text>
            <Select
              value={blockAction}
              onChange={setBlockAction}
              className="!w-full"
              options={[
                { value: 'stop_and_notify', label: '停止操作并通知用户' },
                { value: 'skip_and_continue', label: '跳过当前步骤继续执行' },
                { value: 'ask_confirmation', label: '暂停并请求用户确认' },
              ]}
            />
          </div>

          <div className="flex justify-end">
            <Button type="primary" onClick={handleSaveKeywords}>
              保存配置
            </Button>
          </div>
        </div>
      </Card>

      {/* 执行历史弹窗 */}
      <Modal
        title="执行历史"
        open={historyModalVisible}
        onCancel={() => setHistoryModalVisible(false)}
        footer={null}
        width={800}
      >
        <List
          dataSource={actionHistory}
          renderItem={(action) => (
            <List.Item>
              <div className="w-full">
                <div className="flex justify-between items-start mb-2">
                  <Text strong>{action.instruction}</Text>
                  <Tag color={action.status === 'success' ? 'green' : action.status === 'failed' ? 'red' : 'default'}>
                    {action.status === 'success' ? '成功' : action.status === 'failed' ? '失败' : action.status}
                  </Tag>
                </div>
                {action.message && (
                  <Text type="secondary" className="block mb-2">{action.message}</Text>
                )}
                {action.result && (
                  <div className="mt-2">
                    {action.stepCount > 0 && (
                      <Text type="secondary" className="text-xs">
                        共 {action.stepCount} 步，耗时 {action.executionTimeMs / 1000}s
                      </Text>
                    )}
                    {action.result.steps && action.result.steps.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {action.result.steps.map((step: any, idx: number) => (
                          <div key={idx} className="text-xs text-gray-500">
                            {step.step}. {step.action} {step.actionType && `(${step.actionType})`}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <Text type="secondary" className="text-xs block mt-2">
                  {formatRelativeTime(action.createdAt)}
                </Text>
              </div>
            </List.Item>
          )}
          locale={{ emptyText: '暂无执行记录' }}
        />
      </Modal>
    </div>
  );
}
