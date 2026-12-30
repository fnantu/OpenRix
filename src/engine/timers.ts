import { EventEmitter } from 'events';
import { BotTimer, PlatformType } from '../types';

export interface TimerTriggerEvent {
  timer: BotTimer;
  platforms: PlatformType[];
  message: string;
}

export class TimerScheduler extends EventEmitter {
  private intervalHandle: NodeJS.Timeout | null = null;
  private chatLinesPerTimer = new Map<string, number>();
  private getTimersFn: () => BotTimer[];

  constructor(getTimersFn: () => BotTimer[]) {
    super();
    this.getTimersFn = getTimersFn;
  }

  public start(): void {
    this.stop();
    const now = Date.now();
    for (const t of this.getTimersFn()) {
      if (!t.lastTriggeredAt) {
        t.lastTriggeredAt = now;
      }
      if (!this.chatLinesPerTimer.has(t.id)) {
        this.chatLinesPerTimer.set(t.id, 0);
      }
    }

    // Check every 10 seconds
    this.intervalHandle = setInterval(() => {
      this.tick();
    }, 10000);
  }

  public recordChatLine(platform: PlatformType): void {
    for (const timer of this.getTimersFn()) {
      if (timer.enabled && timer.platforms.includes(platform)) {
        const current = this.chatLinesPerTimer.get(timer.id) || 0;
        this.chatLinesPerTimer.set(timer.id, current + 1);
      }
    }
  }

  private tick(): void {
    const now = Date.now();
    const timers = this.getTimersFn();

    for (const timer of timers) {
      if (!timer.enabled || timer.intervalMinutes <= 0) continue;

      const lastRun = timer.lastTriggeredAt || 0;
      const elapsedMs = now - lastRun;
      const requiredMs = timer.intervalMinutes * 60 * 1000;

      if (elapsedMs >= requiredMs) {
        const linesSinceLast = this.chatLinesPerTimer.get(timer.id) || 0;
        if (linesSinceLast >= (timer.minChatLines || 0)) {
          this.trigger(timer);
        }
      }
    }
  }

  public trigger(timer: BotTimer): void {
    timer.lastTriggeredAt = Date.now();
    this.chatLinesPerTimer.set(timer.id, 0);

    const payload: TimerTriggerEvent = {
      timer,
      platforms: timer.platforms,
      message: timer.message,
    };

    this.emit('timer', payload);
  }

  public stop(): void {
    if (this.intervalHandle) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
  }
}
