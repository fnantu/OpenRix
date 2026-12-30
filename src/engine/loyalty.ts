import { ChatMessage, LoyaltyConfig, LoyaltyUser } from '../types';

export interface LoyaltyResult {
  changed: boolean;
  reply?: string;
}

const FORBIDDEN_USER_KEYS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'tostring',
  'valueof',
  'hasownproperty',
]);

function isSafeUserKey(key: string): boolean {
  return Boolean(key) && key.length <= 64 && !FORBIDDEN_USER_KEYS.has(key);
}

function hasOwnUser(users: Record<string, LoyaltyUser>, key: string): boolean {
  return isSafeUserKey(key) && Object.prototype.hasOwnProperty.call(users, key);
}

export class LoyaltyEngine {
  public processMessage(
    msg: ChatMessage,
    config: LoyaltyConfig,
    users: Record<string, LoyaltyUser>
  ): LoyaltyResult {
    if (!config.enabled || msg.isBot) {
      return { changed: false };
    }

    const key = msg.username.trim().toLowerCase();
    if (!isSafeUserKey(key)) return { changed: false };

    const now = Date.now();
    let changed = false;

    if (!hasOwnUser(users, key)) {
      users[key] = {
        username: key,
        displayName: msg.displayName || msg.username,
        platform: msg.platform,
        points: 0,
        messages: 0,
        lastEarnedAt: 0,
      };
      changed = true;
    }

    const user = users[key];
    user.displayName = msg.displayName || user.displayName;
    user.platform = msg.platform;
    user.messages = (user.messages || 0) + 1;

    // Award chat points if cooldown elapsed
    const cooldownMs = Math.max(0, Number(config.cooldownSeconds || 30)) * 1000;
    if (!user.lastEarnedAt || now - user.lastEarnedAt >= cooldownMs) {
      const isSub =
        msg.roles.includes('subscriber') ||
        msg.roles.includes('vip') ||
        msg.roles.includes('broadcaster');
      const mult = isSub ? Math.max(1, Number(config.subscriberMultiplier || 2)) : 1;
      const earned = Math.max(1, Math.round(Number(config.pointsPerMessage || 10) * mult));
      user.points += earned;
      user.lastEarnedAt = now;
      changed = true;
    }

    // Check loyalty commands
    const parts = msg.message.trim().split(/\s+/);
    const cmd = (parts[0] || '').toLowerCase();
    const cur = config.currencyName || 'RixPuan';

    if (cmd === '!puan' || cmd === '!points') {
      const targetArg = parts[1]?.replace(/^@/, '').toLowerCase();
      if (targetArg && hasOwnUser(users, targetArg)) {
        const t = users[targetArg];
        return {
          changed,
          reply: `🪙 @${t.displayName} şu anda ${t.points} ${cur} puanına sahip.`,
        };
      }
      return {
        changed,
        reply: `🪙 @${user.displayName}, toplam ${user.points} ${cur} puanın var!`,
      };
    }

    if (cmd === '!sıralama' || cmd === '!siralama' || cmd === '!top') {
      const top5 = Object.values(users)
        .sort((a, b) => b.points - a.points)
        .slice(0, 5);
      if (top5.length === 0) {
        return { changed, reply: `🏆 Henüz ${cur} sıralamasında kimse yok.` };
      }
      const list = top5
        .map((u, idx) => `${idx + 1}. ${u.displayName} (${u.points})`)
        .join(' | ');
      return {
        changed,
        reply: `🏆 En Çok ${cur} Kazananlar: ${list}`,
      };
    }

    if (cmd === '!kumar' || cmd === '!gamble') {
      if (!config.gambleEnabled) {
        return { changed, reply: `@${user.displayName}, mini oyunlar şu anda kapalı.` };
      }
      const rawBet = (parts[1] || '').toLowerCase();
      const parsedBet = Number(rawBet);
      let bet =
        rawBet === 'hepsi' || rawBet === 'all'
          ? user.points
          : Number.isFinite(parsedBet)
            ? Math.floor(parsedBet)
            : 0;

      if (!Number.isFinite(bet) || bet <= 0) {
        return {
          changed,
          reply: `🎰 Kullanım: !kumar <miktar> veya !kumar hepsi (Mevcut: ${user.points} ${cur})`,
        };
      }
      const maxBet = Math.max(10, Number(config.maxGambleBet || 5000));
      if (bet > maxBet) bet = maxBet;
      if (bet > user.points) {
        return {
          changed,
          reply: `❌ @${user.displayName}, yeterli ${cur} yok! Mevcut bakiyen: ${user.points}`,
        };
      }

      const roll = Math.floor(Math.random() * 100) + 1; // 1..100
      if (roll >= 95) {
        const win = bet * 2;
        user.points += win;
        return {
          changed: true,
          reply: `💎 JACKPOT! @${user.displayName} (${roll}/100) +${win} ${cur} kazandı! Yeni bakiye: ${user.points}`,
        };
      } else if (roll >= 55) {
        user.points += bet;
        return {
          changed: true,
          reply: `🎉 @${user.displayName} kazandı (${roll}/100)! +${bet} ${cur} — Yeni bakiye: ${user.points}`,
        };
      } else {
        user.points = Math.max(0, user.points - bet);
        return {
          changed: true,
          reply: `💸 @${user.displayName} kaybetti (${roll}/100). -${bet} ${cur} — Kalan: ${user.points}`,
        };
      }
    }

    if (cmd === '!hediye' || cmd === '!give') {
      const targetName = (parts[1] || '').replace(/^@/, '').toLowerCase();
      const parsedAmt = Number(parts[2]);
      const amt = Number.isFinite(parsedAmt) ? Math.floor(parsedAmt) : 0;
      if (!isSafeUserKey(targetName) || !Number.isFinite(amt) || amt <= 0) {
        return {
          changed,
          reply: `🎁 Kullanım: !hediye @kullanici <miktar>`,
        };
      }
      if (targetName === key) {
        return { changed, reply: `@${user.displayName}, kendine puan gönderemezsin.` };
      }
      if (amt > user.points) {
        return {
          changed,
          reply: `❌ @${user.displayName}, yeterli ${cur} yok! (Bakiye: ${user.points})`,
        };
      }
      if (!hasOwnUser(users, targetName)) {
        users[targetName] = {
          username: targetName,
          displayName: targetName,
          platform: msg.platform,
          points: 0,
          messages: 0,
        };
      }
      user.points -= amt;
      users[targetName].points += amt;
      return {
        changed: true,
        reply: `🎁 @${user.displayName}, @${users[targetName].displayName} kullanıcısına ${amt} ${cur} gönderdi!`,
      };
    }

    return { changed };
  }
}
