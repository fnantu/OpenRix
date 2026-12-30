import { ChatMessage, TtsConfig, TtsPayload, UserRole } from '../types';

const ROLE_WEIGHT: Record<UserRole, number> = {
  everyone: 0,
  subscriber: 1,
  vip: 2,
  moderator: 3,
  broadcaster: 4,
};

export class TtsEngine {
  private lastUsedAt: number = 0;

  public matchAndBuild(msg: ChatMessage, config: TtsConfig): TtsPayload | null {
    if (!config.enabled || msg.isBot) return null;

    const trigger = (config.commandTrigger || '!tts').trim().toLowerCase();
    const raw = msg.message.trim();
    if (!raw.toLowerCase().startsWith(trigger)) return null;

    const afterTrigger = raw.slice(trigger.length);
    if (afterTrigger.length > 0 && !/^\s/.test(afterTrigger)) return null;

    const content = afterTrigger
      .trim()
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/\[emote:\d+:[^\]]+\]/g, '')
      .trim();
    if (!content) return null;

    const userWeight = Math.max(0, ...msg.roles.map((r) => ROLE_WEIGHT[r] ?? 0));
    const requiredWeight = ROLE_WEIGHT[config.minRole] ?? 0;
    if (userWeight < requiredWeight) return null;

    const now = Date.now();
    if (
      config.cooldownSeconds > 0 &&
      now - this.lastUsedAt < config.cooldownSeconds * 1000 &&
      !msg.roles.includes('broadcaster')
    ) {
      return null;
    }

    this.lastUsedAt = now;
    const maxLen = Math.max(20, Math.min(500, Number(config.maxLength || 200)));

    return {
      id: `tts-${now}-${Math.random().toString(36).slice(2, 6)}`,
      username: msg.displayName || msg.username,
      text: content.slice(0, maxLen),
      lang: config.lang || 'tr-TR',
      rate: Math.max(0.5, Math.min(2.0, Number(config.rate || 1.0))),
      volume: Math.max(0, Math.min(100, Number(config.volume ?? 85))),
      timestamp: now,
    };
  }
}
