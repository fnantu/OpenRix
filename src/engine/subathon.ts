import { EventEmitter } from 'events';
import { StreamAlert, SubathonConfig } from '../types';

export class SubathonEngine extends EventEmitter {
  private state: SubathonConfig;
  private ticker: NodeJS.Timeout | null = null;

  constructor(initial: SubathonConfig) {
    super();
    this.state = { ...initial };
    if (this.state.running) {
      this.ensureTicker();
    }
  }

  public getState(): SubathonConfig {
    return { ...this.state };
  }

  public updateConfig(next: Partial<SubathonConfig>): SubathonConfig {
    this.state = { ...this.state, ...next };
    if (this.state.running) this.ensureTicker();
    else this.stopTicker();
    this.emit('update', { state: this.getState() });
    return this.getState();
  }

  public start(): SubathonConfig {
    this.state.running = true;
    this.ensureTicker();
    this.emit('update', { state: this.getState() });
    return this.getState();
  }

  public pause(): SubathonConfig {
    this.state.running = false;
    this.stopTicker();
    this.emit('update', { state: this.getState() });
    return this.getState();
  }

  public reset(seconds?: number): SubathonConfig {
    this.state.running = false;
    this.stopTicker();
    this.state.remainingSeconds = Math.max(0, Number(seconds ?? 3600));
    this.emit('update', { state: this.getState() });
    return this.getState();
  }

  public addSeconds(deltaSeconds: number, reason?: string): SubathonConfig {
    const safeDelta = Number.isFinite(Number(deltaSeconds)) ? Number(deltaSeconds) : 0;
    const maxSec = Math.max(60, Math.min(31536000, Number(this.state.maxSeconds || 86400)));
    this.state.remainingSeconds = Math.max(
      0,
      Math.min(maxSec, Math.round((Number(this.state.remainingSeconds) || 0) + safeDelta))
    );
    this.emit('update', {
      state: this.getState(),
      addedSeconds: safeDelta,
      reason,
    });
    return this.getState();
  }

  public applyAlert(alert: StreamAlert): number {
    if (!this.state.enabled) return 0;

    let added = 0;
    if (alert.type === 'subscriber') {
      added = Math.max(0, Number(this.state.secondsPerSub || 0));
    } else if (alert.type === 'gift') {
      const count = Math.max(1, Number(alert.amount || 1));
      added = Math.max(0, Number(this.state.secondsPerGift || 0)) * count;
    } else if (alert.type === 'tip') {
      const amt = Math.max(0, Number(alert.amount || 0));
      const unit = Math.max(1, Number(this.state.tipUnitAmount || 50));
      const units = Math.floor(amt / unit);
      added = units * Math.max(0, Number(this.state.secondsPerTipUnit || 0));
    }

    if (added > 0) {
      this.addSeconds(added, `${alert.username}`);
    }
    return added;
  }

  private ensureTicker(): void {
    if (this.ticker) return;
    this.ticker = setInterval(() => {
      if (!this.state.running) return;
      if (this.state.remainingSeconds > 0) {
        this.state.remainingSeconds -= 1;
        this.emit('tick', { state: this.getState() });
      } else {
        this.state.running = false;
        this.stopTicker();
        this.emit('update', { state: this.getState() });
      }
    }, 1000);
  }

  private stopTicker(): void {
    if (this.ticker) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
  }
}
