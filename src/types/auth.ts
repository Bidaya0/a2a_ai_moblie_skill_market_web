/**
 * 用户认证相关类型定义
 */

export interface UserInfo {
  userId: string;
  username: string;
  email: string;
  avatar?: string;
  plan: 'free' | 'pro';
  createdAt: number;
}

export interface LoginResponse {
  token: string;
  user: UserInfo;
}
