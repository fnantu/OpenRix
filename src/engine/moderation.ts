import { ChatMessage, ModerationConfig } from '../types';

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  warningReply?: string;
  shouldTimeout?: boolean;
  timeoutSeconds?: number;
}

const URL_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.(com|net|org|gg|tv|io|xyz|me|tr)(\/[^\s]*)?)/gi;
const KICK_EMOTE_REGEX = /\[emote:\d+:[^\]]+\]/g;
const COLON_EMOTE_REGEX = /:[a-zA-Z0-9_+-]{2,}:/g;
const UNICODE_EMOJI_REGEX = /\p{Extended_Pictographic}/gu;

export class ModerationEngine {
  public evaluate(msg: ChatMessage, config: ModerationConfig): ModerationResult {
    if (!config.enabled || msg.isBot) {
      return { allowed: true };
    }

    // Broadcaster and Moderators bypass AutoMod
    if (msg.roles.includes('broadcaster') || msg.roles.includes('moderator')) {
      return { allowed: true };
    }

    const text = msg.message.trim();
    const lower = text.toLowerCase();

    // 1. Banned Words Check
    for (const word of config.bannedWords) {
      const w = word.trim().toLowerCase();
      if (!w) continue;
      if (lower.includes(w)) {
        return this.block(msg, config, 'banned_word');
      }
    }

    // 2. Link Check (Strict hostname whitelist — prevents ?kick.com and kick.com.evil.xyz bypasses)
    if (config.blockLinks) {
      const matches = text.match(URL_REGEX);
      if (matches && matches.length > 0) {
        const whitelist = config.whitelistedDomains
          .map((d) => d.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0])
          .filter(Boolean);

        const hasUnauthorizedLink = matches.some((link) => {
          const normalized = /^https?:\/\//i.test(link) ? link : `https://${link}`;
          let hostname = '';
          try {
            hostname = new URL(normalized).hostname.toLowerCase();
          } catch {
            return true; // Unparseable URL is treated as unauthorized
          }
          if (!hostname) return true;
          return !whitelist.some(
            (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
          );
        });

        if (hasUnauthorizedLink) {
          return this.block(msg, config, 'link');
        }
      }
    }

    // 3. Excessive CAPS Check
    if (config.maxCapsPercent > 0 && text.length >= (config.maxCapsMinLength || 15)) {
      const letters = text.replace(/[^a-zA-ZÇĞİÖŞÜçğıöşü]/g, '');
      if (letters.length >= (config.maxCapsMinLength || 15)) {
        const upperCount = letters.replace(/[^A-ZÇĞİÖŞÜ]/g, '').length;
        const ratio = (upperCount / letters.length) * 100;
        if (ratio > config.maxCapsPercent) {
          return this.block(msg, config, 'caps');
        }
      }
    }

    // 4. Excessive Emotes / Emojis Check
    if (config.maxEmotes > 0) {
      const kickEmotes = text.match(KICK_EMOTE_REGEX)?.length || 0;
      const textWithoutKickEmotes = text.replace(KICK_EMOTE_REGEX, ' ');
      const colonEmotes = textWithoutKickEmotes.match(COLON_EMOTE_REGEX)?.length || 0;
      const unicodeEmojis = textWithoutKickEmotes.match(UNICODE_EMOJI_REGEX)?.length || 0;
      const totalEmotes = kickEmotes + colonEmotes + unicodeEmojis;
      if (totalEmotes > config.maxEmotes) {
        return this.block(msg, config, 'emotes');
      }
    }

    return { allowed: true };
  }

  private block(msg: ChatMessage, config: ModerationConfig, reason: string): ModerationResult {
    const shouldWarn = config.action === 'warn_and_hide' || config.action === 'timeout_and_hide';
    const warningReply =
      shouldWarn && config.warningMessage
        ? config.warningMessage
            .replace(/\{user\}/g, msg.displayName)
            .replace(/\{reason\}/g, reason)
        : undefined;

    return {
      allowed: false,
      reason,
      warningReply,
      shouldTimeout: config.action === 'timeout_and_hide',
      timeoutSeconds: Math.max(5, Number(config.timeoutSeconds || 60)),
    };
  }
}
