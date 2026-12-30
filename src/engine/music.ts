import { ChatMessage, MusicConfig, MusicTrack, PlatformType, UserRole } from '../types';

const ROLE_WEIGHT: Record<UserRole, number> = {
  everyone: 0,
  subscriber: 1,
  vip: 2,
  moderator: 3,
  broadcaster: 4,
};

export interface MusicQueueState {
  current: MusicTrack | null;
  queue: MusicTrack[];
}

export class MusicQueueEngine {
  private current: MusicTrack | null = null;
  private queue: MusicTrack[] = [];

  public extractYouTubeVideoId(input: string): string | null {
    const trimmed = input.trim();
    if (!trimmed) return null;

    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }

    try {
      const url = new URL(trimmed);
      if (url.hostname.includes('youtu.be')) {
        const id = url.pathname.replace(/^\//, '').split('/')[0];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      if (url.hostname.includes('youtube.com')) {
        const v = url.searchParams.get('v');
        if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
        const shortsMatch = url.pathname.match(/\/(?:shorts|embed|live)\/([a-zA-Z0-9_-]{11})/);
        if (shortsMatch) return shortsMatch[1];
      }
    } catch {
      // Not a URL
    }
    return null;
  }

  public async fetchTitle(videoId: string): Promise<string> {
    try {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${videoId}`
        )}&format=json`,
        { signal: AbortSignal.timeout(3000) }
      );
      if (res.ok) {
        const json: any = await res.json();
        if (json?.title) return String(json.title);
      }
    } catch {
      // Fallback
    }
    return `YouTube (${videoId})`;
  }

  public async addTrack(
    input: string,
    requestedBy: string,
    platform: PlatformType,
    config: MusicConfig
  ): Promise<{ ok: boolean; track?: MusicTrack; error?: string }> {
    const videoId = this.extractYouTubeVideoId(input);
    if (!videoId) {
      return { ok: false, error: 'Geçerli bir YouTube video linki veya 11 haneli Video ID girin.' };
    }

    const maxSize = Math.max(1, Number(config.maxQueueSize || 20));
    if (this.queue.length >= maxSize) {
      return { ok: false, error: `Şarkı sırası dolu (Maks. ${maxSize}).` };
    }

    if (!config.allowDuplicates) {
      const exists =
        this.current?.videoId === videoId ||
        this.queue.some((t) => t.videoId === videoId);
      if (exists) {
        return { ok: false, error: 'Bu şarkı zaten sırada bulunuyor.' };
      }
    }

    const title = await this.fetchTitle(videoId);
    const track: MusicTrack = {
      id: `trk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      videoId,
      title,
      requestedBy,
      platform,
      addedAt: Date.now(),
    };

    if (!this.current) {
      this.current = track;
    } else {
      this.queue.push(track);
    }

    return { ok: true, track };
  }

  public skip(): MusicQueueState {
    this.current = this.queue.shift() || null;
    return this.getState();
  }

  public remove(id: string): MusicQueueState {
    if (this.current?.id === id) {
      return this.skip();
    }
    this.queue = this.queue.filter((t) => t.id !== id);
    return this.getState();
  }

  public clear(): MusicQueueState {
    this.current = null;
    this.queue = [];
    return this.getState();
  }

  public async handleMessage(
    msg: ChatMessage,
    config: MusicConfig
  ): Promise<{ changed: boolean; reply?: string } | null> {
    if (!config.enabled || msg.isBot) return null;

    const parts = msg.message.trim().split(/\s+/);
    const cmd = (parts[0] || '').toLowerCase();
    const trigger = (config.commandTrigger || '!sr').trim().toLowerCase();

    if (cmd === '!sarki' || cmd === '!şarkı' || cmd === '!song') {
      if (!this.current) {
        return { changed: false, reply: '🎵 Şu anda çalan bir şarkı yok. !sr <YouTube linki> ile istek yapabilirsin!' };
      }
      return {
        changed: false,
        reply: `🎵 Şu an çalıyor: ${this.current.title} (İsteyen: @${this.current.requestedBy}) — Sırada ${this.queue.length} şarkı var.`,
      };
    }

    if (cmd === '!skip' || cmd === '!gec' || cmd === '!geç') {
      const isMod = msg.roles.includes('broadcaster') || msg.roles.includes('moderator');
      if (!isMod) return null;
      this.skip();
      return {
        changed: true,
        reply: this.current
          ? `⏭️ Şarkı geçildi! Sıradaki: ${this.current.title}`
          : '⏭️ Şarkı geçildi, sıra şu an boş.',
      };
    }

    if (cmd !== trigger) return null;

    const userWeight = Math.max(0, ...msg.roles.map((r) => ROLE_WEIGHT[r] ?? 0));
    const reqWeight = ROLE_WEIGHT[config.minRole] ?? 0;
    if (userWeight < reqWeight) {
      return { changed: false, reply: `@${msg.displayName}, şarkı isteği için yetkin yetersiz.` };
    }

    const link = parts[1] || '';
    if (!link) {
      return { changed: false, reply: `🎵 Kullanım: ${trigger} <YouTube linki>` };
    }

    const res = await this.addTrack(link, msg.displayName || msg.username, msg.platform, config);
    if (!res.ok || !res.track) {
      return { changed: false, reply: `❌ @${msg.displayName}: ${res.error}` };
    }

    const pos = this.current?.id === res.track.id ? 'Şimdi çalıyor!' : `Sıra #${this.queue.length}`;
    return {
      changed: true,
      reply: `🎵 @${msg.displayName} sıraya ekledi: ${res.track.title} (${pos})`,
    };
  }

  public getState(): MusicQueueState {
    return {
      current: this.current ? { ...this.current } : null,
      queue: this.queue.map((t) => ({ ...t })),
    };
  }
}
