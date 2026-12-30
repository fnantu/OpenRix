import { ChatMessage, PollOption, PollState } from '../types';

export class PollEngine {
  private active: boolean = false;
  private question: string = '';
  private options: PollOption[] = [];
  private voters = new Set<string>();
  private startedAt?: number;
  private endsAt?: number;
  private endTimer: NodeJS.Timeout | null = null;
  private onAutoEnd?: (state: PollState) => void;

  constructor(onAutoEnd?: (state: PollState) => void) {
    this.onAutoEnd = onAutoEnd;
  }

  public start(
    question: string,
    optionLabels: string[],
    durationSeconds: number = 0
  ): PollState {
    this.clearTimer();
    const cleaned = optionLabels.map((o) => o.trim()).filter(Boolean).slice(0, 6);
    this.question = question.trim() || 'Canlı Anket';
    this.options = cleaned.map((label, idx) => ({
      id: idx + 1,
      label,
      votes: 0,
    }));
    this.voters.clear();
    this.active = this.options.length >= 2;
    const safeDuration = Number.isFinite(Number(durationSeconds))
      ? Math.max(0, Math.min(86400, Math.floor(Number(durationSeconds))))
      : 0;
    this.startedAt = Date.now();
    this.endsAt = safeDuration > 0 ? this.startedAt + safeDuration * 1000 : undefined;

    if (this.active && safeDuration > 0) {
      this.endTimer = setTimeout(() => {
        this.active = false;
        this.onAutoEnd?.(this.getState());
      }, safeDuration * 1000);
    }

    return this.getState();
  }

  public stop(): PollState {
    this.clearTimer();
    this.active = false;
    return this.getState();
  }

  public reset(): PollState {
    this.clearTimer();
    this.active = false;
    this.question = '';
    this.options = [];
    this.voters.clear();
    this.startedAt = undefined;
    this.endsAt = undefined;
    return this.getState();
  }

  public handleMessage(msg: ChatMessage): boolean {
    if (!this.active || msg.isBot || this.options.length === 0) return false;

    const trimmed = msg.message.trim();
    const match = trimmed.match(/^!?([1-6])(?:\s|$)/);
    if (!match) return false;

    const choice = Number(match[1]);
    const option = this.options.find((o) => o.id === choice);
    if (!option) return false;

    const voterKey = `${msg.platform}:${msg.username.toLowerCase()}`;
    if (this.voters.has(voterKey)) return false;

    this.voters.add(voterKey);
    option.votes += 1;
    return true;
  }

  public getState(): PollState {
    const totalVotes = this.options.reduce((sum, o) => sum + o.votes, 0);
    return {
      active: this.active,
      question: this.question,
      options: this.options.map((o) => ({ ...o })),
      totalVotes,
      startedAt: this.startedAt,
      endsAt: this.endsAt,
    };
  }

  private clearTimer(): void {
    if (this.endTimer) {
      clearTimeout(this.endTimer);
      this.endTimer = null;
    }
  }
}
