/**
 * 通用类型定义
 */

// 分页返回结构
export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// 分页请求参数
export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// 统一 API 响应格式
export interface ApiResponse<T = unknown> {
  code: number;       // 0=成功, 非0=失败
  data: T;
  message: string;
}
