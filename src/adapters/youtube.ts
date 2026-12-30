import { BaseAdapter } from './base';
import { ChatBadge, ChatMessage, UserRole } from '../types';

export interface YouTubeConfig {
  enabled: boolean;
  channelHandleOrVideoId: string;
  apiKey: string;
  clientId?: string;
  clientSecret?: string;
  oauthToken: string;
  refreshToken?: string;
  tokenExpiresAt?: number;
}

export class YouTubeAdapter extends BaseAdapter {
  public readonly platform = 'youtube' as const;
  private config: YouTubeConfig;
  private pollTimer: NodeJS.Timeout | null = null;
  private liveChatId: string = '';
  private nextPageToken: string = '';
  private seenMessageIds = new Set<string>();

  constructor(config: YouTubeConfig) {
    super();
    this.config = config;
    this.channelName = config.channelHandleOrVideoId.trim();
    this.canWrite = Boolean(config.oauthToken?.trim());
  }

  public async connect(): Promise<void> {
    await this.disconnect();
    this.channelName = this.config.channelHandleOrVideoId.trim();
    this.canWrite = Boolean(this.config.oauthToken?.trim());

    if (!this.config.enabled || !this.channelName) {
      this.emitStatus();
      return;
    }

    if (!this.config.apiKey?.trim()) {
      this.lastError = 'YouTube Canlı Sohbeti okumak için YouTube Data API v3 Key gereklidir.';
      this.emitStatus();
      return;
    }

    try {
      this.liveChatId = await this.resolveLiveChatId(this.channelName, this.config.apiKey.trim());
      if (!this.liveChatId) {
        this.lastError = 'Aktif YouTube canlı yayını bulunamadı (Video ID kontrol edin).';
        this.emitStatus();
        return;
      }

      this.connected = true;
      this.lastError = undefined;
      this.emitStatus();
      this.startPolling();
    } catch (err: any) {
      this.lastError = err?.message || 'YouTube bağlantı hatası';
      this.emitStatus();
    }
  }

  private extractVideoId(raw: string): string {
    const trimmed = raw.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname.includes('youtu.be')) {
        return parsed.pathname.replace(/^\//, '').split('/')[0] || trimmed;
      }
      if (parsed.hostname.includes('youtube.com')) {
        const v = parsed.searchParams.get('v');
        if (v) return v;
        const m = parsed.pathname.match(/\/(?:live|shorts|embed)\/([a-zA-Z0-9_-]{11})/);
        if (m) return m[1];
      }
    } catch {
      // Fallback to raw ID
    }
    return trimmed;
  }

  private async resolveLiveChatId(videoId: string, apiKey: string): Promise<string> {
    const cleanId = this.extractVideoId(videoId);
    const url = `https://www.googleapis.com/youtube/v3/videos?part=liveStreamingDetails&id=${encodeURIComponent(
      cleanId
    )}&key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url);
    if (!res.ok) return '';
    const data: any = await res.json();
    const item = data?.items?.[0];
    return item?.liveStreamingDetails?.activeLiveChatId || '';
  }

  private startPolling(): void {
    const poll = async () => {
      if (!this.connected || !this.liveChatId) return;
      let nextDelayMs = 5000;
      try {
        const url = new URL('https://www.googleapis.com/youtube/v3/liveChat/messages');
        url.searchParams.set('liveChatId', this.liveChatId);
        url.searchParams.set('part', 'snippet,authorDetails');
        url.searchParams.set('key', this.config.apiKey.trim());
        if (this.nextPageToken) {
          url.searchParams.set('pageToken', this.nextPageToken);
        }

        const res = await fetch(url.toString());
        if (res.ok) {
          const data: any = await res.json();
          this.nextPageToken = data.nextPageToken || '';
          if (typeof data.pollingIntervalMillis === 'number' && data.pollingIntervalMillis > 0) {
            nextDelayMs = Math.max(5000, data.pollingIntervalMillis);
          }

          if (Array.isArray(data.items)) {
            for (const item of data.items) {
              if (!item.id || this.seenMessageIds.has(item.id)) continue;
              this.seenMessageIds.add(item.id);
              if (this.seenMessageIds.size > 2000) {
                const oldest = this.seenMessageIds.values().next().value;
                if (oldest) this.seenMessageIds.delete(oldest);
              }

              const author = item.authorDetails || {};
              const snippet = item.snippet || {};
              const eventType = String(snippet.type || '');
              const authorName = author.displayName || 'YouTube User';

              // Capture YouTube monetization events (Super Chat, Super Sticker, New Member)
              if (eventType === 'superChatEvent' && snippet.superChatDetails) {
                const micros = Number(snippet.superChatDetails.amountMicros || 0);
                const amt = micros > 0 ? Math.round((micros / 1_000_000) * 100) / 100 : 1;
                this.emitAlert({
                  id: `yt-sc-${item.id}`,
                  platform: 'youtube',
                  type: 'tip',
                  username: authorName,
                  amount: amt,
                  message: snippet.superChatDetails.userComment || snippet.displayMessage || '',
                  timestamp: Date.now(),
                });
              } else if (eventType === 'superStickerEvent' && snippet.superStickerDetails) {
                const micros = Number(snippet.superStickerDetails.amountMicros || 0);
                const amt = micros > 0 ? Math.round((micros / 1_000_000) * 100) / 100 : 1;
                this.emitAlert({
                  id: `yt-ss-${item.id}`,
                  platform: 'youtube',
                  type: 'tip',
                  username: authorName,
                  amount: amt,
                  message: snippet.superStickerDetails.superStickerMetadata?.altText || 'Super Sticker',
                  timestamp: Date.now(),
                });
              } else if (eventType === 'newSponsorEvent' || eventType === 'memberMilestoneChatEvent') {
                this.emitAlert({
                  id: `yt-sub-${item.id}`,
                  platform: 'youtube',
                  type: 'subscriber',
                  username: authorName,
                  timestamp: Date.now(),
                });
              }

              const text = snippet.displayMessage || '';
              if (!text) continue;

              const badges: ChatBadge[] = [];
              const roles: UserRole[] = ['everyone'];

              if (author.isChatOwner) {
                badges.push({ type: 'broadcaster', label: 'Owner' });
                roles.push('broadcaster', 'moderator', 'vip', 'subscriber');
              }
              if (author.isChatModerator) {
                badges.push({ type: 'moderator', label: 'Mod' });
                roles.push('moderator');
              }
              if (author.isChatSponsor) {
                badges.push({ type: 'subscriber', label: 'Member' });
                roles.push('subscriber');
              }

              const msg: ChatMessage = {
                id: item.id,
                platform: 'youtube',
                channel: this.channelName,
                username: (author.displayName || 'yt_user').toLowerCase(),
                displayName: author.displayName || 'YouTube User',
                color: '#FF0000',
                message: text,
                htmlMessage: text
                  .replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;'),
                badges,
                roles: Array.from(new Set(roles)),
                timestamp: snippet.publishedAt ? new Date(snippet.publishedAt).getTime() : Date.now(),
              };

              this.emitMessage(msg);
            }
          }
        }
      } catch {
        // Ignore transient poll errors
      } finally {
        if (this.connected && this.liveChatId) {
          this.pollTimer = setTimeout(poll, nextDelayMs);
        }
      }
    };

    poll();
  }

  private async getValidAccessToken(): Promise<string> {
    const token = this.config.oauthToken?.trim().replace(/^Bearer\s+/i, '');
    if (!token) return '';

    if (
      this.config.tokenExpiresAt &&
      Date.now() > this.config.tokenExpiresAt - 60000 &&
      this.config.refreshToken &&
      this.config.clientId &&
      this.config.clientSecret
    ) {
      try {
        const body = new URLSearchParams({
          grant_type: 'refresh_token',
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          refresh_token: this.config.refreshToken,
        });

        const res = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });

        if (res.ok) {
          const refreshed: any = await res.json();
          if (refreshed.access_token) {
            this.config.oauthToken = refreshed.access_token;
            if (refreshed.refresh_token) {
              this.config.refreshToken = refreshed.refresh_token;
            }
            this.config.tokenExpiresAt =
              Date.now() + Number(refreshed.expires_in || 3600) * 1000;
            this.emitTokenUpdate({
              platform: 'youtube',
              accessToken: this.config.oauthToken,
              refreshToken: this.config.refreshToken,
              tokenExpiresAt: this.config.tokenExpiresAt,
            });
            return this.config.oauthToken;
          }
        }
      } catch {
        // Fallback to existing token
      }
    }

    return token;
  }

  public async sendMessage(message: string): Promise<boolean> {
    const token = await this.getValidAccessToken();
    if (!token || !this.liveChatId) {
      this.lastError = 'YouTube mesaj göndermek için OAuth2 Bearer Token ve aktif yayın gereklidir.';
      return false;
    }

    try {
      const res = await fetch(
        'https://www.googleapis.com/youtube/v3/liveChat/messages?part=snippet',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            snippet: {
              liveChatId: this.liveChatId,
              type: 'textMessageEvent',
              textMessageDetails: {
                messageText: message,
              },
            },
          }),
        }
      );
      return res.ok;
    } catch (err: any) {
      this.lastError = err?.message || 'YouTube mesaj gönderim hatası';
      return false;
    }
  }

  public async disconnect(): Promise<void> {
    if (this.pollTimer) {
      clearTimeout(this.pollTimer);
      this.pollTimer = null;
    }
    this.connected = false;
    this.seenMessageIds.clear();
    this.emitStatus();
  }
}
