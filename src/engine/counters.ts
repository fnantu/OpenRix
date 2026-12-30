import { ChatMessage, StreamCounter } from '../types';

export interface CounterMatchResult {
  counter: StreamCounter;
  changed: boolean;
  reply: string;
}

export class CounterEngine {
  public handleMessage(
    msg: ChatMessage,
    counters: StreamCounter[]
  ): CounterMatchResult | null {
    if (msg.isBot || !counters.length) return null;

    const parts = msg.message.trim().split(/\s+/);
    const trigger = parts[0]?.toLowerCase();
    if (!trigger) return null;

    const counter = counters.find((c) => c.command.trim().toLowerCase() === trigger);
    if (!counter) return null;

    const arg = (parts[1] || '').trim().toLowerCase();
    const isPrivileged =
      msg.roles.includes('broadcaster') || msg.roles.includes('moderator');

    if (!arg) {
      return {
        counter,
        changed: false,
        reply: `🔢 ${counter.name}: ${counter.value}`,
      };
    }

    if (!isPrivileged) {
      return {
        counter,
        changed: false,
        reply: `🔢 ${counter.name}: ${counter.value}`,
      };
    }

    if (arg === '+' || arg === '++') {
      counter.value += 1;
      return {
        counter,
        changed: true,
        reply: `🔢 ${counter.name} güncellendi: ${counter.value} (+1)`,
      };
    }

    if (arg === '-' || arg === '--') {
      counter.value = Math.max(0, counter.value - 1);
      return {
        counter,
        changed: true,
        reply: `🔢 ${counter.name} güncellendi: ${counter.value} (-1)`,
      };
    }

    if (arg === 'sıfırla' || arg === 'sifirla' || arg === 'reset') {
      counter.value = 0;
      return {
        counter,
        changed: true,
        reply: `🔢 ${counter.name} sıfırlandı: 0`,
      };
    }

    const deltaMatch = arg.match(/^([+-])(\d{1,9})$/);
    if (deltaMatch) {
      const sign = deltaMatch[1] === '-' ? -1 : 1;
      const amt = Number(deltaMatch[2]);
      counter.value = Math.max(0, Math.min(1_000_000_000, counter.value + sign * amt));
      return {
        counter,
        changed: true,
        reply: `🔢 ${counter.name} güncellendi: ${counter.value}`,
      };
    }

    const setMatch = arg.match(/^=(\d{1,9})$/);
    if (setMatch) {
      counter.value = Math.max(0, Math.min(1_000_000_000, Number(setMatch[1])));
      return {
        counter,
        changed: true,
        reply: `🔢 ${counter.name} ayarlandı: ${counter.value}`,
      };
    }

    return {
      counter,
      changed: false,
      reply: `🔢 ${counter.name}: ${counter.value}`,
    };
  }
}
