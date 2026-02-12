/**
 * 技能详情/编辑页 —— 查看、编辑、暂停/恢复/下架
 */

import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Descriptions, Form, Input, InputNumber, Space, Tag, Typography, message, Popconfirm, Modal, Alert, Spin } from 'antd';
import { ArrowLeftOutlined, PauseCircleOutlined, PlayCircleOutlined, DeleteOutlined, BugOutlined } from '@ant-design/icons';
import { skillService } from '@/services/skillService';
import { executionService } from '@/services/executionService';
import { SKILL_CATEGORY_MAP } from '@/utils/constants';
import { formatPoints, formatPercent, formatDuration, formatTime } from '@/utils/format';
import type { PublishedSkill } from '@/types/skill';
import type { SkillExecution } from '@/types/execution';
import ExecutionResultView from '@/components/execution/ExecutionResultView';
import request from '@/services/request';

const { TextArea } = Input;

export default function SkillDetailPage() {
  const { skillId } = useParams<{ skillId: string }>();
  const navigate = useNavigate();
  const [skill, setSkill] = useState<PublishedSkill | null>(null);
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm();
  const [debugModalVisible, setDebugModalVisible] = useState(false);
  const [debugLoading, setDebugLoading] = useState(false);
  const [debugResult, setDebugResult] = useState<any>(null);
  const [debugExecution, setDebugExecution] = useState<SkillExecution | null>(null);
  const [pollingExecution, setPollingExecution] = useState(false);
  const pollingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (skillId) {
      skillService.getSkillDetail(skillId).then(setSkill);
    }
    
    // 清理轮询定时器
    return () => {
      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current);
      }
    };
  }, [skillId]);

  if (!skill) return <div className="text-center py-16 text-gray-400">加载中...</div>;

  const isActive = skill.status === 'active';

  // 暂停/恢复
  const handleToggleStatus = async () => {
    if (isActive) {
      await skillService.pauseSkill(skill.skillId);
      message.info('技能已暂停');
    } else {
      await skillService.resumeSkill(skill.skillId);
      message.success('技能已恢复');
    }
    const updated = await skillService.getSkillDetail(skill.skillId);
    setSkill(updated);
  };

  // 下架
  const handleDelete = async () => {
    await skillService.deleteSkill(skill.skillId);
    message.success('技能已下架');
    navigate('/skills');
  };

  // 保存编辑
  const handleSave = async () => {
    const values = await form.validateFields();
    await skillService.updateSkill(skill.skillId, values);
    message.success('保存成功');
    setEditing(false);
    const updated = await skillService.getSkillDetail(skill.skillId);
    setSkill(updated);
  };

  // 轮询获取执行详情
  const pollExecutionDetail = async (executionId: string) => {
    try {
      const execution = await executionService.getExecutionDetail(executionId);
      setDebugExecution(execution);
      
      // 如果还在运行中，继续轮询
      if (execution.status === 'running' || execution.status === 'queued') {
        pollingTimerRef.current = window.setTimeout(() => {
          pollExecutionDetail(executionId);
        }, 2000); // 每2秒轮询一次
      } else {
        setPollingExecution(false);
      }
    } catch (error) {
      console.error('获取执行详情失败:', error);
      setPollingExecution(false);
    }
  };

  // 调试技能
  const handleDebug = async () => {
    if (!skill) return;
    
    try {
      setDebugLoading(true);
      setDebugResult(null);
      setDebugExecution(null);
      setPollingExecution(false);
      
      // 清理之前的轮询
      if (pollingTimerRef.current) {
        clearTimeout(pollingTimerRef.current);
        pollingTimerRef.current = null;
      }
      
      // 新技能是场景化的，不需要参数，直接执行
      // 调用技能执行接口（使用当前用户作为调用者）
      const response = await request.post(`/market/skills/${skill.skillId}/execute`, {
        input_params: {},
      }, {
        params: { caller_id: skill.ownerId },
      });
      
      const executionId = response.data?.executionId || response.executionId;
      
      if (executionId) {
        setDebugResult({
          success: true,
          executionId,
          message: '技能执行已启动',
        });
        
        // 开始轮询获取执行详情
        setPollingExecution(true);
        pollExecutionDetail(executionId);
      } else {
        setDebugResult({
          success: false,
          error: '未获取到执行ID',
        });
      }
    } catch (error: any) {
      setDebugResult({
        success: false,
        error: error.message || '执行失败',
      });
    } finally {
      setDebugLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate('/skills')} className="!px-0 mb-4 text-gray-500">
        返回技能列表
      </Button>

      {/* 技能信息卡 */}
      <Card className="mb-6 shadow-sm">
        <div className="flex justify-between items-start">
          <div>
            <Typography.Title level={3} className="!mb-1">
              {skill.name}
              <Tag color={isActive ? 'green' : 'default'} className="ml-3 align-middle">
                {isActive ? '已上架' : '已暂停'}
              </Tag>
            </Typography.Title>
            <Typography.Paragraph type="secondary">{skill.description}</Typography.Paragraph>
          </div>
          <Space>
            <Button
              icon={isActive ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
              onClick={handleToggleStatus}
            >
              {isActive ? '暂停' : '恢复'}
            </Button>
            <Popconfirm title="确定下架该技能？" onConfirm={handleDelete} okText="确定" cancelText="取消">
              <Button danger icon={<DeleteOutlined />}>下架</Button>
            </Popconfirm>
          </Space>
        </div>

        <Descriptions column={{ xs: 1, sm: 2, md: 4 }} size="small" className="mt-4">
          <Descriptions.Item label="分类">{SKILL_CATEGORY_MAP[skill.category]}</Descriptions.Item>
          <Descriptions.Item label="定价">{skill.pointsCost} pts/次</Descriptions.Item>
          <Descriptions.Item label="累计调用">{formatPoints(skill.totalExecutions)}</Descriptions.Item>
          <Descriptions.Item label="成功率">{skill.successRate > 0 ? formatPercent(skill.successRate) : '--'}</Descriptions.Item>
          <Descriptions.Item label="平均耗时">{skill.avgExecutionTime > 0 ? formatDuration(skill.avgExecutionTime) : '--'}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{formatTime(skill.createdAt)}</Descriptions.Item>
          <Descriptions.Item label="关联设备">{skill.deviceId}</Descriptions.Item>
          <Descriptions.Item label="公开上架">{skill.isPublic ? '是' : '否'}</Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 编辑区域 */}
      <Card title={editing ? '编辑技能信息' : '技能配置'} className="shadow-sm"
        extra={
          !editing && (
            <Space>
              <Button type="link" icon={<BugOutlined />} onClick={() => setDebugModalVisible(true)}>
                调试
              </Button>
              <Button type="link" onClick={() => { setEditing(true); form.setFieldsValue(skill); }}>编辑</Button>
            </Space>
          )
        }
      >
        {editing ? (
          <Form form={form} layout="vertical" requiredMark={false}>
            <Form.Item label="技能名称" name="name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item label="定价 (pts/次)" name="pointsCost" rules={[{ required: true }]}>
              <InputNumber min={1} max={1000} className="!w-full" />
            </Form.Item>
            <Form.Item label="描述" name="description" rules={[{ required: true }]}>
              <TextArea rows={4} />
            </Form.Item>
            <Form.Item 
              label="提示词（下发给设备的指令）" 
              name="prompt" 
              tooltip="支持使用 {参数名} 占位符，例如：在美团中搜索 {keyword}，价格不超过 {maxPrice} 元"
              rules={[{ required: true, message: '请输入提示词' }]}
            >
              <TextArea 
                rows={6} 
                placeholder="例如：在{appName}中搜索{keyword}，筛选价格不超过{maxPrice}元的商品，并返回前3个结果"
              />
            </Form.Item>
            <Alert
              message="提示词说明"
              description="提示词会下发给设备客户端执行。可以使用 {参数名} 占位符，参数名需要与 inputSchema 中定义的属性名一致。设备会根据提示词和输入参数执行相应的操作步骤。"
              type="info"
              showIcon
              className="mb-4"
            />
            <div className="flex justify-end space-x-3">
              <Button onClick={() => setEditing(false)}>取消</Button>
              <Button type="primary" onClick={handleSave}>保存更改</Button>
            </div>
          </Form>
        ) : (
          <div className="space-y-3">
            <div className="text-gray-500">
              <p><strong>名称:</strong> {skill.name}</p>
              <p><strong>定价:</strong> {skill.pointsCost} pts/次</p>
              <p><strong>描述:</strong> {skill.description}</p>
            </div>
            {skill.prompt && (
              <div className="mt-4 p-4 bg-gray-50 rounded">
                <Typography.Text strong className="block mb-2">提示词：</Typography.Text>
                <Typography.Text code className="whitespace-pre-wrap">{skill.prompt || '（未设置）'}</Typography.Text>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* 调试弹窗 */}
      <Modal
        title="调试技能"
        open={debugModalVisible}
        onCancel={() => {
          setDebugModalVisible(false);
          setDebugResult(null);
          setDebugExecution(null);
          setPollingExecution(false);
          // 清理轮询
          if (pollingTimerRef.current) {
            clearTimeout(pollingTimerRef.current);
            pollingTimerRef.current = null;
          }
        }}
        footer={null}
        width={1200}
        style={{ top: 20 }}
      >
        <div>
          <Alert
            message="调试说明"
            description="新技能设计为场景化，提示词已包含所有必要信息，不需要输入参数。点击执行按钮即可开始调试。"
            type="info"
            showIcon
            className="mb-4"
          />
          {skill.prompt && (
            <div className="mb-4 p-4 bg-gray-50 rounded">
              <Typography.Text strong className="block mb-2">执行提示词：</Typography.Text>
              <Typography.Text code className="whitespace-pre-wrap text-sm">{skill.prompt}</Typography.Text>
            </div>
          )}
          <Button type="primary" onClick={handleDebug} loading={debugLoading} block size="large">
            执行调试
          </Button>
        </div>

        {debugLoading && (
          <div className="text-center py-8">
            <Spin size="large" />
            <p className="mt-4 text-gray-500">正在执行技能...</p>
          </div>
        )}

        {debugResult && !debugResult.success && (
          <div className="mt-4">
            <Alert
              message="执行失败"
              description={debugResult.error}
              type="error"
              showIcon
            />
          </div>
        )}

        {/* 显示执行结果 */}
        {debugExecution && (
          <div className="mt-4">
            <div className="mb-4 flex justify-between items-center">
              <div>
                <Typography.Text strong>执行结果</Typography.Text>
                {pollingExecution && (
                  <Spin size="small" className="ml-2" />
                )}
              </div>
              <Button
                type="link"
                size="small"
                onClick={() => navigate(`/executions/${debugExecution.executionId}`)}
              >
                查看完整详情 →
              </Button>
            </div>
            <ExecutionResultView execution={debugExecution} compact={true} />
          </div>
        )}

        {/* 如果执行已启动但还没有详情，显示提示 */}
        {debugResult?.success && !debugExecution && !debugLoading && (
          <div className="mt-4">
            <Alert
              message="执行已启动"
              description={
                <div>
                  <p>执行 ID: {debugResult.executionId}</p>
                  <p className="mt-2">正在获取执行详情...</p>
                </div>
              }
              type="info"
              showIcon
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
