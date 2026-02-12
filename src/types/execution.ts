/**
 * 执行记录相关类型定义
 * 参考: 实际 Agent 返回的 custom.action.result 事件格式
 */

// 单个执行步骤
export interface ExecutionStep {
  step: number;                // 步骤序号
  action: string;              // 步骤描述，如 "打开QQ浏览器"
  actionType: ActionType;      // 动作类型
  screenshot?: string;         // 该步骤执行后的截图 URL
  timestamp?: number;          // 步骤执行时间戳
  duration?: number;           // 步骤耗时(ms)
  success?: boolean;           // 步骤是否成功（失败步骤高亮显示）
  errorMessage?: string;       // 步骤失败时的错误信息
}

// 动作类型枚举
export type ActionType =
  | 'launch'    // 启动应用
  | 'click'     // 点击操作
  | 'input'     // 输入文本
  | 'scroll'    // 滚动操作
  | 'locate'    // 定位元素
  | 'wait'      // 等待
  | 'back'      // 返回
  | 'screenshot'// 截屏
  | 'other';    // 其他

// 执行结果详情（对应 payload.result）
export interface ExecutionResult {
  instruction: string;         // 原始任务指令
  stepCount: number;           // 总步骤数
  executionTimeMs: number;     // 总执行耗时(ms)
  steps: ExecutionStep[];      // 步骤列表
}

// 技能调用记录（完整结构）
export interface SkillExecution {
  executionId: string;
  skillId: string;
  skillName: string;
  callerId: string;
  providerId: string;
  deviceName: string;
  // 输入参数（已废弃，保留用于向后兼容。新技能是场景化的，不需要参数）
  input: Record<string, unknown>;
  // 执行结果（对应 payload）
  success?: boolean;
  message?: string;            // 结果摘要，如 "在QQ浏览器中找到最热门的小说：《斗罗大陆》"
  result?: ExecutionResult;    // 详细步骤和截图
  // 旧字段保留兼容
  output?: Record<string, unknown>;
  screenshots?: string[];      // 全局截图（非步骤级截图时使用）
  // 状态
  status: ExecutionStatus;
  pointsCharged: number;
  errorMessage?: string;
  // 时间
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
}

export type ExecutionStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

// 执行记录查询参数
export interface ExecutionQueryParams {
  page?: number;
  pageSize?: number;
  status?: ExecutionStatus;
  skillId?: string;
}
