import {
  ChatMessage,
  GiveawayParticipant,
  GiveawayState,
  GiveawayWinner,
} from '../types';

export class GiveawayEngine {
  private active: boolean = false;
  private title: string = 'Özel Yayın Çekilişi';
  private keyword: string = '!katil';
  private subscriberMultiplier: number = 2;
  private participants = new Map<string, GiveawayParticipant>();
  private winners: GiveawayWinner[] = [];
  private startedAt?: number;

  public start(options: {
    title?: string;
    keyword?: string;
    subscriberMultiplier?: number;
  }): GiveawayState {
    this.title = (options.title || 'Özel Yayın Çekilişi').trim();
    const rawKw = (options.keyword || '!katil').trim();
    this.keyword = rawKw.toLowerCase();
    this.subscriberMultiplier = Math.max(1, Math.min(10, Number(options.subscriberMultiplier || 2)));
    this.active = true;
    this.startedAt = Date.now();
    return this.getState();
  }

  public stop(): GiveawayState {
    this.active = false;
    return this.getState();
  }

  public reset(): GiveawayState {
    this.active = false;
    this.participants.clear();
    this.winners = [];
    this.startedAt = undefined;
    return this.getState();
  }

  public handleMessage(msg: ChatMessage): GiveawayParticipant | null {
    if (!this.active || msg.isBot) return null;

    const firstWord = msg.message.trim().split(/\s+/)[0]?.toLowerCase();
    if (!firstWord || firstWord !== this.keyword) return null;

    const key = `${msg.platform}:${msg.username.toLowerCase()}`;
    if (this.participants.has(key)) return null;

    const participant: GiveawayParticipant = {
      username: msg.username.toLowerCase(),
      displayName: msg.displayName || msg.username,
      platform: msg.platform,
      isSubscriber:
        msg.roles.includes('subscriber') ||
        msg.roles.includes('vip') ||
        msg.roles.includes('broadcaster'),
      joinedAt: Date.now(),
    };

    this.participants.set(key, participant);
    return participant;
  }

  public drawWinner(): GiveawayWinner | null {
    const eligible = Array.from(this.participants.values());
    if (eligible.length === 0) return null;

    const pool: GiveawayParticipant[] = [];
    for (const p of eligible) {
      const weight = p.isSubscriber ? this.subscriberMultiplier : 1;
      for (let i = 0; i < weight; i++) {
        pool.push(p);
      }
    }

    const picked = pool[Math.floor(Math.random() * pool.length)];
    const key = `${picked.platform}:${picked.username.toLowerCase()}`;
    this.participants.delete(key);

    const winner: GiveawayWinner = {
      username: picked.username,
      displayName: picked.displayName,
      platform: picked.platform,
      wonAt: Date.now(),
    };
    this.winners.unshift(winner);
    if (this.winners.length > 20) this.winners.pop();
    return winner;
  }

  public getState(): GiveawayState {
    return {
      active: this.active,
      title: this.title,
      keyword: this.keyword,
      subscriberMultiplier: this.subscriberMultiplier,
      participants: Array.from(this.participants.values()),
      winners: this.winners,
      startedAt: this.startedAt,
    };
  }
}
