import { BotCommand, ChatMessage, UserRole } from '../types';

const ROLE_WEIGHT: Record<UserRole, number> = {
  everyone: 0,
  subscriber: 1,
  vip: 2,
  moderator: 3,
  broadcaster: 4,
};

export class CommandEngine {
  public matchAndExecute(
    msg: ChatMessage,
    commands: BotCommand[]
  ): { command: BotCommand; reply: string } | null {
    if (msg.isBot) return null;

    const text = msg.message.trim();
    if (!text) return null;

    const parts = text.split(/\s+/);
    const triggerWord = parts[0].toLowerCase();
    const args = parts.slice(1);

    const matched = commands.find(
      (cmd) =>
        cmd.enabled &&
        cmd.trigger.trim().toLowerCase() === triggerWord &&
        cmd.platforms.includes(msg.platform)
    );

    if (!matched) return null;

    // Role permission check
    const userMaxWeight = Math.max(
      0,
      ...msg.roles.map((r) => ROLE_WEIGHT[r] ?? 0)
    );
    const requiredWeight = ROLE_WEIGHT[matched.minRole] ?? 0;

    if (userMaxWeight < requiredWeight) {
      return null;
    }

    // Cooldown check
    const now = Date.now();
    if (
      matched.lastUsedAt &&
      now - matched.lastUsedAt < matched.cooldownSeconds * 1000
    ) {
      return null;
    }

    matched.usageCount = (matched.usageCount || 0) + 1;
    matched.lastUsedAt = now;

    const targetUser = args[0] ? args[0].replace(/^@/, '') : msg.displayName;

    const reply = matched.response
      .replace(/\{user\}/gi, () => msg.displayName)
      .replace(/\{target\}/gi, () => targetUser)
      .replace(/\{channel\}/gi, () => msg.channel || 'kanal')
      .replace(/\{platform\}/gi, () => msg.platform.toUpperCase())
      .replace(/\{count\}/gi, () => String(matched.usageCount));

    return { command: matched, reply };
  }
}
