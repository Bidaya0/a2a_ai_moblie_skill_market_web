/**
 * Axios 请求实例封装
 * - 统一 baseURL / 超时 / Token 注入
 * - 统一响应拦截（错误码处理）
 * - 自动数据格式转换（snake_case ↔ camelCase）
 */

import axios from 'axios';
import { message } from 'antd';
import { storage } from '@/utils/storage';
import { STORAGE_KEYS } from '@/utils/constants';
import { transformKeysToCamel, transformKeysToSnake } from '@/utils/transform';

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// 请求拦截器：自动注入 Token 和转换请求体格式
request.interceptors.request.use((config) => {
  const token = storage.get<string>(STORAGE_KEYS.TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // 转换请求体格式（camelCase → snake_case）
  // 注意：只转换 POST/PUT/PATCH 请求的 data，不转换 URL 参数
  if (config.data && (config.method === 'post' || config.method === 'put' || config.method === 'patch')) {
    // 检查是否是 FormData 或 Blob，这些不需要转换
    if (!(config.data instanceof FormData) && !(config.data instanceof Blob)) {
      config.data = transformKeysToSnake(config.data);
    }
  }
  
  return config;
});

// 响应拦截器：统一错误处理和数据格式转换
request.interceptors.response.use(
  (response) => {
    const { data } = response;
    // 后端统一格式：{ code: 0, data: T, message: string }
    if (data.code !== undefined && data.code !== 0) {
      message.error(data.message || '请求失败');
      return Promise.reject(new Error(data.message));
    }
    
    // 提取实际数据（兼容有/无 code 包裹的响应）
    const actualData = data.data ?? data;
    
    // 转换响应数据格式（snake_case → camelCase）
    return transformKeysToCamel(actualData);
  },
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      // Token 过期，清除登录态并跳转
      storage.remove(STORAGE_KEYS.TOKEN);
      storage.remove(STORAGE_KEYS.USER_INFO);
      window.location.href = '/login';
    } else if (status === 403) {
      message.error('无权限访问');
    } else if (status === 500) {
      message.error('服务器内部错误');
    } else {
      message.error(error.message || '网络异常');
    }
    return Promise.reject(error);
  },
);

export default request;
