/**
 * 认证 API 服务
 * 支持 SecondMe OAuth2 登录
 */

import request from './request';
import type { UserInfo } from '@/types/auth';

// SecondMe OAuth2 配置
const SECONDME_CLIENT_ID = import.meta.env.VITE_SECONDME_CLIENT_ID || '461b497d-6b85-49fc-9143-7ca986c5fdaf';
const SECONDME_AUTH_URL = 'https://go.second.me/oauth/';
// redirect_uri 指向后端 callback 端点（后端会用 client_secret 换取 token）
const OAUTH_REDIRECT_URI = import.meta.env.VITE_OAUTH_REDIRECT_URI || 'https://ai-moblie-skill-market-web.preview.tencent-zeabur.cn/api/auth/callback';

/**
 * 生成随机 state 字符串（用于 CSRF 防护）
 */
function generateState(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export const authService = {
  /** OAuth2 登录（启动授权流程） */
  startOAuthLogin: async (): Promise<void> => {
    // 生成 state
    const state = generateState();
    // 存储到 sessionStorage，用于前端验证（可选）
    sessionStorage.setItem('oauth_state', state);

    // 先调用后端API注册state（后端会存储state用于验证）
    try {
      await request.post('/auth/oauth/register-state', { state: state });
    } catch (err) {
      console.error('注册state失败:', err);
      // 如果注册失败，仍然继续流程（后端可以选择是否验证state）
    }

    // 构建授权 URL（标准 OAuth2 Authorization Code Flow）
    const params = new URLSearchParams({
      client_id: SECONDME_CLIENT_ID,
      redirect_uri: OAUTH_REDIRECT_URI,
      response_type: 'code',
      state: state,
      scope: 'user.info user.info.shades user.info.softmemory note.add chat',
    });

    const authUrl = `${SECONDME_AUTH_URL}?${params.toString()}`;

    // 跳转到 SecondMe 授权页面
    window.location.href = authUrl;
  },

  /** 获取当前用户信息 GET /api/auth/session */
  getCurrentUser: async (): Promise<UserInfo> => {
    try {
      const response = await request.get<{ valid: boolean; user?: any }>('/auth/session');
      // 后端返回格式: { valid: boolean, user: { userId, displayName, avatarUrl, email, createdAt, ... } }
      // request.ts 会自动将 snake_case 转换为 camelCase
      if (response.valid && response.user) {
        const backendUser = response.user;
        const frontendUser: UserInfo = {
          userId: backendUser.userId || '',
          username: backendUser.displayName || backendUser.username || '',
          email: backendUser.email || '',
          avatar: backendUser.avatarUrl || backendUser.avatar || '',
          plan: backendUser.plan || 'free',
          createdAt: backendUser.createdAt || Date.now(),
        };
        return frontendUser;
      }
      throw new Error('未登录或Session无效');
    } catch (error) {
      throw error;
    }
  },

  /** 验证当前 Session GET /api/auth/session */
  checkSession: async (): Promise<{ valid: boolean; user?: UserInfo }> => {
    try {
      const response = await request.get('/auth/session');
      // 后端返回格式: { valid: boolean, user: { userId, displayName, avatarUrl, email, createdAt, ... } }
      // request.ts 会自动将 snake_case 转换为 camelCase
      // 需要转换为前端 UserInfo 格式: { userId, username, email, avatar, plan, createdAt }
      if (response.valid && response.user) {
        const backendUser = response.user as any;
        const frontendUser: UserInfo = {
          userId: backendUser.userId || '',
          username: backendUser.displayName || backendUser.username || '',
          email: backendUser.email || '',
          avatar: backendUser.avatarUrl || backendUser.avatar,
          plan: backendUser.plan || 'free',
          createdAt: backendUser.createdAt || Date.now(),
        };
        return { valid: true, user: frontendUser };
      }
      return { valid: false };
    } catch (error) {
      // 如果验证失败（401等），返回 invalid
      return { valid: false };
    }
  },

  /** 退出登录 POST /api/auth/logout */
  logout: async (): Promise<void> => {
    return request.post('/auth/logout');
  },
};
