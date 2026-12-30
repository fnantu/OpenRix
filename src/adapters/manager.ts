import { EventEmitter } from 'events';
import { BaseAdapter } from './base';
import { KickAdapter } from './kick';
import { TwitchAdapter } from './twitch';
import { YouTubeAdapter } from './youtube';
import {
  ChatMessage,
  PlatformSettings,
  PlatformStatus,
  PlatformType,
  StreamAlert,
  TokenUpdateEvent,
} from '../types';

export class AdapterManager extends EventEmitter {
  private adapters = new Map<PlatformType, BaseAdapter>();

  public async initialize(settings: PlatformSettings): Promise<void> {
    await this.stopAll();

    const kick = new KickAdapter(settings.kick);
    const twitch = new TwitchAdapter(settings.twitch);
    const youtube = new YouTubeAdapter(settings.youtube);

    this.registerAdapter(kick);
    this.registerAdapter(twitch);
    this.registerAdapter(youtube);

    await Promise.allSettled([
      kick.connect(),
      twitch.connect(),
      youtube.connect(),
    ]);
  }

  private registerAdapter(adapter: BaseAdapter): void {
    this.adapters.set(adapter.platform, adapter);

    adapter.on('message', (msg: ChatMessage) => {
      this.emit('message', msg);
    });

    adapter.on('alert', (alert: StreamAlert) => {
      this.emit('alert', alert);
    });

    adapter.on('status', (status: PlatformStatus) => {
      this.emit('status', status);
    });

    adapter.on('token_updated', (update: TokenUpdateEvent) => {
      this.emit('token_updated', update);
    });
  }

  public handleKickWebhookChat(payload: any): boolean {
    const kick = this.adapters.get('kick');
    if (kick instanceof KickAdapter) {
      kick.handleWebhookChatEvent(payload);
      return true;
    }
    return false;
  }

  public async sendMessageToPlatform(
    platform: PlatformType,
    message: string
  ): Promise<boolean> {
    const adapter = this.adapters.get(platform);
    if (!adapter) return false;
    return adapter.sendMessage(message);
  }

  public async timeoutUserOnPlatform(
    platform: PlatformType,
    username: string,
    durationSeconds: number,
    reason?: string
  ): Promise<boolean> {
    const adapter = this.adapters.get(platform);
    if (!adapter) return false;
    return adapter.timeoutUser(username, durationSeconds, reason);
  }

  public async broadcastMessage(
    platforms: PlatformType[],
    message: string
  ): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    for (const p of platforms) {
      const adapter = this.adapters.get(p);
      if (adapter) {
        results[p] = await adapter.sendMessage(message);
      }
    }
    return results;
  }

  public getStatuses(): PlatformStatus[] {
    const list: PlatformStatus[] = [];
    for (const adapter of this.adapters.values()) {
      list.push(adapter.getStatus());
    }
    return list;
  }

  public async stopAll(): Promise<void> {
    for (const adapter of this.adapters.values()) {
      adapter.removeAllListeners();
      await adapter.disconnect();
    }
    this.adapters.clear();
  }
}
