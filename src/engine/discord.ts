import { DiscordWebhookConfig } from '../types';

function hexToDiscordColor(hex: string): number {
  const clean = String(hex || '#53fc18').replace('#', '');
  const parsed = parseInt(clean, 16);
  return isNaN(parsed) ? 0x53fc18 : parsed;
}

const ALLOWED_DISCORD_HOSTS = new Set([
  'discord.com',
  'discordapp.com',
  'ptb.discord.com',
  'canary.discord.com',
]);

export function isValidDiscordWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return (
      parsed.protocol === 'https:' &&
      ALLOWED_DISCORD_HOSTS.has(parsed.hostname.toLowerCase()) &&
      parsed.pathname.startsWith('/api/webhooks/')
    );
  } catch {
    return false;
  }
}

export async function sendDiscordLiveAnnouncement(
  config: DiscordWebhookConfig,
  overrideTitle?: string
): Promise<{ ok: boolean; error?: string }> {
  const url = (config.webhookUrl || '').trim();
  if (!isValidDiscordWebhookUrl(url)) {
    return {
      ok: false,
      error: 'Geçerli bir resmi Discord Webhook URL girilmelidir (https://discord.com/api/webhooks/...).',
    };
  }

  const title = (overrideTitle || config.streamTitle || 'Canlı Yayın Başladı!').trim();
  const payload = {
    username: config.botName || 'OpenRix Yayın Botu',
    content: config.messageTemplate || '@everyone 🔴 CANLI YAYIN BAŞLADI!',
    embeds: [
      {
        title: `🔴 ${title}`,
        url: config.streamUrl || undefined,
        description: config.streamUrl
          ? `Yayına katılmak için hemen tıkla: ${config.streamUrl}`
          : 'Yayın şu anda canlı!',
        color: hexToDiscordColor(config.accentColor),
        footer: { text: 'OpenRix Self-Hosted Stream Suite' },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { ok: false, error: `Discord Webhook hatası (HTTP ${res.status})` };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Discord bağlantı hatası' };
  }
}
