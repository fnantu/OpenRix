import WebSocket from 'ws';
import { BaseAdapter } from './base';
import { ChatBadge, ChatMessage, UserRole } from '../types';

const TWITCH_IRC_WSS = 'wss://irc-ws.chat.twitch.tv:443';

const DEFAULT_COLORS = [
  '#9146FF', '#FF69B4', '#00E5FF', '#00FF7F', '#FFD700', '#FF4500', '#1E90FF',
];

export interface TwitchConfig {
  enabled: boolean;
  channel: string;
  botUsername: string;
  clientId?: string;
  clientSecret?: string;
  oauthToken: string;
  refreshToken?: string;
  tokenExpiresAt?: number;
}

export class TwitchAdapter extends BaseAdapter {
  public readonly platform = 'twitch' as const;
  private config: TwitchConfig;
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;

  constructor(config: TwitchConfig) {
    super();
    this.config = config;
    this.channelName = config.channel.trim().replace(/^#/, '').toLowerCase();
    this.canWrite = Boolean(config.oauthToken?.trim() && config.botUsername?.trim());
  }

  public async connect(): Promise<void> {
    await this.disconnect();
    this.channelName = this.config.channel.trim().replace(/^#/, '').toLowerCase();
    this.canWrite = Boolean(this.config.oauthToken?.trim() && this.config.botUsername?.trim());

    if (!this.config.enabled || !this.channelName) {
      this.emitStatus();
      return;
    }

    if (!this.canWrite) {
      this.lastError =
        'Twitch Resmi TOS uyumlu bağlantı için Twitch Developer Console üzerinden OAuth 2.0 girişi yapın.';
      this.emitStatus();
      return;
    }

    await this.refreshAccessTokenIfNeeded();

    this.ws = new WebSocket(TWITCH_IRC_WSS);

    this.ws.on('open', () => {
      this.connected = true;
      this.lastError = undefined;
      this.emitStatus();

      this.ws?.send('CAP REQ :twitch.tv/tags twitch.tv/commands twitch.tv/membership');

      const rawToken = this.config.oauthToken.trim();
      const formattedToken = rawToken.startsWith('oauth:') ? rawToken : `oauth:${rawToken}`;
      this.ws?.send(`PASS ${formattedToken}`);
      this.ws?.send(`NICK ${this.config.botUsername.trim().toLowerCase()}`);
      this.ws?.send(`JOIN #${this.channelName}`);
    });

    this.ws.on('message', (raw) => {
      const lines = raw.toString().split('\r\n');
      for (const line of lines) {
        if (!line.trim()) continue;
        if (line.startsWith('PING')) {
          this.ws?.send('PONG :tmi.twitch.tv');
          continue;
        }
        this.parseIrcLine(line);
      }
    });

    this.ws.on('close', () => {
      this.connected = false;
      this.emitStatus();
      if (this.config.enabled && this.channelName) {
        this.reconnectTimer = setTimeout(() => {
          this.connect();
        }, 5000);
      }
    });

    this.ws.on('error', (err) => {
      this.lastError = err.message;
      this.emitStatus();
    });
  }

  private parseIrcLine(line: string): void {
    let tags: Record<string, string> = {};
    let rest = line;

    if (rest.startsWith('@')) {
      const spaceIdx = rest.indexOf(' ');
      if (spaceIdx > 0) {
        const tagStr = rest.slice(1, spaceIdx);
        rest = rest.slice(spaceIdx + 1);
        for (const pair of tagStr.split(';')) {
          const [k, v] = pair.split('=');
          tags[k] = v || '';
        }
      }
    }

    if (rest.includes('PRIVMSG')) {
      const match = rest.match(/^:([^!]+)!.*PRIVMSG\s+#[^\s]+\s+:(.*)$/);
      if (!match) return;
      const username = match[1].toLowerCase();
      const message = match[2];
      const displayName = tags['display-name'] || username;
      const color =
        tags['color'] ||
        DEFAULT_COLORS[Math.abs(this.hashCode(username)) % DEFAULT_COLORS.length];

      const badges: ChatBadge[] = [];
      const roles: UserRole[] = ['everyone'];

      if (tags['badges']) {
        for (const b of tags['badges'].split(',')) {
          const [type] = b.split('/');
          if (!type) continue;
          badges.push({ type, label: type });
          if (type === 'broadcaster') roles.push('broadcaster', 'moderator', 'vip', 'subscriber');
          else if (type === 'moderator') roles.push('moderator');
          else if (type === 'vip') roles.push('vip');
          else if (type === 'subscriber' || type === 'founder') roles.push('subscriber');
        }
      }

      const msg: ChatMessage = {
        id: tags['id'] || `twitch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        platform: 'twitch',
        channel: this.channelName,
        username,
        displayName,
        color,
        message,
        htmlMessage: this.escapeHtml(message),
        badges,
        roles: Array.from(new Set(roles)),
        timestamp: tags['tmi-sent-ts'] ? Number(tags['tmi-sent-ts']) : Date.now(),
      };

      this.emitMessage(msg);

      // Capture Twitch Bits / Cheer as a monetization 'tip' alert
      const bits = Number(tags['bits'] || 0);
      if (bits > 0) {
        this.emitAlert({
          id: `twitch-bits-${Date.now()}`,
          platform: 'twitch',
          type: 'tip',
          username: displayName,
          amount: bits,
          message,
          timestamp: Date.now(),
        });
      }
    } else if (rest.includes('USERNOTICE')) {
      const msgId = tags['msg-id'] || '';
      const displayName = tags['display-name'] || tags['login'] || 'TwitchUser';

      if (msgId === 'sub' || msgId === 'resub') {
        this.emitAlert({
          id: `twitch-sub-${Date.now()}`,
          platform: 'twitch',
          type: 'subscriber',
          username: displayName,
          timestamp: Date.now(),
        });
      } else if (msgId === 'subgift') {
        this.emitAlert({
          id: `twitch-gift-${Date.now()}`,
          platform: 'twitch',
          type: 'gift',
          username: displayName,
          amount: 1,
          timestamp: Date.now(),
        });
      } else if (msgId === 'raid') {
        this.emitAlert({
          id: `twitch-raid-${Date.now()}`,
          platform: 'twitch',
          type: 'raid',
          username: displayName,
          amount: Number(tags['msg-param-viewerCount'] || 1),
          timestamp: Date.now(),
        });
      }
    }
  }

  public async sendMessage(message: string): Promise<boolean> {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.lastError = 'Twitch WebSocket bağlı değil';
      return false;
    }
    if (!this.canWrite) {
      this.lastError = 'Mesaj göndermek için Twitch Bot Kullanıcı Adı ve OAuth Token gerekli';
      return false;
    }

    try {
      const safeChannel = this.channelName.replace(/[\r\n\s#]/g, '');
      const safeMessage = String(message || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 480);
      if (!safeChannel || !safeMessage) return false;
      this.ws.send(`PRIVMSG #${safeChannel} :${safeMessage}`);
      return true;
    } catch (err: any) {
      this.lastError = err?.message || 'Twitch mesaj gönderim hatası';
      return false;
    }
  }

  public async timeoutUser(
    username: string,
    durationSeconds: number,
    reason?: string
  ): Promise<boolean> {
    const rawToken = this.config.oauthToken?.trim().replace(/^oauth:/i, '');
    if (!rawToken || !this.config.clientId || !this.channelName) return false;
    try {
      const headers = {
        Authorization: `Bearer ${rawToken}`,
        'Client-Id': this.config.clientId,
        'Content-Type': 'application/json',
      };
      const lookupRes = await fetch(
        `https://api.twitch.tv/helix/users?login=${encodeURIComponent(this.channelName)}&login=${encodeURIComponent(username)}&login=${encodeURIComponent(this.config.botUsername || this.channelName)}`,
        { headers }
      );
      if (!lookupRes.ok) return false;
      const lookupJson: any = await lookupRes.json();
      const list: any[] = lookupJson?.data || [];
      const broadcaster = list.find((u) => u.login?.toLowerCase() === this.channelName.toLowerCase());
      const target = list.find((u) => u.login?.toLowerCase() === username.toLowerCase());
      const moderator = list.find((u) => u.login?.toLowerCase() === (this.config.botUsername || this.channelName).toLowerCase());
      if (!broadcaster || !target || !moderator) return false;

      const banRes = await fetch(
        `https://api.twitch.tv/helix/moderation/bans?broadcaster_id=${broadcaster.id}&moderator_id=${moderator.id}`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            data: {
              user_id: target.id,
              duration: Math.max(1, Math.min(1209600, durationSeconds)),
              reason: reason || 'OpenRix AutoMod',
            },
          }),
        }
      );
      return banRes.ok;
    } catch {
      return false;
    }
  }

  public async disconnect(): Promise<void> {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.removeAllListeners();
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.connected = false;
    this.emitStatus();
  }

  private async refreshAccessTokenIfNeeded(): Promise<void> {
    if (
      !this.config.tokenExpiresAt ||
      Date.now() <= this.config.tokenExpiresAt - 60000 ||
      !this.config.refreshToken ||
      !this.config.clientId ||
      !this.config.clientSecret
    ) {
      return;
    }

    try {
      const body = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        refresh_token: this.config.refreshToken,
      });

      const res = await fetch('https://id.twitch.tv/oauth2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      if (res.ok) {
        const refreshed: any = await res.json();
        if (refreshed.access_token) {
          this.config.oauthToken = `oauth:${refreshed.access_token}`;
          if (refreshed.refresh_token) {
            this.config.refreshToken = refreshed.refresh_token;
          }
          this.config.tokenExpiresAt =
            Date.now() + Number(refreshed.expires_in || 14400) * 1000;
          this.emitTokenUpdate({
            platform: 'twitch',
            accessToken: this.config.oauthToken,
            refreshToken: this.config.refreshToken,
            tokenExpiresAt: this.config.tokenExpiresAt,
          });
        }
      }
    } catch {
      // Fallback to existing token
    }
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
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
