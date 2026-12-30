import { ChatMessage, LoyaltyConfig, LoyaltyUser, RewardItem } from '../types';

export interface RewardRedemptionResult {
  redeemed: boolean;
  reward?: RewardItem;
  pointsChanged: boolean;
  reply: string;
}

export class RewardEngine {
  public handleMessage(
    msg: ChatMessage,
    rewards: RewardItem[],
    loyaltyConfig: LoyaltyConfig,
    users: Record<string, LoyaltyUser>
  ): RewardRedemptionResult | null {
    if (msg.isBot) return null;

    const parts = msg.message.trim().split(/\s+/);
    const cmd = (parts[0] || '').toLowerCase();
    const cur = loyaltyConfig.currencyName || 'RixPuan';

    if (cmd === '!oduller' || cmd === '!ödüller' || cmd === '!rewards') {
      const active = rewards.filter((r) => r.enabled);
      if (active.length === 0) {
        return {
          redeemed: false,
          pointsChanged: false,
          reply: '🎬 Şu anda aktif puan ödülü bulunmuyor.',
        };
      }
      const list = active.map((r) => `!odul ${r.command} (${r.cost} ${cur})`).join(' | ');
      return {
        redeemed: false,
        pointsChanged: false,
        reply: `🎬 Aktif Ödüller: ${list}`,
      };
    }

    if (cmd !== '!odul' && cmd !== '!ödül' && cmd !== '!redeem') {
      return null;
    }

    const arg = (parts[1] || '').trim().toLowerCase();
    if (!arg) {
      const active = rewards.filter((r) => r.enabled);
      const list = active.map((r) => `${r.command} (${r.cost})`).join(', ');
      return {
        redeemed: false,
        pointsChanged: false,
        reply: `🎬 Kullanım: !odul <ödül_adı> — Mevcut ödüller: ${list || 'yok'}`,
      };
    }

    const reward = rewards.find(
      (r) => r.enabled && r.command.trim().toLowerCase() === arg
    );
    if (!reward) {
      return {
        redeemed: false,
        pointsChanged: false,
        reply: `❌ "${arg}" adında aktif bir ödül bulunamadı. Listeyi görmek için !oduller yazın.`,
      };
    }

    const key = msg.username.trim().toLowerCase();
    if (!users[key]) {
      users[key] = {
        username: key,
        displayName: msg.displayName || msg.username,
        platform: msg.platform,
        points: 0,
        messages: 0,
      };
    }

    const user = users[key];
    const cost = Math.max(0, Number(reward.cost || 0));
    if (user.points < cost) {
      return {
        redeemed: false,
        pointsChanged: false,
        reply: `❌ @${user.displayName}, "${reward.name}" için ${cost} ${cur} gerekiyor (Mevcut: ${user.points}).`,
      };
    }

    user.points -= cost;
    return {
      redeemed: true,
      reward,
      pointsChanged: true,
      reply: `🎬 @${user.displayName}, ${cost} ${cur} harcayarak "${reward.name}" ödülünü kullandı!`,
    };
  }
}
