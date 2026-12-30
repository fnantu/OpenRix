import { EventEmitter } from 'events';
import { ChatMessage, PlatformStatus, PlatformType, StreamAlert, TokenUpdateEvent } from '../types';

export abstract class BaseAdapter extends EventEmitter {
  public abstract readonly platform: PlatformType;
  protected connected: boolean = false;
  protected canWrite: boolean = false;
  protected channelName: string = '';
  protected lastError?: string;

  public abstract connect(): Promise<void>;
  public abstract disconnect(): Promise<void>;
  public abstract sendMessage(message: string): Promise<boolean>;

  public async timeoutUser(
    _username: string,
    _durationSeconds: number,
    _reason?: string
  ): Promise<boolean> {
    return false;
  }

  public getStatus(): PlatformStatus {
    return {
      platform: this.platform,
      enabled: Boolean(this.channelName),
      connected: this.connected,
      canWrite: this.canWrite,
      channel: this.channelName,
      lastError: this.lastError,
    };
  }

  protected emitMessage(msg: ChatMessage): void {
    this.emit('message', msg);
  }

  protected emitAlert(alert: StreamAlert): void {
    this.emit('alert', alert);
  }

  protected emitStatus(): void {
    this.emit('status', this.getStatus());
  }

  protected emitTokenUpdate(update: TokenUpdateEvent): void {
    this.emit('token_updated', update);
  }
}
