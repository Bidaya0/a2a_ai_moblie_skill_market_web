/**
 * 执行结果展示组件
 * 统一的执行结果展示格式：左侧步骤时间轴 + 右侧截图预览
 */

import { useState, useEffect } from 'react';
import {
  Card, Tag, Typography, Space, Steps, Image, Descriptions, Row, Col, Alert, Spin,
} from 'antd';
import {
  CheckCircleFilled, CloseCircleFilled, LoadingOutlined, CameraOutlined,
} from '@ant-design/icons';
import { formatTime, formatDuration } from '@/utils/format';
import { ACTION_ICONS, ACTION_LABELS } from '@/utils/execution';
import type { SkillExecution, ExecutionStep } from '@/types/execution';

const { Text, Paragraph } = Typography;

export interface ExecutionResultViewProps {
  execution: SkillExecution;
  showTitle?: boolean;  // 是否显示标题栏
  showPoints?: boolean; // 是否显示点数
  compact?: boolean;    // 紧凑模式（用于弹窗）
  onCancel?: () => void; // 取消回调（用于进行中的任务）
}

export default function ExecutionResultView({
  execution,
  showTitle = false,
  showPoints = false,
  compact = false,
  onCancel,
}: ExecutionResultViewProps) {
  const [selectedStep, setSelectedStep] = useState<ExecutionStep | null>(null);

  const steps = execution.result?.steps || [];
  const isRunning = execution.status === 'running';
  const isFailed = execution.status === 'failed';

  // 计算当前执行进度（进行中的任务）
  const completedSteps = steps.filter((s) => s.success !== undefined).length;
  const totalSteps = execution.result?.stepCount || steps.length;

  // 默认选中最后一步（如失败则选中失败步骤）
  useEffect(() => {
    if (steps.length > 0 && !selectedStep) {
      const failedStep = steps.find((s) => s.success === false);
      setSelectedStep(failedStep || steps[steps.length - 1]);
    }
  }, [steps, selectedStep]);

  // Steps 组件状态映射
  const getStepStatus = (step: ExecutionStep, index: number) => {
    if (step.success === false) return 'error' as const;
    if (step.success === true) return 'finish' as const;
    // 最后一步且正在运行中
    if (isRunning && index === steps.length - 1 && step.duration === undefined) return 'process' as const;
    return 'wait' as const;
  };

  return (
    <div className={compact ? '' : 'space-y-4'}>
      {/* 结果摘要（成功/失败消息） */}
      {execution.message && (
        <Alert
          message={execution.message}
          type={isFailed ? 'error' : isRunning ? 'info' : 'success'}
          showIcon
          className="!mb-4 !rounded-lg"
          description={
            execution.result ? (
              <Space>
                <Text type="secondary">共 {totalSteps} 步</Text>
                <Text type="secondary">•</Text>
                <Text type="secondary">
                  {execution.result.executionTimeMs > 0
                    ? `耗时 ${formatDuration(execution.result.executionTimeMs)}`
                    : `已完成 ${completedSteps}/${totalSteps} 步`
                  }
                </Text>
              </Space>
            ) : undefined
          }
        />
      )}

      {/* 主体：左侧步骤 + 右侧截图 */}
      <Row gutter={compact ? [16, 16] : [24, 24]}>
        {/* 左侧：步骤时间轴 */}
        <Col xs={24} lg={10}>
          <Card 
            title="执行步骤" 
            className="shadow-sm" 
            styles={{ body: { padding: compact ? '12px 16px' : '16px 24px' } }}
          >
            <Steps
              direction="vertical"
              size="small"
              current={steps.length - 1}
              items={steps.map((step, index) => ({
                title: (
                  <div
                    className={`cursor-pointer py-1 px-2 rounded-md transition-colors ${selectedStep?.step === step.step ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                    onClick={() => setSelectedStep(step)}
                  >
                    <div className="flex items-center justify-between">
                      <Text strong className={step.success === false ? '!text-red-600' : ''}>
                        {step.action}
                      </Text>
                      {step.screenshot && (
                        <CameraOutlined className="text-gray-400 text-xs ml-2" />
                      )}
                    </div>
                    <Space className="mt-1" size={4}>
                      <Tag color="default" className="!text-xs !px-1.5 !py-0 !border-0 !bg-gray-100">
                        {ACTION_ICONS[step.actionType]}
                        <span className="ml-1">{ACTION_LABELS[step.actionType]}</span>
                      </Tag>
                      {step.duration !== undefined && (
                        <Text type="secondary" className="!text-xs">{formatDuration(step.duration)}</Text>
                      )}
                      {isRunning && index === steps.length - 1 && step.duration === undefined && (
                        <Text type="secondary" className="!text-xs text-blue-500">
                          <LoadingOutlined spin className="mr-1" />执行中...
                        </Text>
                      )}
                    </Space>
                    {/* 失败步骤的错误信息 */}
                    {step.success === false && step.errorMessage && (
                      <div className="mt-1 text-xs text-red-500 bg-red-50 px-2 py-1 rounded">
                        ❌ {step.errorMessage}
                      </div>
                    )}
                  </div>
                ),
                status: getStepStatus(step, index),
                icon: step.success === false
                  ? <CloseCircleFilled className="text-red-500" />
                  : step.success === true
                    ? <CheckCircleFilled className="text-green-500" />
                    : isRunning && index === steps.length - 1
                      ? <LoadingOutlined spin className="text-blue-500" />
                      : undefined,
              }))}
            />

            {/* 进行中时显示进度提示 */}
            {isRunning && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700 flex items-center">
                <LoadingOutlined spin className="mr-2" />
                任务正在执行中... 已完成 {completedSteps}/{totalSteps} 步
              </div>
            )}
          </Card>
        </Col>

        {/* 右侧：截图预览区 */}
        <Col xs={24} lg={14}>
          <Card
            title={
              selectedStep
                ? `步骤 ${selectedStep.step}：${selectedStep.action}`
                : '截图预览'
            }
            extra={
              selectedStep && (
                <Tag color={selectedStep.success === false ? 'red' : selectedStep.success === true ? 'green' : 'blue'}>
                  {selectedStep.success === false ? '失败' : selectedStep.success === true ? '成功' : '进行中'}
                </Tag>
              )
            }
            className="shadow-sm"
          >
            {selectedStep?.screenshot ? (
              <div className="space-y-4">
                {/* 截图展示 —— 模拟手机屏幕 */}
                <div className="flex justify-center">
                  <div className="relative bg-slate-900 rounded-[2rem] p-3 shadow-2xl max-w-xs">
                    {/* 手机顶部缺口 */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-slate-900 rounded-b-2xl z-10" />
                    {/* 截图内容 */}
                    <div className="rounded-[1.5rem] overflow-hidden bg-white">
                      <Image
                        src={selectedStep.screenshot}
                        alt={`步骤 ${selectedStep.step} 截图`}
                        className="!w-full"
                        style={{ aspectRatio: '9/16', objectFit: 'cover' }}
                        placeholder={
                          <div className="flex items-center justify-center bg-gray-100" style={{ width: '100%', aspectRatio: '9/16' }}>
                            <Spin tip="加载截图..." />
                          </div>
                        }
                        fallback="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='640' fill='%23f0f0f0'%3E%3Crect width='360' height='640'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-size='16'%3E截图加载失败%3C/text%3E%3C/svg%3E"
                      />
                    </div>
                  </div>
                </div>

                {/* 步骤详情信息 */}
                <Descriptions column={2} size="small" bordered className="mt-4">
                  <Descriptions.Item label="动作类型">
                    {ACTION_ICONS[selectedStep.actionType]}
                    <span className="ml-1">{ACTION_LABELS[selectedStep.actionType]}</span>
                  </Descriptions.Item>
                  <Descriptions.Item label="耗时">
                    {selectedStep.duration !== undefined ? formatDuration(selectedStep.duration) : '进行中...'}
                  </Descriptions.Item>
                  {selectedStep.timestamp && (
                    <Descriptions.Item label="执行时间" span={2}>
                      {formatTime(selectedStep.timestamp)}
                    </Descriptions.Item>
                  )}
                  {selectedStep.errorMessage && (
                    <Descriptions.Item label="错误信息" span={2}>
                      <Text type="danger">{selectedStep.errorMessage}</Text>
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </div>
            ) : selectedStep ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <CameraOutlined className="text-4xl mb-3" />
                <Text type="secondary">该步骤无截图</Text>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <Text type="secondary">点击左侧步骤查看截图</Text>
              </div>
            )}

            {/* 所有截图缩略图导航 */}
            {steps.some((s) => s.screenshot) && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <Text type="secondary" className="text-xs block mb-2">全部截图</Text>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  <Image.PreviewGroup>
                    {steps.filter((s) => s.screenshot).map((step) => (
                      <div
                        key={step.step}
                        className={`flex-shrink-0 cursor-pointer rounded-lg overflow-hidden border-2 transition-colors ${selectedStep?.step === step.step ? 'border-blue-500' : 'border-transparent hover:border-gray-300'}`}
                        onClick={() => setSelectedStep(step)}
                      >
                        <Image
                          src={step.screenshot}
                          alt={`步骤 ${step.step}`}
                          width={56}
                          height={100}
                          className="object-cover"
                          preview={false}
                        />
                        <div className={`text-center text-xs py-0.5 ${step.success === false ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-500'}`}>
                          {step.step}
                        </div>
                      </div>
                    ))}
                  </Image.PreviewGroup>
                </div>
              </div>
            )}
          </Card>

          {/* 任务指令卡 */}
          {execution.result?.instruction && (
            <Card title="原始任务指令" className="shadow-sm mt-4" size="small">
              <Paragraph className="!mb-0 text-gray-600">
                {execution.result.instruction}
              </Paragraph>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
}
