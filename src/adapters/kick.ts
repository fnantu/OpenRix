import { BaseAdapter } from './base';
import { ChatBadge, ChatMessage, UserRole } from '../types';
import { formatMessageHtml } from '../utils/format';

const USER_COLORS = [
  '#53fc18', '#00e5ff', '#ff4081', '#ffd740', '#b388ff', '#ff6e40', '#69f0ae',
];

export interface KickConfig {
  enabled: boolean;
  channel: string;
  chatroomId: string;
  clientId?: string;
  clientSecret?: string;
  botToken: string;
  refreshToken?: string;
  tokenExpiresAt?: number;
  broadcasterUserId?: number;
}

/**
 * 100% TOS-Compliant Kick Adapter using Kick Official Public API v1 (https://api.kick.com/public/v1)
 * and Official Kick OAuth 2.1 (https://id.kick.com/oauth/token) + Official Event Webhooks.
 */
export class KickAdapter extends BaseAdapter {
  public readonly platform = 'kick' as const;
  private config: KickConfig;
  private broadcasterUserId?: number;

  constructor(config: KickConfig) {
    super();
    this.config = config;
    this.channelName = config.channel.trim();
    this.broadcasterUserId = config.broadcasterUserId;
    this.canWrite = Boolean(config.botToken?.trim());
  }

  public async connect(): Promise<void> {
    await this.disconnect();
    this.channelName = this.config.channel.trim();
    this.canWrite = Boolean(this.config.botToken?.trim());

    if (!this.config.enabled || !this.channelName) {
      this.emitStatus();
      return;
    }

    const token = await this.getValidAccessToken();
    if (!token) {
      this.lastError =
        'Kick Resmi API bağlantısı için OAuth 2.1 girişi (Client ID & Client Secret) gereklidir.';
      this.emitStatus();
      return;
    }

    try {
      // 1. Verify channel & resolve broadcaster_user_id via Official Kick Public API v1
      const slugParam = this.channelName
        ? `?slug=${encodeURIComponent(this.channelName)}`
        : '';
      const res = await fetch(`https://api.kick.com/public/v1/channels${slugParam}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      if (!res.ok) {
        this.lastError = `Kick Resmi API doğrulaması başarısız (HTTP ${res.status}). Lütfen OAuth 2.1 ile yeniden giriş yapın.`;
        this.emitStatus();
        return;
      }

      const data: any = await res.json();
      const channelData = Array.isArray(data?.data) ? data.data[0] : data?.data;
      if (channelData?.broadcaster_user_id) {
        this.broadcasterUserId = Number(channelData.broadcaster_user_id);
      }
      if (channelData?.slug) {
        this.channelName = String(channelData.slug);
      }

      // 2. Subscribe to Official Kick Event Webhooks (chat.message.sent, follows, subs)
      await this.subscribeOfficialEvents(token);

      this.connected = true;
      this.lastError = undefined;
      this.emitStatus();
    } catch (err: any) {
      this.lastError = err?.message || 'Kick Resmi API bağlantı hatası';
      this.emitStatus();
    }
  }

  private async getValidAccessToken(): Promise<string> {
    const token = this.config.botToken?.trim().replace(/^Bearer\s+/i, '');
    if (!token) return '';

    // Refresh token if expired and refresh_token is available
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

        const res = await fetch('https://id.kick.com/oauth/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });

        if (res.ok) {
          const refreshed: any = await res.json();
          if (refreshed.access_token) {
            this.config.botToken = refreshed.access_token;
            if (refreshed.refresh_token) {
              this.config.refreshToken = refreshed.refresh_token;
            }
            this.config.tokenExpiresAt =
              Date.now() + Number(refreshed.expires_in || 3600) * 1000;
            this.emitTokenUpdate({
              platform: 'kick',
              accessToken: this.config.botToken,
              refreshToken: this.config.refreshToken,
              tokenExpiresAt: this.config.tokenExpiresAt,
            });
            return this.config.botToken;
          }
        }
      } catch {
        // Fallback to existing token
      }
    }

    return token;
  }

  private async subscribeOfficialEvents(token: string): Promise<void> {
    try {
      const res = await fetch('https://api.kick.com/public/v1/events/subscriptions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          method: 'webhook',
          ...(this.broadcasterUserId ? { broadcaster_user_id: this.broadcasterUserId } : {}),
          events: [
            { name: 'chat.message.sent', version: 1 },
            { name: 'channel.followed', version: 1 },
            { name: 'channel.subscription.new', version: 1 },
            { name: 'channel.subscription.renewal', version: 1 },
            { name: 'channel.subscription.gifts', version: 1 },
          ],
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.warn(`[OpenRix Kick] Webhook abonelik uyarısı (HTTP ${res.status}): ${errText.slice(0, 140)}`);
      }
    } catch (err: any) {
      console.warn('[OpenRix Kick] Webhook abonelik isteği başarısız:', err?.message || err);
    }
  }

  public handleWebhookChatEvent(payload: any): void {
    if (!payload || !payload.content) return;

    const sender = payload.sender || {};
    const username = sender.username || 'kick_user';
    const identity = sender.identity || {};
    const color =
      identity.username_color ||
      USER_COLORS[Math.abs(this.hashCode(username)) % USER_COLORS.length];

    const badges: ChatBadge[] = [];
    const roles: UserRole[] = ['everyone'];

    if (Array.isArray(identity.badges)) {
      for (const b of identity.badges) {
        const type = String(b.type || '').toLowerCase();
        badges.push({
          type,
          label: b.text || type,
        });
        if (type === 'broadcaster') roles.push('broadcaster', 'moderator', 'vip', 'subscriber');
        else if (type === 'moderator') roles.push('moderator');
        else if (type === 'vip' || type === 'og' || type === 'founder') roles.push('vip');
        else if (type === 'subscriber' || type === 'sub_gifter') roles.push('subscriber');
      }
    }

    const rawText = String(payload.content);
    const msg: ChatMessage = {
      id: payload.message_id || `kick-${Date.now()}`,
      platform: 'kick',
      channel: payload.broadcaster?.username || this.channelName,
      username: username.toLowerCase(),
      displayName: username,
      color,
      message: rawText,
      htmlMessage: formatMessageHtml(rawText),
      badges,
      roles: Array.from(new Set(roles)),
      timestamp: Date.now(),
    };

    this.emitMessage(msg);
  }

  public async sendMessage(message: string): Promise<boolean> {
    const token = await this.getValidAccessToken();
    if (!token) {
      this.lastError =
        'Mesaj göndermek için Kick Resmi Developer API (OAuth 2.1) Access Token gereklidir.';
      return false;
    }

    try {
      const officialRes = await fetch('https://api.kick.com/public/v1/chat', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          content: message,
          type: 'bot',
          ...(this.broadcasterUserId ? { broadcaster_user_id: this.broadcasterUserId } : {}),
        }),
      });

      if (officialRes.ok) {
        return true;
      }

      const errBody = await officialRes.text().catch(() => '');
      this.lastError = `Kick Resmi API mesaj gönderemedi (HTTP ${officialRes.status}): ${errBody.slice(0, 120)}`;
      return false;
    } catch (err: any) {
      this.lastError = err?.message || 'Kick Resmi API bağlantı hatası';
      return false;
    }
  }

  public async timeoutUser(
    username: string,
    durationSeconds: number,
    reason?: string
  ): Promise<boolean> {
    const token = await this.getValidAccessToken();
    if (!token || !this.broadcasterUserId) return false;
    try {
      const userRes = await fetch(
        `https://api.kick.com/public/v1/users?username=${encodeURIComponent(username)}`,
        { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } }
      );
      if (!userRes.ok) return false;
      const userData: any = await userRes.json();
      const targetUserId = userData?.data?.[0]?.user_id;
      if (!targetUserId) return false;

      const durationMinutes = Math.max(1, Math.ceil(durationSeconds / 60));
      const banRes = await fetch('https://api.kick.com/public/v1/moderation/bans', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          broadcaster_user_id: this.broadcasterUserId,
          user_id: Number(targetUserId),
          duration: durationMinutes,
          reason: reason || 'OpenRix AutoMod',
        }),
      });
      return banRes.ok;
    } catch {
      return false;
    }
  }

  public async disconnect(): Promise<void> {
    this.connected = false;
    this.emitStatus();
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }
}
