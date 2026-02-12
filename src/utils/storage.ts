/**
 * localStorage 封装 —— 统一管理本地持久化
 */

export const storage = {
  get<T = string>(key: string): T | null {
    try {
      const value = localStorage.getItem(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch {
      // 解析失败时返回原始字符串
      return localStorage.getItem(key) as T;
    }
  },

  set(key: string, value: unknown): void {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  },

  remove(key: string): void {
    localStorage.removeItem(key);
  },

  clear(): void {
    localStorage.clear();
  },
};
