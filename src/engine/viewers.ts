import { EventEmitter } from 'events';
import { PlatformSettings, ViewerCountState } from '../types';

export class ViewerCountPoller extends EventEmitter {
  private counts: ViewerCountState = {
    kick: 0,
    twitch: 0,
    youtube: 0,
    total: 0,
    updatedAt: Date.now(),
  };
  private timer: NodeJS.Timeout | null = null;
  private getPlatforms: () => PlatformSettings;

  constructor(getPlatforms: () => PlatformSettings) {
    super();
    this.getPlatforms = getPlatforms;
  }

  public start(): void {
    this.stop();
    this.timer = setInterval(() => {
      this.pollAll().catch(() => {});
    }, 45000);
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public getState(): ViewerCountState {
    return { ...this.counts };
  }

  public setManual(kick: number, twitch: number, youtube: number): ViewerCountState {
    const k = Math.max(0, Math.round(Number(kick || 0)));
    const t = Math.max(0, Math.round(Number(twitch || 0)));
    const y = Math.max(0, Math.round(Number(youtube || 0)));
    this.counts = {
      kick: k,
      twitch: t,
      youtube: y,
      total: k + t + y,
      updatedAt: Date.now(),
    };
    this.emit('update', this.getState());
    return this.getState();
  }

  public async pollAll(): Promise<ViewerCountState> {
    const p = this.getPlatforms();
    let kick = this.counts.kick;
    let twitch = this.counts.twitch;
    let youtube = this.counts.youtube;

    // 1. Kick Public API v1
    if (p.kick.enabled && p.kick.channel && p.kick.botToken) {
      try {
        const token = p.kick.botToken.trim().replace(/^Bearer\s+/i, '');
        const res = await fetch(
          `https://api.kick.com/public/v1/channels?slug=${encodeURIComponent(p.kick.channel)}`,
          { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } }
        );
        if (res.ok) {
          const json: any = await res.json();
          const ch = Array.isArray(json?.data) ? json.data[0] : json?.data;
          kick = Number(ch?.stream?.viewer_count || 0);
        }
      } catch {
        // Ignore transient errors
      }
    }

    // 2. Twitch Helix Streams API
    if (p.twitch.enabled && p.twitch.channel && p.twitch.clientId && p.twitch.oauthToken) {
      try {
        const token = p.twitch.oauthToken.trim().replace(/^oauth:/i, '');
        const res = await fetch(
          `https://api.twitch.tv/helix/streams?user_login=${encodeURIComponent(p.twitch.channel)}`,
          { headers: { Authorization: `Bearer ${token}`, 'Client-Id': p.twitch.clientId } }
        );
        if (res.ok) {
          const json: any = await res.json();
          twitch = Number(json?.data?.[0]?.viewer_count || 0);
        }
      } catch {
        // Ignore
      }
    }

    // 3. YouTube Data API v3
    if (p.youtube.enabled && p.youtube.channelHandleOrVideoId && p.youtube.apiKey) {
      try {
        const cleanId = p.youtube.channelHandleOrVideoId
          .replace(/^https?:\/\/(www\.)?youtube\.com\/watch\?v=/, '')
          .split('&')[0];
        const res = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=liveStreamingDetails&id=${encodeURIComponent(
            cleanId
          )}&key=${encodeURIComponent(p.youtube.apiKey.trim())}`
        );
        if (res.ok) {
          const json: any = await res.json();
          youtube = Number(json?.items?.[0]?.liveStreamingDetails?.concurrentViewers || 0);
        }
      } catch {
        // Ignore
      }
    }

    return this.setManual(kick, twitch, youtube);
  }
}
