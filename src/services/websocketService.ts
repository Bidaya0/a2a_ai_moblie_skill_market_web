/**
 * WebSocket 连接管理
 * 用于：执行详情实时推送、设备心跳状态推送
 */

// 生产环境自动从当前页面地址派生 WebSocket URL（http→ws, https→wss）
function resolveWsUrl(): string {
  const envUrl = import.meta.env.VITE_WS_URL;
  if (envUrl) return envUrl;
  // 自动派生：与 API 同源
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}
const WS_URL = resolveWsUrl();

type MessageHandler = (data: unknown) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private handlers: Map<string, MessageHandler[]> = new Map();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private url: string = '';

  /** 连接到指定频道（如执行详情、设备状态） */
  connect(channel: string): void {
    this.url = `${WS_URL}/${channel}`;
    this.doConnect();
  }

  private doConnect(): void {
    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log(`[WS] Connected: ${this.url}`);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const eventType = data.event as string;
          // 分发到对应事件处理器
          const eventHandlers = this.handlers.get(eventType);
          if (eventHandlers) {
            eventHandlers.forEach((handler) => handler(data.payload));
          }
          // 通配处理器（监听所有消息）
          const allHandlers = this.handlers.get('*');
          if (allHandlers) {
            allHandlers.forEach((handler) => handler(data));
          }
        } catch {
          console.warn('[WS] Failed to parse message:', event.data);
        }
      };

      this.ws.onclose = () => {
        console.log('[WS] Disconnected, will retry in 3s...');
        // 断线重连
        this.reconnectTimer = setTimeout(() => this.doConnect(), 3000);
      };

      this.ws.onerror = (err) => {
        console.error('[WS] Error:', err);
        this.ws?.close();
      };
    } catch (err) {
      console.error('[WS] Connect failed:', err);
    }
  }

  /** 注册事件监听器 */
  on(event: string, handler: MessageHandler): void {
    const list = this.handlers.get(event) || [];
    list.push(handler);
    this.handlers.set(event, list);
  }

  /** 移除事件监听器 */
  off(event: string, handler: MessageHandler): void {
    const list = this.handlers.get(event);
    if (list) {
      this.handlers.set(event, list.filter((h) => h !== handler));
    }
  }

  /** 发送消息 */
  send(data: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  /** 断开连接 */
  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.handlers.clear();
    this.ws?.close();
    this.ws = null;
  }
}

// 导出单例
export const websocketService = new WebSocketService();

/**
 * 使用示例（执行详情页）：
 *
 * // 连接到执行频道
 * websocketService.connect(`executions/${executionId}`);
 *
 * // 监听步骤更新事件
 * websocketService.on('custom.action.result', (payload) => {
 *   // payload 即 { success, status, message, result: { steps: [...] } }
 *   updateSteps(payload);
 * });
 *
 * // 页面卸载时断开
 * websocketService.disconnect();
 */

/**
 * 使用示例（设备状态轮询替代）：
 *
 * websocketService.connect('devices/status');
 *
 * websocketService.on('device.status.changed', (payload) => {
 *   // payload: { deviceId, status, lastHeartbeat }
 *   updateDeviceStatus(payload);
 * });
 */
