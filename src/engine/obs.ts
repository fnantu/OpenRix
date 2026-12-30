import crypto from 'crypto';
import { EventEmitter } from 'events';
import WebSocket from 'ws';
import { ObsWsConfig } from '../types';

export interface ObsStatus {
  enabled: boolean;
  connected: boolean;
  scenes: string[];
  currentScene: string;
  lastError?: string;
}

/**
 * Lightweight zero-dependency OBS Studio WebSocket v5 client (OBS 28+).
 */
export class ObsWebSocketClient extends EventEmitter {
  private config: ObsWsConfig = {
    enabled: false,
    host: '127.0.0.1',
    port: 4455,
    password: '',
    sceneCommandTrigger: '!sahne',
  };
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private connected: boolean = false;
  private scenes: string[] = [];
  private currentScene: string = '';
  private lastError?: string;
  private pending = new Map<string, (data: any) => void>();

  public configure(config: ObsWsConfig): void {
    this.config = { ...config };
    this.disconnect();
    if (this.config.enabled) {
      this.connect();
    } else {
      this.emitStatus();
    }
  }

  public connect(): void {
    this.clearReconnect();
    if (!this.config.enabled) return;

    const rawHost = String(this.config.host || '127.0.0.1').trim();
    if (!/^[a-zA-Z0-9.-]{1,253}$/.test(rawHost) || rawHost.includes('..')) {
      this.lastError = 'Geçersiz OBS WebSocket host adresi.';
      this.emitStatus();
      return;
    }
    const rawPort = Math.floor(Number(this.config.port || 4455));
    const safePort = Number.isFinite(rawPort) && rawPort >= 1 && rawPort <= 65535 ? rawPort : 4455;

    const url = `ws://${rawHost}:${safePort}`;
    try {
      this.ws = new WebSocket(url);
    } catch (err: any) {
      this.lastError = err?.message || 'OBS WebSocket başlatılamadı';
      this.emitStatus();
      return;
    }

    this.ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        this.handleObsMessage(msg);
      } catch {
        // Ignore malformed frame
      }
    });

    this.ws.on('close', () => {
      this.connected = false;
      this.pending.clear();
      this.emitStatus();
      if (this.config.enabled) {
        this.reconnectTimer = setTimeout(() => this.connect(), 6000);
      }
    });

    this.ws.on('error', (err: any) => {
      this.lastError = err?.message || 'OBS Studio bağlantısı kurulamadı (OBS açık mı?)';
      this.emitStatus();
    });
  }

  private handleObsMessage(msg: any): void {
    const op = msg?.op;
    const d = msg?.d || {};

    // Op 0: Hello
    if (op === 0) {
      const identifyData: any = { rpcVersion: 1 };
      if (d.authentication?.challenge && d.authentication?.salt) {
        const secretHash = crypto
          .createHash('sha256')
          .update((this.config.password || '') + d.authentication.salt)
          .digest('base64');
        const authResponse = crypto
          .createHash('sha256')
          .update(secretHash + d.authentication.challenge)
          .digest('base64');
        identifyData.authentication = authResponse;
      }
      this.sendRaw({ op: 1, d: identifyData });
      return;
    }

    // Op 2: Identified
    if (op === 2) {
      this.connected = true;
      this.lastError = undefined;
      this.refreshScenes().catch(() => {});
      this.emitStatus();
      return;
    }

    // Op 5: Event
    if (op === 5) {
      if (d.eventType === 'CurrentProgramSceneChanged' && d.eventData?.sceneName) {
        this.currentScene = String(d.eventData.sceneName);
        this.emitStatus();
      } else if (d.eventType === 'SceneListChanged') {
        this.refreshScenes().catch(() => {});
      }
      return;
    }

    // Op 7: RequestResponse
    if (op === 7 && d.requestId) {
      const resolver = this.pending.get(d.requestId);
      if (resolver) {
        this.pending.delete(d.requestId);
        resolver(d);
      }
    }
  }

  private sendRaw(obj: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(obj));
    }
  }

  public request(requestType: string, requestData?: Record<string, any>): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error('OBS Studio WebSocket bağlı değil'));
        return;
      }
      const requestId = `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        reject(new Error('OBS yanıt zaman aşımı'));
      }, 4000);

      this.pending.set(requestId, (resp) => {
        clearTimeout(timer);
        if (resp?.requestStatus?.result) {
          resolve(resp.responseData || {});
        } else {
          reject(new Error(resp?.requestStatus?.comment || 'OBS komutu başarısız'));
        }
      });

      this.sendRaw({
        op: 6,
        d: {
          requestType,
          requestId,
          ...(requestData ? { requestData } : {}),
        },
      });
    });
  }

  public async refreshScenes(): Promise<void> {
    try {
      const data = await this.request('GetSceneList');
      this.currentScene = String(data.currentProgramSceneName || '');
      this.scenes = Array.isArray(data.scenes)
        ? data.scenes.map((s: any) => String(s.sceneName)).reverse()
        : [];
      this.emitStatus();
    } catch {
      // Ignore
    }
  }

  public async setScene(sceneName: string): Promise<boolean> {
    try {
      const matched =
        this.scenes.find((s) => s.toLowerCase() === sceneName.trim().toLowerCase()) ||
        sceneName.trim();
      await this.request('SetCurrentProgramScene', { sceneName: matched });
      this.currentScene = matched;
      this.emitStatus();
      return true;
    } catch (err: any) {
      this.lastError = err?.message || 'Sahne değiştirilemedi';
      this.emitStatus();
      return false;
    }
  }

  public async setSourceVisible(
    sceneName: string,
    sourceName: string,
    visible: boolean
  ): Promise<boolean> {
    try {
      const scene = sceneName || this.currentScene;
      const itemResp = await this.request('GetSceneItemId', {
        sceneName: scene,
        sourceName,
      });
      if (typeof itemResp?.sceneItemId !== 'number') return false;
      await this.request('SetSceneItemEnabled', {
        sceneName: scene,
        sceneItemId: itemResp.sceneItemId,
        sceneItemEnabled: visible,
      });
      return true;
    } catch (err: any) {
      this.lastError = err?.message || 'Kaynak görünürlüğü değiştirilemedi';
      this.emitStatus();
      return false;
    }
  }

  public getStatus(): ObsStatus {
    return {
      enabled: Boolean(this.config.enabled),
      connected: this.connected,
      scenes: this.scenes,
      currentScene: this.currentScene,
      lastError: this.lastError,
    };
  }

  public disconnect(): void {
    this.clearReconnect();
    if (this.ws) {
      this.ws.removeAllListeners();
      try {
        this.ws.close();
      } catch {
        // Ignore
      }
      this.ws = null;
    }
    this.connected = false;
    this.pending.clear();
  }

  private clearReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private emitStatus(): void {
    this.emit('status', this.getStatus());
  }
}
