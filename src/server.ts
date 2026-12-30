import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { DatabaseManager } from './storage/database';
import { AdapterManager } from './adapters/manager';
import { CommandEngine } from './engine/commands';
import { ModerationEngine } from './engine/moderation';
import { TimerScheduler } from './engine/timers';
import { GiveawayEngine } from './engine/giveaway';
import { PollEngine } from './engine/poll';
import { TtsEngine } from './engine/tts';
import { CounterEngine } from './engine/counters';
import { LoyaltyEngine } from './engine/loyalty';
import { RewardEngine } from './engine/rewards';
import { MusicQueueEngine } from './engine/music';
import { ObsWebSocketClient } from './engine/obs';
import { matchMediaRule } from './engine/mediaRules';
import { SubathonEngine } from './engine/subathon';
import { ViewerCountPoller } from './engine/viewers';
import { sendDiscordLiveAnnouncement } from './engine/discord';
import { formatMessageHtml } from './utils/format';
import {
  ActivityItem,
  AlertType,
  BotCommand,
  BotTimer,
  ChatMessage,
  GoalItem,
  MediaTriggerRule,
  PlatformType,
  RewardItem,
  StreamAlert,
  StreamCounter,
  TokenUpdateEvent,
  TtsPayload,
} from './types';

const PORT = Number(process.env.PORT || 3000);

const ALLOWED_ORIGINS = new Set(
  String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
);

function stripDangerousKeys(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(stripDangerousKeys);
  }
  if (obj && typeof obj === 'object') {
    const clean: Record<string, any> = {};
    for (const key of Object.keys(obj)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      clean[key] = stripDangerousKeys(obj[key]);
    }
    return clean;
  }
  return obj;
}

const app = express();
if (process.env.TRUST_PROXY === 'true') {
  app.set('trust proxy', 1);
}
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: http:; media-src 'self' https: http:; connect-src 'self' ws: wss:; frame-ancestors 'self'"
  );
  if (req.path.startsWith('/api/') || req.path.startsWith('/auth/')) {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('Pragma', 'no-cache');
  }

  // Block cross-origin browser requests to /api/* (protects localhost & panel from malicious sites)
  const origin = String(req.headers.origin || '').trim();
  const isWebhook = req.path === '/api/webhooks/kick' || req.path === '/api/webhooks/donation';
  if (origin && req.path.startsWith('/api/') && !isWebhook) {
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      originHost = '';
    }
    const serverHost = String(req.get('host') || '');
    if (originHost !== serverHost && !ALLOWED_ORIGINS.has(origin)) {
      res.status(403).json({ ok: false, error: 'Cross-origin erişim reddedildi.' });
      return;
    }
  }
  next();
});
app.use('/api/media/upload', express.json({ limit: '35mb' }));
app.use(
  express.json({
    limit: '1mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);
app.use((req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripDangerousKeys(req.body);
  }
  next();
});

const mediaDir = path.join(process.cwd(), 'data', 'media');
if (!fs.existsSync(mediaDir)) {
  fs.mkdirSync(mediaDir, { recursive: true });
}
app.use('/media', express.static(mediaDir));

const publicDir = fs.existsSync(path.join(__dirname, 'public'))
  ? path.join(__dirname, 'public')
  : path.join(process.cwd(), 'src', 'public');
app.use(express.static(publicDir));

const server = http.createServer(app);
const wss = new WebSocketServer({
  server,
  path: '/ws',
  verifyClient: (info, done) => {
    const origin = String(info.origin || info.req.headers.origin || '').trim();
    if (!origin) {
      done(true);
      return;
    }
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      originHost = '';
    }
    const serverHost = String(info.req.headers.host || '');
    if (originHost === serverHost || ALLOWED_ORIGINS.has(origin)) {
      done(true);
    } else {
      done(false, 403, 'Cross-origin WebSocket forbidden');
    }
  },
});

const db = new DatabaseManager();
const adapters = new AdapterManager();
const commandEngine = new CommandEngine();
const moderationEngine = new ModerationEngine();
const timerScheduler = new TimerScheduler(() => db.getTimers());
const giveawayEngine = new GiveawayEngine();
const pollEngine = new PollEngine((endedState) => {
  broadcastWs('poll_update', endedState);
});
const ttsEngine = new TtsEngine();
const counterEngine = new CounterEngine();
const loyaltyEngine = new LoyaltyEngine();
const rewardEngine = new RewardEngine();
const musicQueue = new MusicQueueEngine();
const obsClient = new ObsWebSocketClient();
const subathonEngine = new SubathonEngine(db.getAll().subathon);
const viewerPoller = new ViewerCountPoller(() => db.getAll().platforms);

obsClient.on('status', (obsStatus) => {
  broadcastWs('obs_status', obsStatus);
});

subathonEngine.on('update', (payload) => {
  db.updatePartial({ subathon: payload.state });
  broadcastWs('subathon_update', payload);
});

subathonEngine.on('tick', (payload) => {
  broadcastWs('subathon_update', payload);
});

viewerPoller.on('update', (counts) => {
  broadcastWs('viewer_update', {
    counts,
    config: db.getAll().viewerOverlay,
  });
});

function triggerWheelSpin(triggeredBy: string): { winnerIndex: number; winnerLabel: string } | null {
  const wheel = db.getAll().wheel;
  if (!wheel?.enabled || !Array.isArray(wheel.segments) || wheel.segments.length < 2) {
    return null;
  }
  const winnerIndex = Math.floor(Math.random() * wheel.segments.length);
  const winner = wheel.segments[winnerIndex];
  const spinPayload = {
    id: `spin-${Date.now()}`,
    triggeredBy,
    winnerIndex,
    winnerLabel: winner.label,
    winnerColor: winner.color,
    wheel,
    timestamp: Date.now(),
  };
  broadcastWs('wheel_spin', spinPayload);

  const durMs = Math.max(2, Number(wheel.spinDurationSeconds || 5)) * 1000;
  setTimeout(() => {
    const announce = `🎡 ÇARKIFELEK SONUCU (${triggeredBy}): 🏆 ${winner.label}!`;
    adapters.broadcastMessage(['kick', 'twitch', 'youtube'], announce).catch(() => {});
    emitBotChatMessage('kick', announce);
  }, durMs + 300);

  return { winnerIndex, winnerLabel: winner.label };
}

// Login brute-force rate limiter (max 5 failed attempts per 15 min per IP)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true };
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

const sessions = new Map<string, number>(); // token -> expiresAtMs
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
const twitchStateStore = new Map<string, number>(); // state -> expiresAtMs

function pruneExpiringMap(map: Map<string, any>, getExp: (v: any) => number): void {
  const now = Date.now();
  for (const [k, v] of map.entries()) {
    if (now > getExp(v)) map.delete(k);
  }
}

function sanitizeMediaUrl(raw: string): string {
  const u = String(raw || '').trim();
  if (!u) return '';
  if (u.startsWith('/media/')) return u;
  try {
    const parsed = new URL(u);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject invalid / javascript: / data: URLs
  }
  return '';
}

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createSessionCookie(req: express.Request, token: string): string {
  const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https';
  return `openrix_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800${isHttps ? '; Secure' : ''}`;
}

function hashPassword(plain: string, salt?: string): string {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, usedSalt, 32).toString('hex');
  return `${usedSalt}:${hash}`;
}

function verifyPassword(plain: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(plain, salt, 32);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function getSessionToken(req: express.Request): string {
  const headerToken = String(req.headers['x-openrix-token'] || '');
  if (headerToken) return headerToken;
  const cookieHeader = String(req.headers.cookie || '');
  for (const part of cookieHeader.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === 'openrix_session') {
      return decodeURIComponent(rest.join('='));
    }
  }
  return '';
}

function isAuthenticated(req: express.Request): boolean {
  const sec = db.getAll().security;
  if (!sec?.enabled || !sec?.passwordHash) return true;
  const token = getSessionToken(req);
  if (!token) return false;
  const exp = sessions.get(token);
  if (!exp) return false;
  if (Date.now() > exp) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (isAuthenticated(req)) {
    next();
    return;
  }
  res.status(401).json({ ok: false, error: 'Oturum gerekli. Lütfen panel şifresi ile giriş yapın.', authRequired: true });
}

const SECRET_MASK = '••••••••';

function maskSecret(val?: string): string {
  return val && String(val).trim() ? SECRET_MASK : '';
}

function unmaskOrKeep(incoming: any, existing?: string): string {
  const str = String(incoming ?? '').trim();
  if (str === SECRET_MASK) return existing || '';
  return str;
}

function sanitizeId(raw: any, prefix: string): string {
  const s = String(raw || '').trim();
  if (/^[a-zA-Z0-9_-]{1,64}$/.test(s)) return s;
  return `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
}

function sanitizeDbForClient() {
  const raw = db.getAll();
  return {
    ...raw,
    platforms: {
      kick: {
        ...raw.platforms.kick,
        clientSecret: maskSecret(raw.platforms.kick.clientSecret),
        botToken: maskSecret(raw.platforms.kick.botToken),
        refreshToken: maskSecret(raw.platforms.kick.refreshToken),
      },
      twitch: {
        ...raw.platforms.twitch,
        clientSecret: maskSecret(raw.platforms.twitch.clientSecret),
        oauthToken: maskSecret(raw.platforms.twitch.oauthToken),
        refreshToken: maskSecret(raw.platforms.twitch.refreshToken),
      },
      youtube: {
        ...raw.platforms.youtube,
        apiKey: maskSecret(raw.platforms.youtube.apiKey),
        clientSecret: maskSecret(raw.platforms.youtube.clientSecret),
        oauthToken: maskSecret(raw.platforms.youtube.oauthToken),
        refreshToken: maskSecret(raw.platforms.youtube.refreshToken),
      },
    },
    obsWs: {
      ...raw.obsWs,
      password: maskSecret(raw.obsWs.password),
    },
    security: {
      enabled: Boolean(raw.security?.enabled),
      hasPassword: Boolean(raw.security?.passwordHash),
    },
  };
}

function applyAlertToGoals(alert: StreamAlert): void {
  const state = db.getAll();
  const goals = state.goalOverlay?.goals || [];
  let changed = false;

  const incrementAmount =
    alert.type === 'gift' || alert.type === 'tip'
      ? Math.max(1, Number(alert.amount || 1))
      : 1;

  for (const goal of goals) {
    if (!goal.autoIncrement) continue;
    const matches =
      (goal.type === 'follower' && alert.type === 'follower') ||
      (goal.type === 'subscriber' && (alert.type === 'subscriber' || alert.type === 'gift')) ||
      (goal.type === 'tip' && alert.type === 'tip');
    if (matches) {
      goal.current = Math.max(0, Number(goal.current || 0) + incrementAmount);
      changed = true;
    }
  }

  if (changed) {
    const updated = db.updatePartial({ goalOverlay: state.goalOverlay });
    broadcastWs('goal_config', updated.goalOverlay);
  }
}

function recordActivityAndLabels(item: ActivityItem): void {
  const state = db.getAll();
  const feed = [item, ...(state.activityFeed || [])].slice(0, 50);
  const labels = { ...state.streamLabels };

  if (item.type === 'follower') {
    labels.latestFollower = item.username;
  } else if (item.type === 'subscriber') {
    labels.latestSubscriber = item.username;
  } else if (item.type === 'gift') {
    labels.latestGift = `${item.username} (${item.amount || 1}x)`;
    labels.latestSubscriber = item.username;
  } else if (item.type === 'raid') {
    labels.latestRaid = `${item.username} (${item.amount || 1})`;
  } else if (item.type === 'tip') {
    const amt = Number(item.amount || 0);
    if (amt >= (labels.topTipAmount || 0)) {
      labels.topTipper = item.username;
      labels.topTipAmount = amt;
    }
  }

  db.updatePartial({ activityFeed: feed, streamLabels: labels });
  broadcastWs('activity_update', feed);
  broadcastWs('labels_update', { labels, config: state.labelsOverlay });
}

function handleStreamAlert(alert: StreamAlert): void {
  applyAlertToGoals(alert);
  recordActivityAndLabels({
    id: alert.id,
    platform: alert.platform,
    type: alert.type,
    username: alert.username,
    amount: alert.amount,
    message: alert.message,
    timestamp: alert.timestamp,
  });

  const state = db.getAll();
  const matchedRule = matchMediaRule(alert, state.mediaRules || []);
  if (matchedRule?.obsScene && state.obsWs.enabled) {
    obsClient.setScene(matchedRule.obsScene).catch(() => {});
  }

  // Auto-extend Subathon Timer
  subathonEngine.applyAlert(alert);

  // Auto-spin Wheel of Fortune if configured
  const wheelCfg = state.wheel;
  if (wheelCfg?.enabled) {
    const shouldSpinSub =
      wheelCfg.triggerOnSub && (alert.type === 'subscriber' || alert.type === 'gift');
    const shouldSpinTip =
      wheelCfg.triggerOnMinTip > 0 &&
      alert.type === 'tip' &&
      Number(alert.amount || 0) >= wheelCfg.triggerOnMinTip;
    if (shouldSpinSub || shouldSpinTip) {
      triggerWheelSpin(alert.username);
    }
  }

  broadcastWs('stream_alert', {
    ...alert,
    ...(matchedRule ? { mediaRule: matchedRule } : {}),
  });
}

app.use((req, res, next) => {
  const p = req.path;
  const isProtectedApi =
    p.startsWith('/api/') &&
    !p.startsWith('/api/auth/') &&
    p !== '/api/webhooks/kick' &&
    p !== '/api/webhooks/donation';
  const isProtectedOAuth = p.startsWith('/auth/');

  if (isProtectedApi || isProtectedOAuth) {
    return requireAuth(req, res, next);
  }
  next();
});

const recentMessages: ChatMessage[] = [];
const MAX_RECENT = 50;
const pkceStore = new Map<string, { verifier: string; expiresAt: number }>(); // state -> PKCE verifier
const youtubeStateStore = new Map<string, number>(); // state -> expiresAtMs
let cachedKickPublicKey: string | null = null;

async function fetchKickWebhookPublicKey(forceRefresh = false): Promise<string | null> {
  if (cachedKickPublicKey && !forceRefresh) {
    return cachedKickPublicKey;
  }
  try {
    const res = await fetch('https://api.kick.com/public/v1/public-key', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json: any = await res.json();
    const pem = json?.data?.public_key || json?.public_key || '';
    if (pem) {
      cachedKickPublicKey = String(pem);
      return cachedKickPublicKey;
    }
  } catch {
    // Ignore fetch failure
  }
  return null;
}

async function verifyKickWebhookSignature(req: express.Request): Promise<boolean> {
  const signature = String(req.headers['kick-event-signature'] || '');
  const messageId = String(req.headers['kick-event-message-id'] || '');
  const timestamp = String(req.headers['kick-event-message-timestamp'] || '');
  const allowUnsigned = process.env.KICK_WEBHOOK_ALLOW_UNSIGNED === 'true';

  if (!signature) {
    return allowUnsigned;
  }
  if (!messageId || !timestamp) {
    return false;
  }

  // Replay protection: reject timestamps older/newer than 5 minutes
  const tsMs = Date.parse(timestamp);
  if (isNaN(tsMs) || Math.abs(Date.now() - tsMs) > 5 * 60 * 1000) {
    return false;
  }

  const rawBody = String((req as any).rawBody ?? JSON.stringify(req.body || {}));
  const signedPayload = `${messageId}.${timestamp}.${rawBody}`;

  const tryVerify = (pem: string): boolean => {
    try {
      const verifier = crypto.createVerify('RSA-SHA256');
      verifier.update(signedPayload);
      verifier.end();
      return verifier.verify(pem, signature, 'base64');
    } catch {
      return false;
    }
  };

  let publicKey = await fetchKickWebhookPublicKey(false);
  if (publicKey && tryVerify(publicKey)) {
    return true;
  }

  // Retry once with refreshed public key in case Kick rotated signing keys
  publicKey = await fetchKickWebhookPublicKey(true);
  if (publicKey && tryVerify(publicKey)) {
    return true;
  }

  return false;
}

const AUTH_ONLY_WS_EVENTS = new Set([
  'obs_status',
  'activity_update',
  'platform_statuses',
  'moderation_blocked',
  'dashboard_message',
  'command_triggered',
]);

function broadcastWs(event: string, data: any): void {
  const payload = JSON.stringify({ event, data });
  const sec = db.getAll().security;
  const lockActive = Boolean(sec?.enabled && sec?.passwordHash);
  const restricted = lockActive && AUTH_ONLY_WS_EVENTS.has(event);

  for (const client of wss.clients) {
    if (client.readyState !== WebSocket.OPEN) continue;
    if (restricted && !(client as any).isAuthed) continue;
    client.send(payload);
  }
}

function emitBotChatMessage(platform: PlatformType, text: string): void {
  const botMsg: ChatMessage = {
    id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    platform,
    channel: 'OpenRix',
    username: 'openrix_bot',
    displayName: 'OpenRix Bot',
    color: '#53fc18',
    message: text,
    htmlMessage: text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;'),
    badges: [{ type: 'bot', label: 'BOT' }],
    roles: ['moderator'],
    isBot: true,
    timestamp: Date.now(),
  };

  recentMessages.push(botMsg);
  if (recentMessages.length > MAX_RECENT) recentMessages.shift();

  const overlayCfg = db.getAll().chatOverlay;
  if (!overlayCfg.hideBotMessages) {
    broadcastWs('chat_message', botMsg);
  } else {
    broadcastWs('dashboard_message', botMsg);
  }
}

async function handleIncomingMessage(msg: ChatMessage): Promise<void> {
  const state = db.getAll();

  // 1. AutoMod Evaluation
  const modResult = moderationEngine.evaluate(msg, state.moderation);
  if (!modResult.allowed) {
    let timedOut = false;
    if (modResult.shouldTimeout) {
      timedOut = await adapters.timeoutUserOnPlatform(
        msg.platform,
        msg.username,
        modResult.timeoutSeconds || 60,
        `OpenRix AutoMod: ${modResult.reason}`
      );
    }
    broadcastWs('moderation_blocked', {
      message: msg,
      reason: modResult.reason,
      timedOut,
    });
    if (modResult.warningReply) {
      await adapters.sendMessageToPlatform(msg.platform, modResult.warningReply);
      emitBotChatMessage(msg.platform, modResult.warningReply);
    }
    return;
  }

  // 2. Record Chat Line for Smart Timers
  if (!msg.isBot) {
    timerScheduler.recordChatLine(msg.platform);
  }

  // 3. Store & Broadcast to Overlays / Dashboard
  recentMessages.push(msg);
  if (recentMessages.length > MAX_RECENT) recentMessages.shift();

  const isCommandText = msg.message.trim().startsWith('!');
  if (state.chatOverlay.hideCommands && isCommandText) {
    broadcastWs('dashboard_message', msg);
  } else {
    broadcastWs('chat_message', msg);
  }

  // 4. Check Giveaway Participation
  const joinedGiveaway = giveawayEngine.handleMessage(msg);
  if (joinedGiveaway) {
    broadcastWs('giveaway_update', giveawayEngine.getState());
  }

  // 5. Check Live Poll Vote
  const votedPoll = pollEngine.handleMessage(msg);
  if (votedPoll) {
    broadcastWs('poll_update', pollEngine.getState());
  }

  // 6. Check TTS Command (!tts)
  const ttsPayload = ttsEngine.matchAndBuild(msg, state.tts);
  if (ttsPayload) {
    broadcastWs('tts_speak', ttsPayload);
  }

  // 7. Check Live Counters (!olum, !win, ...)
  const counterRes = counterEngine.handleMessage(msg, state.counters);
  if (counterRes) {
    if (counterRes.changed) {
      db.updatePartial({ counters: state.counters });
      broadcastWs('counter_update', {
        counters: state.counters,
        counterOverlay: state.counterOverlay,
      });
    }
    await adapters.sendMessageToPlatform(msg.platform, counterRes.reply);
    emitBotChatMessage(msg.platform, counterRes.reply);
  }

  // 8. Check Loyalty Points & Mini Games (!puan, !top, !kumar, !hediye)
  const loyaltyRes = loyaltyEngine.processMessage(msg, state.loyalty, state.loyaltyUsers);
  if (loyaltyRes.changed) {
    db.updatePartial({ loyaltyUsers: state.loyaltyUsers });
    broadcastWs('loyalty_update', getLoyaltyLeaderboard());
  }
  if (loyaltyRes.reply) {
    await adapters.sendMessageToPlatform(msg.platform, loyaltyRes.reply);
    emitBotChatMessage(msg.platform, loyaltyRes.reply);
  }

  // 9. Check Point Redemptions / Meme & Sound Rewards (!odul, !oduller)
  const rewardRes = rewardEngine.handleMessage(msg, state.rewards, state.loyalty, state.loyaltyUsers);
  if (rewardRes) {
    if (rewardRes.pointsChanged) {
      db.updatePartial({ loyaltyUsers: state.loyaltyUsers });
      broadcastWs('loyalty_update', getLoyaltyLeaderboard());
    }
    if (rewardRes.redeemed && rewardRes.reward) {
      const rew = rewardRes.reward;
      recordActivityAndLabels({
        id: `rew-${Date.now()}`,
        platform: msg.platform,
        type: 'redemption',
        username: msg.displayName || msg.username,
        amount: rew.cost,
        message: rew.name,
        timestamp: Date.now(),
      });
      broadcastWs('reward_redeemed', {
        id: `rew-${Date.now()}`,
        platform: msg.platform,
        username: msg.displayName || msg.username,
        rewardName: rew.name,
        cost: rew.cost,
        imageUrl: rew.imageUrl,
        soundUrl: rew.soundUrl,
        durationSeconds: rew.durationSeconds || 5,
        timestamp: Date.now(),
      });
      if (rew.obsScene && state.obsWs.enabled) {
        obsClient.setScene(rew.obsScene).catch(() => {});
      }
    }
    await adapters.sendMessageToPlatform(msg.platform, rewardRes.reply);
    emitBotChatMessage(msg.platform, rewardRes.reply);
  }

  // 10. Check Song Request (!sr, !sarki, !skip)
  const musicRes = await musicQueue.handleMessage(msg, state.musicConfig);
  if (musicRes) {
    if (musicRes.changed) {
      broadcastWs('music_update', {
        queueState: musicQueue.getState(),
        musicOverlay: state.musicOverlay,
      });
    }
    if (musicRes.reply) {
      await adapters.sendMessageToPlatform(msg.platform, musicRes.reply);
      emitBotChatMessage(msg.platform, musicRes.reply);
    }
  }

  // 11. Check OBS Scene Switch Command (!sahne <ad>)
  const sceneTrigger = (state.obsWs.sceneCommandTrigger || '!sahne').trim().toLowerCase();
  const msgParts = msg.message.trim().split(/\s+/);
  if (
    state.obsWs.enabled &&
    !msg.isBot &&
    msgParts[0]?.toLowerCase() === sceneTrigger &&
    (msg.roles.includes('broadcaster') || msg.roles.includes('moderator'))
  ) {
    const targetScene = msgParts.slice(1).join(' ').trim();
    if (targetScene) {
      const ok = await obsClient.setScene(targetScene);
      const reply = ok
        ? `🎛️ OBS sahnesi değiştirildi: ${targetScene}`
        : `❌ OBS sahnesi değiştirilemedi (${targetScene}).`;
      await adapters.sendMessageToPlatform(msg.platform, reply);
      emitBotChatMessage(msg.platform, reply);
    }
  }

  // 12. Check Wheel of Fortune Command (!cark / !çark)
  const firstWordLower = msgParts[0]?.toLowerCase();
  if (
    !msg.isBot &&
    (firstWordLower === '!cark' || firstWordLower === '!çark' || firstWordLower === '!wheel') &&
    (msg.roles.includes('broadcaster') || msg.roles.includes('moderator'))
  ) {
    triggerWheelSpin(msg.displayName || msg.username);
  }

  // 13. Check Bot Commands (!komut)
  const matched = commandEngine.matchAndExecute(msg, state.commands);
  if (matched) {
    db.saveCommand(matched.command);
    await adapters.sendMessageToPlatform(msg.platform, matched.reply);
    emitBotChatMessage(msg.platform, matched.reply);
    broadcastWs('command_triggered', {
      command: matched.command,
      user: msg.displayName,
      reply: matched.reply,
    });
  }
}

// Adapter Events
adapters.on('message', (msg: ChatMessage) => {
  handleIncomingMessage(msg).catch((err) =>
    console.error('[OpenRix] Mesaj işleme hatası:', err)
  );
});

adapters.on('alert', (alert: StreamAlert) => {
  handleStreamAlert(alert);
});

adapters.on('status', () => {
  broadcastWs('platform_statuses', adapters.getStatuses());
});

adapters.on('token_updated', (update: TokenUpdateEvent) => {
  const currentPlatforms = db.getAll().platforms;
  if (update.platform === 'kick') {
    currentPlatforms.kick = {
      ...currentPlatforms.kick,
      botToken: update.accessToken,
      ...(update.refreshToken ? { refreshToken: update.refreshToken } : {}),
      ...(update.tokenExpiresAt ? { tokenExpiresAt: update.tokenExpiresAt } : {}),
    };
  } else if (update.platform === 'twitch') {
    currentPlatforms.twitch = {
      ...currentPlatforms.twitch,
      oauthToken: update.accessToken,
      ...(update.refreshToken ? { refreshToken: update.refreshToken } : {}),
      ...(update.tokenExpiresAt ? { tokenExpiresAt: update.tokenExpiresAt } : {}),
    };
  } else if (update.platform === 'youtube') {
    currentPlatforms.youtube = {
      ...currentPlatforms.youtube,
      oauthToken: update.accessToken,
      ...(update.refreshToken ? { refreshToken: update.refreshToken } : {}),
      ...(update.tokenExpiresAt ? { tokenExpiresAt: update.tokenExpiresAt } : {}),
    };
  } else {
    return;
  }
  db.updatePartial({ platforms: currentPlatforms });
});

// Timer Scheduler Events
timerScheduler.on('timer', async ({ timer, platforms, message }) => {
  db.saveTimer(timer);
  await adapters.broadcastMessage(platforms, message);
  const primaryPlatform: PlatformType = platforms[0] || 'kick';
  emitBotChatMessage(primaryPlatform, message);
  broadcastWs('timer_triggered', {
    timerId: timer.id,
    name: timer.name,
    message,
    timestamp: Date.now(),
  });
});

function getLoyaltyLeaderboard(limit = 30) {
  return Object.values(db.getAll().loyaltyUsers || {})
    .sort((a, b) => b.points - a.points)
    .slice(0, limit);
}

// WebSocket Connection Handler
wss.on('connection', (ws, req) => {
  const state = db.getAll();
  const authed = isAuthenticated(req as any);
  (ws as any).isAuthed = authed;
  ws.send(
    JSON.stringify({
      event: 'init',
      data: {
        chatOverlay: state.chatOverlay,
        alertOverlay: state.alertOverlay,
        goalOverlay: state.goalOverlay,
        pollOverlay: state.pollOverlay,
        counters: state.counters,
        counterOverlay: state.counterOverlay,
        streamLabels: state.streamLabels,
        labelsOverlay: state.labelsOverlay,
        activityFeed: authed ? state.activityFeed : [],
        musicState: musicQueue.getState(),
        musicOverlay: state.musicOverlay,
        obsStatus: authed
          ? obsClient.getStatus()
          : { enabled: false, connected: false, scenes: [], currentScene: '' },
        subathon: subathonEngine.getState(),
        wheel: state.wheel,
        viewerCounts: viewerPoller.getState(),
        viewerOverlay: state.viewerOverlay,
        tts: state.tts,
        giveaway: giveawayEngine.getState(),
        poll: pollEngine.getState(),
        statuses: authed ? adapters.getStatuses() : [],
        recentMessages: recentMessages.slice(-15),
      },
    })
  );
});

// ==================== HEALTH & AUTH ROUTES ====================

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    version: '1.4.0',
    uptimeSeconds: Math.floor(process.uptime()),
    platforms: adapters.getStatuses().map((s) => ({
      platform: s.platform,
      connected: s.connected,
    })),
    obsConnected: obsClient.getStatus().connected,
  });
});

app.get('/api/auth/status', (req, res) => {
  const sec = db.getAll().security;
  const enabled = Boolean(sec?.enabled && sec?.passwordHash);
  res.json({
    ok: true,
    enabled,
    authenticated: isAuthenticated(req),
  });
});

app.post('/api/auth/login', (req, res) => {
  const sec = db.getAll().security;
  if (!sec?.enabled || !sec?.passwordHash) {
    res.json({ ok: true, authenticated: true });
    return;
  }

  const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
  const limit = checkLoginRateLimit(clientIp);
  if (!limit.allowed) {
    res.status(429).json({
      ok: false,
      error: `Çok fazla hatalı giriş denemesi. Lütfen ${limit.retryAfterSec} saniye sonra tekrar deneyin.`,
      retryAfterSec: limit.retryAfterSec,
    });
    return;
  }

  const password = String(req.body?.password || '');
  if (!verifyPassword(password, sec.passwordHash)) {
    recordFailedLogin(clientIp);
    res.status(401).json({ ok: false, error: 'Hatalı şifre / PIN!' });
    return;
  }

  clearLoginAttempts(clientIp);
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  res.setHeader('Set-Cookie', createSessionCookie(req, token));
  res.json({ ok: true, authenticated: true });
});

app.post('/api/auth/logout', (req, res) => {
  const token = getSessionToken(req);
  if (token) sessions.delete(token);
  res.setHeader('Set-Cookie', 'openrix_session=; HttpOnly; Path=/; Max-Age=0');
  res.json({ ok: true });
});

app.put('/api/security', (req, res) => {
  const current = db.getAll().security;
  const enabled = Boolean(req.body?.enabled);
  const newPassword = String(req.body?.password || '').trim();

  let passwordHash = current.passwordHash || '';
  if (newPassword) {
    if (newPassword.length < 4) {
      res.status(400).json({ ok: false, error: 'Şifre / PIN en az 4 karakter olmalıdır.' });
      return;
    }
    passwordHash = hashPassword(newPassword);
  }

  if (enabled && !passwordHash) {
    res.status(400).json({ ok: false, error: 'Koruma açmak için bir şifre veya PIN belirlemelisiniz.' });
    return;
  }

  db.updatePartial({ security: { enabled, passwordHash } });

  // Invalidate all existing sessions whenever password or lock state changes
  sessions.clear();
  if (enabled) {
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, Date.now() + SESSION_TTL_MS);
    res.setHeader('Set-Cookie', createSessionCookie(req, token));
  }

  res.json({
    ok: true,
    security: { enabled, hasPassword: Boolean(passwordHash) },
  });
});

app.get('/api/backup', (_req, res) => {
  const snapshot = db.getAll();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="openrix-backup-${new Date().toISOString().slice(0, 10)}.json"`
  );
  res.send(JSON.stringify(snapshot, null, 2));
});

app.post('/api/restore', async (req, res) => {
  const incoming = req.body;
  if (!incoming || typeof incoming !== 'object' || !incoming.platforms) {
    res.status(400).json({ ok: false, error: 'Geçersiz OpenRix yedek dosyası.' });
    return;
  }

  const restored = db.replaceAll(incoming);
  await adapters.initialize(restored.platforms);
  obsClient.configure(restored.obsWs);
  subathonEngine.updateConfig(restored.subathon);
  broadcastWs('overlay_config', restored.chatOverlay);
  broadcastWs('alert_config', restored.alertOverlay);
  broadcastWs('goal_config', restored.goalOverlay);
  broadcastWs('poll_config', restored.pollOverlay);
  broadcastWs('counter_update', {
    counters: restored.counters,
    counterOverlay: restored.counterOverlay,
  });
  broadcastWs('labels_update', {
    labels: restored.streamLabels,
    config: restored.labelsOverlay,
  });
  broadcastWs('music_update', {
    queueState: musicQueue.getState(),
    musicOverlay: restored.musicOverlay,
  });
  broadcastWs('viewer_update', {
    counts: viewerPoller.getState(),
    config: restored.viewerOverlay,
  });
  broadcastWs('wheel_config', restored.wheel);
  broadcastWs('tts_config', restored.tts);

  res.json({
    ok: true,
    db: sanitizeDbForClient(),
    statuses: adapters.getStatuses(),
  });
});

// ==================== REST API ROUTES ====================

app.get('/api/network-info', (req, res) => {
  const ifaces = os.networkInterfaces();
  const lanIps: string[] = [];
  for (const entries of Object.values(ifaces)) {
    for (const entry of entries || []) {
      if (entry.family === 'IPv4' && !entry.internal) {
        lanIps.push(entry.address);
      }
    }
  }
  const primaryLanIp = lanIps[0] || '127.0.0.1';
  res.json({
    ok: true,
    port: PORT,
    lanIps,
    primaryLanIp,
    lanDashboardUrl: `http://${primaryLanIp}:${PORT}`,
    lanDockUrl: `http://${primaryLanIp}:${PORT}/dock`,
    lanChatOverlayUrl: `http://${primaryLanIp}:${PORT}/overlay/chat`,
    lanAlertOverlayUrl: `http://${primaryLanIp}:${PORT}/overlay/alerts`,
    currentOrigin: `${req.protocol}://${req.get('host')}`,
    trustProxyEnabled: process.env.TRUST_PROXY === 'true',
    panelLocked: Boolean(db.getAll().security?.enabled && db.getAll().security?.passwordHash),
  });
});

app.get('/api/state', (_req, res) => {
  res.json({
    db: sanitizeDbForClient(),
    statuses: adapters.getStatuses(),
    recentMessages: recentMessages.slice(-25),
    giveaway: giveawayEngine.getState(),
    poll: pollEngine.getState(),
    leaderboard: getLoyaltyLeaderboard(50),
    music: musicQueue.getState(),
    obsStatus: obsClient.getStatus(),
    subathon: subathonEngine.getState(),
    viewerCounts: viewerPoller.getState(),
  });
});

app.put('/api/language', (req, res) => {
  const lang = req.body?.language === 'en' ? 'en' : 'tr';
  const updated = db.updatePartial({ language: lang });
  res.json({ ok: true, language: updated.language });
});

app.put('/api/platforms', async (req, res) => {
  const current = db.getAll().platforms;
  const incoming = req.body || {};
  const merged = {
    kick: {
      ...current.kick,
      ...(incoming.kick || {}),
      clientSecret: unmaskOrKeep(incoming.kick?.clientSecret, current.kick.clientSecret),
      botToken: unmaskOrKeep(incoming.kick?.botToken, current.kick.botToken),
      refreshToken: unmaskOrKeep(incoming.kick?.refreshToken, current.kick.refreshToken),
    },
    twitch: {
      ...current.twitch,
      ...(incoming.twitch || {}),
      clientSecret: unmaskOrKeep(incoming.twitch?.clientSecret, current.twitch.clientSecret),
      oauthToken: unmaskOrKeep(incoming.twitch?.oauthToken, current.twitch.oauthToken),
      refreshToken: unmaskOrKeep(incoming.twitch?.refreshToken, current.twitch.refreshToken),
    },
    youtube: {
      ...current.youtube,
      ...(incoming.youtube || {}),
      apiKey: unmaskOrKeep(incoming.youtube?.apiKey, current.youtube.apiKey),
      clientSecret: unmaskOrKeep(incoming.youtube?.clientSecret, current.youtube.clientSecret),
      oauthToken: unmaskOrKeep(incoming.youtube?.oauthToken, current.youtube.oauthToken),
      refreshToken: unmaskOrKeep(incoming.youtube?.refreshToken, current.youtube.refreshToken),
    },
  };
  const updated = db.updatePartial({ platforms: merged });
  await adapters.initialize(updated.platforms);
  res.json({
    ok: true,
    platforms: sanitizeDbForClient().platforms,
    statuses: adapters.getStatuses(),
  });
});

// ==================== OFFICIAL OAUTH 2.0 (TOS-COMPLIANT) ====================

// 1. Kick Official OAuth 2.1 with PKCE (https://id.kick.com/oauth/authorize)
app.get('/auth/kick/login', (req, res) => {
  const kickCfg = db.getAll().platforms.kick;
  const clientId = (kickCfg.clientId || '').trim();
  if (!clientId) {
    res.status(400).send('Kick Developer Client ID eksik. Lütfen önce panelden Client ID kaydedin.');
    return;
  }

  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  const state = crypto.randomBytes(16).toString('hex');

  pruneExpiringMap(pkceStore, (v) => v.expiresAt);
  pkceStore.set(state, { verifier: codeVerifier, expiresAt: Date.now() + OAUTH_STATE_TTL_MS });

  const redirectUri = `${req.protocol}://${req.get('host')}/auth/kick/callback`;
  const authUrl = new URL('https://id.kick.com/oauth/authorize');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', 'user:read channel:read chat:write events:subscribe moderation:ban');
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  authUrl.searchParams.set('state', state);

  res.redirect(authUrl.toString());
});

app.get('/auth/kick/callback', async (req, res) => {
  const code = String(req.query.code || '');
  const state = String(req.query.state || '');
  const pkceEntry = pkceStore.get(state);
  pkceStore.delete(state);
  const codeVerifier = pkceEntry && Date.now() <= pkceEntry.expiresAt ? pkceEntry.verifier : '';

  const currentPlatforms = db.getAll().platforms;
  const { clientId, clientSecret } = currentPlatforms.kick;

  if (!code || !codeVerifier || !clientId || !clientSecret) {
    res.status(400).send('OAuth 2.0 doğrulaması başarısız (Eksik parametre veya Client Secret).');
    return;
  }

  try {
    const redirectUri = `${req.protocol}://${req.get('host')}/auth/kick/callback`;
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
      code,
    });

    const tokenRes = await fetch('https://id.kick.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      res.status(400).send(`Kick OAuth Token alınamadı: ${errText}`);
      return;
    }

    const tokenData: any = await tokenRes.json();
    const accessToken = tokenData.access_token || '';
    const refreshToken = tokenData.refresh_token || '';

    // Fetch official channel info via Kick Public API v1
    let broadcasterUserId = currentPlatforms.kick.broadcasterUserId;
    let channelSlug = currentPlatforms.kick.channel;
    try {
      const chRes = await fetch('https://api.kick.com/public/v1/channels', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (chRes.ok) {
        const chJson: any = await chRes.json();
        const firstCh = chJson?.data?.[0];
        if (firstCh?.broadcaster_user_id) broadcasterUserId = Number(firstCh.broadcaster_user_id);
        if (firstCh?.slug && !channelSlug) channelSlug = String(firstCh.slug);
      }
    } catch {
      // Ignore optional metadata fetch error
    }

    currentPlatforms.kick = {
      ...currentPlatforms.kick,
      enabled: true,
      channel: channelSlug,
      botToken: accessToken,
      refreshToken,
      broadcasterUserId,
      tokenExpiresAt: Date.now() + Number(tokenData.expires_in || 3600) * 1000,
    };

    const updated = db.updatePartial({ platforms: currentPlatforms });
    await adapters.initialize(updated.platforms);

    res.redirect('/?oauth=kick_success');
  } catch (err: any) {
    res.status(500).send(`Kick OAuth Hatası: ${err?.message || 'Bilinmeyen hata'}`);
  }
});

// 2. Twitch Official OAuth 2.0 (https://id.twitch.tv/oauth2/authorize)
app.get('/auth/twitch/login', (req, res) => {
  const twitchCfg = db.getAll().platforms.twitch;
  const clientId = (twitchCfg.clientId || '').trim();
  if (!clientId) {
    res.status(400).send('Twitch Client ID eksik. Lütfen önce panelden Client ID kaydedin.');
    return;
  }

  const state = crypto.randomBytes(16).toString('hex');
  pruneExpiringMap(twitchStateStore, (exp) => exp);
  twitchStateStore.set(state, Date.now() + OAUTH_STATE_TTL_MS);

  const redirectUri = `${req.protocol}://${req.get('host')}/auth/twitch/callback`;
  const authUrl = new URL('https://id.twitch.tv/oauth2/authorize');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', 'chat:read chat:edit user:read:chat user:write:chat moderator:manage:banned_users');
  authUrl.searchParams.set('state', state);

  res.redirect(authUrl.toString());
});

app.get('/auth/twitch/callback', async (req, res) => {
  const code = String(req.query.code || '');
  const state = String(req.query.state || '');
  const exp = twitchStateStore.get(state);
  twitchStateStore.delete(state);
  const validState = Boolean(exp && Date.now() <= exp);

  const currentPlatforms = db.getAll().platforms;
  const { clientId, clientSecret } = currentPlatforms.twitch;

  if (!code || !validState || !clientId || !clientSecret) {
    res.status(400).send('Twitch OAuth 2.0 doğrulaması başarısız (Geçersiz state veya eksik parametre).');
    return;
  }

  try {
    const redirectUri = `${req.protocol}://${req.get('host')}/auth/twitch/callback`;
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    });

    const tokenRes = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      res.status(400).send(`Twitch OAuth Token alınamadı: ${errText}`);
      return;
    }

    const tokenData: any = await tokenRes.json();
    const accessToken = tokenData.access_token || '';
    const refreshToken = tokenData.refresh_token || '';

    let botUsername = currentPlatforms.twitch.botUsername;
    try {
      const userRes = await fetch('https://api.twitch.tv/helix/users', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Client-Id': clientId,
        },
      });
      if (userRes.ok) {
        const userData: any = await userRes.json();
        const login = userData?.data?.[0]?.login;
        if (login) botUsername = login;
      }
    } catch {
      // Ignore
    }

    currentPlatforms.twitch = {
      ...currentPlatforms.twitch,
      enabled: true,
      botUsername: botUsername || currentPlatforms.twitch.channel,
      oauthToken: `oauth:${accessToken}`,
      refreshToken,
      tokenExpiresAt: Date.now() + Number(tokenData.expires_in || 14400) * 1000,
    };

    const updated = db.updatePartial({ platforms: currentPlatforms });
    await adapters.initialize(updated.platforms);

    res.redirect('/?oauth=twitch_success');
  } catch (err: any) {
    res.status(500).send(`Twitch OAuth Hatası: ${err?.message || 'Bilinmeyen hata'}`);
  }
});

// 3. YouTube Official OAuth 2.0 (https://accounts.google.com/o/oauth2/v2/auth)
app.get('/auth/youtube/login', (req, res) => {
  const ytCfg = db.getAll().platforms.youtube;
  const clientId = (ytCfg.clientId || '').trim();
  if (!clientId) {
    res.status(400).send('YouTube (Google Cloud) Client ID eksik. Lütfen önce panelden Client ID kaydedin.');
    return;
  }

  const state = crypto.randomBytes(16).toString('hex');
  pruneExpiringMap(youtubeStateStore, (exp) => exp);
  youtubeStateStore.set(state, Date.now() + OAUTH_STATE_TTL_MS);

  const redirectUri = `${req.protocol}://${req.get('host')}/auth/youtube/callback`;
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', 'https://www.googleapis.com/auth/youtube.force-ssl');
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');
  authUrl.searchParams.set('state', state);

  res.redirect(authUrl.toString());
});

app.get('/auth/youtube/callback', async (req, res) => {
  const code = String(req.query.code || '');
  const state = String(req.query.state || '');
  const ytExp = youtubeStateStore.get(state);
  youtubeStateStore.delete(state);
  const validState = Boolean(ytExp && Date.now() <= ytExp);

  const currentPlatforms = db.getAll().platforms;
  const { clientId, clientSecret } = currentPlatforms.youtube;

  if (!code || !validState || !clientId || !clientSecret) {
    res.status(400).send('YouTube OAuth 2.0 doğrulaması başarısız (Geçersiz state veya eksik Client Secret).');
    return;
  }

  try {
    const redirectUri = `${req.protocol}://${req.get('host')}/auth/youtube/callback`;
    const body = new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    });

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      res.status(400).send(`YouTube OAuth Token alınamadı: ${errText}`);
      return;
    }

    const tokenData: any = await tokenRes.json();
    const accessToken = tokenData.access_token || '';
    const refreshToken = tokenData.refresh_token || currentPlatforms.youtube.refreshToken || '';

    currentPlatforms.youtube = {
      ...currentPlatforms.youtube,
      enabled: true,
      oauthToken: accessToken,
      refreshToken,
      tokenExpiresAt: Date.now() + Number(tokenData.expires_in || 3600) * 1000,
    };

    const updated = db.updatePartial({ platforms: currentPlatforms });
    await adapters.initialize(updated.platforms);

    res.redirect('/?oauth=youtube_success');
  } catch (err: any) {
    res.status(500).send(`YouTube OAuth Hatası: ${err?.message || 'Bilinmeyen hata'}`);
  }
});

// 4. Official Kick Webhook Receiver (https://api.kick.com/public/v1/events/subscriptions)
app.post('/api/webhooks/kick', async (req, res) => {
  const isSignatureValid = await verifyKickWebhookSignature(req);
  if (!isSignatureValid) {
    res.status(401).json({ ok: false, error: 'Invalid Kick webhook signature' });
    return;
  }

  const eventType = String(req.headers['kick-event-type'] || '');
  const payload = req.body || {};

  if (eventType === 'chat.message.sent') {
    const handled = adapters.handleKickWebhookChat(payload);
    if (!handled && payload.content) {
      const sender = payload.sender || {};
      const msg: ChatMessage = {
        id: payload.message_id || `kick-wh-${Date.now()}`,
        platform: 'kick',
        channel: payload.broadcaster?.username || 'Kick',
        username: (sender.username || 'kick_user').toLowerCase(),
        displayName: sender.username || 'KickUser',
        color: sender.identity?.username_color || '#53fc18',
        message: String(payload.content || ''),
        badges: (sender.identity?.badges || []).map((b: any) => ({
          type: b.type || 'sub',
          label: b.text || b.type || 'BADGE',
        })),
        roles: ['everyone'],
        timestamp: Date.now(),
      };
      await handleIncomingMessage(msg);
    }
  } else if (eventType === 'channel.followed') {
    handleStreamAlert({
      id: `kick-follow-${Date.now()}`,
      platform: 'kick',
      type: 'follower',
      username: payload.follower?.username || 'YeniTakipci',
      timestamp: Date.now(),
    });
  } else if (eventType === 'channel.subscription.new' || eventType === 'channel.subscription.renewal') {
    handleStreamAlert({
      id: `kick-sub-${Date.now()}`,
      platform: 'kick',
      type: 'subscriber',
      username: payload.subscriber?.username || 'YeniAbone',
      timestamp: Date.now(),
    });
  } else if (eventType === 'channel.subscription.gifts') {
    handleStreamAlert({
      id: `kick-gift-${Date.now()}`,
      platform: 'kick',
      type: 'gift',
      username: payload.gifter?.username || 'Anonim',
      amount: Array.isArray(payload.giftees) ? payload.giftees.length : 1,
      timestamp: Date.now(),
    });
  }

  res.status(200).json({ received: true });
});

app.get('/api/kick/lookup/:slug', async (req, res) => {
  const slug = req.params.slug.trim();
  const kickCfg = db.getAll().platforms.kick;
  const token = kickCfg.botToken?.trim().replace(/^Bearer\s+/i, '');

  if (!token) {
    res.status(401).json({
      ok: false,
      error:
        'Kick Resmi API sorgusu için önce Kick ile Resmi OAuth 2.1 girişi yapmanız gerekmektedir.',
    });
    return;
  }

  try {
    const response = await fetch(
      `https://api.kick.com/public/v1/channels?slug=${encodeURIComponent(slug)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      }
    );
    if (!response.ok) {
      res.status(response.status).json({
        ok: false,
        error: `Kick Resmi Public API v1 yanıt vermedi (HTTP ${response.status}).`,
      });
      return;
    }
    const data: any = await response.json();
    const ch = Array.isArray(data?.data) ? data.data[0] : data?.data;
    res.json({
      ok: true,
      broadcasterUserId: ch?.broadcaster_user_id ? String(ch.broadcaster_user_id) : '',
      slug: ch?.slug || slug,
    });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Official API lookup failed' });
  }
});

// Commands CRUD
app.post('/api/commands', (req, res) => {
  const body = req.body as Partial<BotCommand>;
  if (!body.trigger || !body.response) {
    res.status(400).json({ ok: false, error: 'Trigger ve Response zorunludur.' });
    return;
  }
  const trigger = body.trigger.trim().startsWith('!')
    ? body.trigger.trim()
    : `!${body.trigger.trim()}`;

  const cmd: BotCommand = {
    id: sanitizeId(body.id, 'cmd'),
    trigger,
    response: body.response.trim(),
    cooldownSeconds: Number(body.cooldownSeconds ?? 10),
    minRole: body.minRole || 'everyone',
    enabled: body.enabled ?? true,
    platforms: Array.isArray(body.platforms) && body.platforms.length > 0
      ? body.platforms
      : ['kick', 'twitch', 'youtube'],
    usageCount: Number(body.usageCount ?? 0),
  };

  const commands = db.saveCommand(cmd);
  res.json({ ok: true, commands });
});

app.delete('/api/commands/:id', (req, res) => {
  const commands = db.deleteCommand(req.params.id);
  res.json({ ok: true, commands });
});

// Timers CRUD
app.post('/api/timers', (req, res) => {
  const body = req.body as Partial<BotTimer>;
  if (!body.name || !body.message) {
    res.status(400).json({ ok: false, error: 'İsim ve Mesaj zorunludur.' });
    return;
  }
  const timer: BotTimer = {
    id: sanitizeId(body.id, 'timer'),
    name: body.name.trim(),
    message: body.message.trim(),
    intervalMinutes: Math.max(1, Number(body.intervalMinutes ?? 15)),
    minChatLines: Math.max(0, Number(body.minChatLines ?? 2)),
    enabled: body.enabled ?? true,
    platforms: Array.isArray(body.platforms) && body.platforms.length > 0
      ? body.platforms
      : ['kick', 'twitch', 'youtube'],
    lastTriggeredAt: Date.now(),
  };

  const timers = db.saveTimer(timer);
  res.json({ ok: true, timers });
});

app.delete('/api/timers/:id', (req, res) => {
  const timers = db.deleteTimer(req.params.id);
  res.json({ ok: true, timers });
});

app.post('/api/timers/:id/trigger', (req, res) => {
  const timer = db.getTimers().find((t) => t.id === req.params.id);
  if (!timer) {
    res.status(404).json({ ok: false, error: 'Zamanlayıcı bulunamadı.' });
    return;
  }
  timerScheduler.trigger(timer);
  res.json({ ok: true });
});

// Moderation
app.put('/api/moderation', (req, res) => {
  const updated = db.updatePartial({ moderation: req.body });
  res.json({ ok: true, moderation: updated.moderation });
});

// Overlays Config
app.put('/api/overlays/chat', (req, res) => {
  const current = db.getAll().chatOverlay;
  const updated = db.updatePartial({ chatOverlay: { ...current, ...(req.body || {}) } });
  broadcastWs('overlay_config', updated.chatOverlay);
  res.json({ ok: true, chatOverlay: updated.chatOverlay });
});

app.put('/api/overlays/alerts', (req, res) => {
  const current = db.getAll().alertOverlay;
  const safeBody = {
    ...current,
    ...(req.body || {}),
    templates: {
      ...current.templates,
      ...(req.body?.templates || {}),
    },
    customImageUrl: sanitizeMediaUrl(req.body?.customImageUrl ?? current.customImageUrl),
    customSoundUrl: sanitizeMediaUrl(req.body?.customSoundUrl ?? current.customSoundUrl),
  };
  const updated = db.updatePartial({ alertOverlay: safeBody });
  broadcastWs('alert_config', updated.alertOverlay);
  res.json({ ok: true, alertOverlay: updated.alertOverlay });
});

// Simulation & Test Endpoints
app.post('/api/test/message', async (req, res) => {
  const platform: PlatformType = req.body?.platform || 'kick';
  const username: string = req.body?.username || 'TestIzleyici';
  const text: string =
    req.body?.message || 'Selamlar! OpenRix şeffaf OBS chat overlay harika görünüyor 🔥';
  const sendToRealChat: boolean = Boolean(req.body?.sendToRealChat);

  if (sendToRealChat) {
    const sent = await adapters.sendMessageToPlatform(platform, text);
    emitBotChatMessage(platform, text);
    res.json({ ok: sent });
    return;
  }

  const colors: Record<string, string> = {
    kick: '#53fc18',
    twitch: '#9146FF',
    youtube: '#FF0000',
    system: '#00e5ff',
  };

  const badges = Array.isArray(req.body?.badges)
    ? req.body.badges
    : [
        { type: 'subscriber', label: 'SUB' },
        { type: 'vip', label: 'VIP' },
      ];

  const roles = Array.isArray(req.body?.roles)
    ? req.body.roles
    : ['everyone', 'subscriber', 'vip'];

  const simulatedMsg: ChatMessage = {
    id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    platform,
    channel: 'OpenRixDemo',
    username: username.toLowerCase(),
    displayName: username,
    color: req.body?.color || colors[platform] || '#53fc18',
    message: text,
    htmlMessage: formatMessageHtml(text),
    badges,
    roles,
    timestamp: Date.now(),
  };

  await handleIncomingMessage(simulatedMsg);
  res.json({ ok: true, message: simulatedMsg });
});

app.post('/api/test/burst', async (_req, res) => {
  const sampleMessages: Array<{
    platform: PlatformType;
    username: string;
    color: string;
    message: string;
    badges: Array<{ type: string; label: string }>;
  }> = [
    {
      platform: 'kick',
      username: 'EmreKick',
      color: '#53fc18',
      message: 'Selamlar herkese, yayın çok akıcı görünüyor! 🔥',
      badges: [{ type: 'subscriber', label: 'SUB' }],
    },
    {
      platform: 'twitch',
      username: 'ZeynepTV',
      color: '#9146FF',
      message: 'Şeffaf chat overlay teması efsane olmuş 💜',
      badges: [{ type: 'vip', label: 'VIP' }],
    },
    {
      platform: 'kick',
      username: 'ModBerat',
      color: '#00e5ff',
      message: 'Arkadaşlar Discord sunucumuz için !dc yazabilirsiniz',
      badges: [{ type: 'moderator', label: 'MOD' }],
    },
    {
      platform: 'youtube',
      username: 'CanerYT',
      color: '#FF0000',
      message: 'Pop!_OS sunucu üzerinden sıfır gecikmeyle çalışıyor 🚀',
      badges: [{ type: 'subscriber', label: 'MEMBER' }],
    },
    {
      platform: 'kick',
      username: 'KaanGamer',
      color: '#ffd740',
      message: '!sistem',
      badges: [],
    },
    {
      platform: 'kick',
      username: 'YayıncıKral',
      color: '#ff1744',
      message: 'Hoş geldiniz arkadaşlar, iyi seyirler!',
      badges: [{ type: 'broadcaster', label: 'YAYINCI' }],
    },
  ];

  sampleMessages.forEach((item, index) => {
    setTimeout(() => {
      const msg: ChatMessage = {
        id: `burst-${Date.now()}-${index}`,
        platform: item.platform,
        channel: 'OpenRixDemo',
        username: item.username.toLowerCase(),
        displayName: item.username,
        color: item.color,
        message: item.message,
        htmlMessage: item.message,
        badges: item.badges,
        roles: ['everyone'],
        timestamp: Date.now(),
      };
      handleIncomingMessage(msg).catch(() => {});
    }, index * 650);
  });

  res.json({ ok: true, count: sampleMessages.length });
});

app.post('/api/test/alert', (req, res) => {
  const platform: PlatformType = req.body?.platform || 'kick';
  const type: AlertType = req.body?.type || 'subscriber';
  const username: string = req.body?.username || 'YeniDestekci';
  const amount: number = Number(req.body?.amount || 5);

  const alert: StreamAlert = {
    id: `alert-sim-${Date.now()}`,
    platform,
    type,
    username,
    amount,
    timestamp: Date.now(),
  };

  handleStreamAlert(alert);
  res.json({ ok: true, alert });
});

// ==================== GOALS OVERLAY API ====================

app.put('/api/overlays/goals', (req, res) => {
  const updated = db.updatePartial({ goalOverlay: req.body });
  broadcastWs('goal_config', updated.goalOverlay);
  res.json({ ok: true, goalOverlay: updated.goalOverlay });
});

app.post('/api/goals', (req, res) => {
  const state = db.getAll();
  const newGoal: GoalItem = {
    id: `goal-${Date.now()}`,
    title: String(req.body?.title || 'Yeni Hedef').trim(),
    type: req.body?.type || 'custom',
    current: Math.max(0, Number(req.body?.current || 0)),
    target: Math.max(1, Number(req.body?.target || 100)),
    accentColor: String(req.body?.accentColor || '#53fc18'),
    autoIncrement: Boolean(req.body?.autoIncrement),
  };
  state.goalOverlay.goals.push(newGoal);
  state.goalOverlay.activeGoalId = newGoal.id;
  const updated = db.updatePartial({ goalOverlay: state.goalOverlay });
  broadcastWs('goal_config', updated.goalOverlay);
  res.json({ ok: true, goal: newGoal, goalOverlay: updated.goalOverlay });
});

app.delete('/api/goals/:id', (req, res) => {
  const state = db.getAll();
  if (state.goalOverlay.goals.length <= 1) {
    res.status(400).json({ ok: false, error: 'En az 1 hedef kalmalıdır.' });
    return;
  }
  state.goalOverlay.goals = state.goalOverlay.goals.filter((g) => g.id !== req.params.id);
  if (state.goalOverlay.activeGoalId === req.params.id) {
    state.goalOverlay.activeGoalId = state.goalOverlay.goals[0].id;
  }
  const updated = db.updatePartial({ goalOverlay: state.goalOverlay });
  broadcastWs('goal_config', updated.goalOverlay);
  res.json({ ok: true, goalOverlay: updated.goalOverlay });
});

app.post('/api/goals/:id/adjust', (req, res) => {
  const state = db.getAll();
  const goal = state.goalOverlay.goals.find((g) => g.id === req.params.id);
  if (!goal) {
    res.status(404).json({ ok: false, error: 'Hedef bulunamadı.' });
    return;
  }

  if (typeof req.body?.current === 'number') {
    goal.current = Math.max(0, req.body.current);
  } else {
    const delta = Number(req.body?.delta || 0);
    goal.current = Math.max(0, Number(goal.current || 0) + delta);
  }

  const updated = db.updatePartial({ goalOverlay: state.goalOverlay });
  broadcastWs('goal_config', updated.goalOverlay);
  res.json({ ok: true, goalOverlay: updated.goalOverlay });
});

// ==================== GIVEAWAY API ====================

app.get('/api/giveaway', (_req, res) => {
  res.json({ ok: true, giveaway: giveawayEngine.getState() });
});

app.post('/api/giveaway/start', async (req, res) => {
  const gw = giveawayEngine.start({
    title: req.body?.title,
    keyword: req.body?.keyword,
    subscriberMultiplier: req.body?.subscriberMultiplier,
  });
  broadcastWs('giveaway_update', gw);
  const announce = `🎁 ÇEKİLİŞ BAŞLADI: ${gw.title}! Katılmak için sohbete ${gw.keyword} yazın!`;
  await adapters.broadcastMessage(['kick', 'twitch', 'youtube'], announce);
  emitBotChatMessage('kick', announce);
  res.json({ ok: true, giveaway: gw });
});

app.post('/api/giveaway/stop', (_req, res) => {
  const gw = giveawayEngine.stop();
  broadcastWs('giveaway_update', gw);
  res.json({ ok: true, giveaway: gw });
});

app.post('/api/giveaway/draw', async (_req, res) => {
  const winner = giveawayEngine.drawWinner();
  const gw = giveawayEngine.getState();
  if (!winner) {
    res.status(400).json({ ok: false, error: 'Çekilişte henüz katılımcı yok.' });
    return;
  }
  broadcastWs('giveaway_update', gw);
  const announce = `🏆 TEBRİKLER @${winner.displayName}! "${gw.title}" çekilişinin kazananı oldu! 🎉`;
  await adapters.broadcastMessage(['kick', 'twitch', 'youtube'], announce);
  emitBotChatMessage(winner.platform, announce);
  res.json({ ok: true, winner, giveaway: gw });
});

app.post('/api/giveaway/reset', (_req, res) => {
  const gw = giveawayEngine.reset();
  broadcastWs('giveaway_update', gw);
  res.json({ ok: true, giveaway: gw });
});

// ==================== LIVE POLL API ====================

app.get('/api/poll', (_req, res) => {
  res.json({ ok: true, poll: pollEngine.getState() });
});

app.put('/api/overlays/poll', (req, res) => {
  const updated = db.updatePartial({ pollOverlay: req.body });
  broadcastWs('poll_config', updated.pollOverlay);
  res.json({ ok: true, pollOverlay: updated.pollOverlay });
});

app.post('/api/poll/start', async (req, res) => {
  const question = String(req.body?.question || '').trim();
  const options = Array.isArray(req.body?.options) ? req.body.options : [];
  const durationSeconds = Math.max(0, Number(req.body?.durationSeconds || 0));

  if (!question || options.filter((o: string) => String(o).trim()).length < 2) {
    res.status(400).json({ ok: false, error: 'Soru ve en az 2 seçenek gereklidir.' });
    return;
  }

  const poll = pollEngine.start(question, options, durationSeconds);
  broadcastWs('poll_update', poll);
  const optsSummary = poll.options.map((o) => `!${o.id} ${o.label}`).join(' | ');
  const announce = `📊 ANKET BAŞLADI: ${poll.question} — Oy vermek için yazın: ${optsSummary}`;
  await adapters.broadcastMessage(['kick', 'twitch', 'youtube'], announce);
  emitBotChatMessage('kick', announce);
  res.json({ ok: true, poll });
});

app.post('/api/poll/stop', (_req, res) => {
  const poll = pollEngine.stop();
  broadcastWs('poll_update', poll);
  res.json({ ok: true, poll });
});

app.post('/api/poll/reset', (_req, res) => {
  const poll = pollEngine.reset();
  broadcastWs('poll_update', poll);
  res.json({ ok: true, poll });
});

// ==================== TTS API ====================

app.put('/api/tts', (req, res) => {
  const updated = db.updatePartial({ tts: req.body });
  broadcastWs('tts_config', updated.tts);
  res.json({ ok: true, tts: updated.tts });
});

app.post('/api/test/tts', (req, res) => {
  const ttsCfg = db.getAll().tts;
  const text = String(req.body?.text || 'Merhaba! OpenRix yerel sesli okuma testi başarıyla çalışıyor.').trim();
  const payload: TtsPayload = {
    id: `tts-test-${Date.now()}`,
    username: String(req.body?.username || 'OpenRix'),
    text,
    lang: ttsCfg.lang || 'tr-TR',
    rate: ttsCfg.rate || 1.0,
    volume: ttsCfg.volume ?? 85,
    timestamp: Date.now(),
  };
  broadcastWs('tts_speak', payload);
  res.json({ ok: true, payload });
});

app.post('/api/test/clear', (_req, res) => {
  recentMessages.length = 0;
  broadcastWs('clear_chat', {});
  res.json({ ok: true });
});

// ==================== COUNTERS API ====================

app.get('/api/counters', (_req, res) => {
  const state = db.getAll();
  res.json({ ok: true, counters: state.counters, counterOverlay: state.counterOverlay });
});

app.post('/api/counters', (req, res) => {
  const state = db.getAll();
  const rawCmd = String(req.body?.command || '').trim();
  const name = String(req.body?.name || '').trim();
  if (!name || !rawCmd) {
    res.status(400).json({ ok: false, error: 'Sayaç adı ve komut zorunludur.' });
    return;
  }
  const command = rawCmd.startsWith('!') ? rawCmd.toLowerCase() : `!${rawCmd.toLowerCase()}`;
  const counter: StreamCounter = {
    id: sanitizeId(req.body?.id, 'cnt'),
    name,
    command,
    value: Math.max(0, Number(req.body?.value || 0)),
    accentColor: String(req.body?.accentColor || '#53fc18'),
  };
  const idx = state.counters.findIndex((c) => c.id === counter.id);
  if (idx >= 0) state.counters[idx] = counter;
  else state.counters.push(counter);

  const updated = db.updatePartial({ counters: state.counters });
  broadcastWs('counter_update', {
    counters: updated.counters,
    counterOverlay: updated.counterOverlay,
  });
  res.json({ ok: true, counters: updated.counters });
});

app.delete('/api/counters/:id', (req, res) => {
  const state = db.getAll();
  state.counters = state.counters.filter((c) => c.id !== req.params.id);
  if (state.counterOverlay.activeCounterId === req.params.id) {
    state.counterOverlay.activeCounterId = state.counters[0]?.id || '';
  }
  const updated = db.updatePartial({
    counters: state.counters,
    counterOverlay: state.counterOverlay,
  });
  broadcastWs('counter_update', {
    counters: updated.counters,
    counterOverlay: updated.counterOverlay,
  });
  res.json({ ok: true, counters: updated.counters });
});

app.post('/api/counters/:id/adjust', (req, res) => {
  const state = db.getAll();
  const counter = state.counters.find((c) => c.id === req.params.id);
  if (!counter) {
    res.status(404).json({ ok: false, error: 'Sayaç bulunamadı.' });
    return;
  }
  if (typeof req.body?.value === 'number') {
    counter.value = Math.max(0, req.body.value);
  } else {
    counter.value = Math.max(0, counter.value + Number(req.body?.delta || 0));
  }
  const updated = db.updatePartial({ counters: state.counters });
  broadcastWs('counter_update', {
    counters: updated.counters,
    counterOverlay: updated.counterOverlay,
  });
  res.json({ ok: true, counters: updated.counters });
});

app.put('/api/overlays/counters', (req, res) => {
  const updated = db.updatePartial({ counterOverlay: req.body });
  broadcastWs('counter_update', {
    counters: updated.counters,
    counterOverlay: updated.counterOverlay,
  });
  res.json({ ok: true, counterOverlay: updated.counterOverlay });
});

// ==================== LOYALTY POINTS API ====================

app.get('/api/loyalty', (_req, res) => {
  const state = db.getAll();
  res.json({
    ok: true,
    loyalty: state.loyalty,
    leaderboard: getLoyaltyLeaderboard(50),
  });
});

app.put('/api/loyalty/config', (req, res) => {
  const updated = db.updatePartial({ loyalty: req.body });
  res.json({ ok: true, loyalty: updated.loyalty });
});

app.post('/api/loyalty/adjust', (req, res) => {
  const state = db.getAll();
  const username = String(req.body?.username || '').trim().replace(/^@/, '').toLowerCase();
  const delta = Math.round(Number(req.body?.delta || 0));
  if (!username) {
    res.status(400).json({ ok: false, error: 'Kullanıcı adı gereklidir.' });
    return;
  }
  if (!state.loyaltyUsers[username]) {
    state.loyaltyUsers[username] = {
      username,
      displayName: username,
      platform: 'kick',
      points: 0,
      messages: 0,
    };
  }
  state.loyaltyUsers[username].points = Math.max(
    0,
    (state.loyaltyUsers[username].points || 0) + delta
  );
  db.updatePartial({ loyaltyUsers: state.loyaltyUsers });
  const leaderboard = getLoyaltyLeaderboard(50);
  broadcastWs('loyalty_update', leaderboard);
  res.json({ ok: true, leaderboard });
});

app.post('/api/loyalty/reset', (_req, res) => {
  db.updatePartial({ loyaltyUsers: {} });
  broadcastWs('loyalty_update', []);
  res.json({ ok: true, leaderboard: [] });
});

// ==================== ACTIVITY FEED & LABELS API ====================

app.get('/api/activity', (_req, res) => {
  const state = db.getAll();
  res.json({
    ok: true,
    activityFeed: state.activityFeed,
    streamLabels: state.streamLabels,
    labelsOverlay: state.labelsOverlay,
  });
});

app.delete('/api/activity', (_req, res) => {
  db.updatePartial({ activityFeed: [] });
  broadcastWs('activity_update', []);
  res.json({ ok: true });
});

app.put('/api/overlays/labels', (req, res) => {
  const updated = db.updatePartial({ labelsOverlay: req.body });
  broadcastWs('labels_update', {
    labels: updated.streamLabels,
    config: updated.labelsOverlay,
  });
  res.json({ ok: true, labelsOverlay: updated.labelsOverlay });
});

// ==================== POINT REWARDS API ====================

app.get('/api/rewards', (_req, res) => {
  res.json({ ok: true, rewards: db.getAll().rewards });
});

app.post('/api/rewards', (req, res) => {
  const state = db.getAll();
  const name = String(req.body?.name || '').trim();
  const command = String(req.body?.command || '').trim().replace(/^!/, '').toLowerCase();
  if (!name || !command) {
    res.status(400).json({ ok: false, error: 'Ödül adı ve komut zorunludur.' });
    return;
  }
  const item: RewardItem = {
    id: sanitizeId(req.body?.id, 'rew'),
    name,
    command,
    cost: Math.max(0, Number(req.body?.cost ?? 50)),
    imageUrl: sanitizeMediaUrl(req.body?.imageUrl),
    soundUrl: sanitizeMediaUrl(req.body?.soundUrl),
    durationSeconds: Math.max(2, Math.min(20, Number(req.body?.durationSeconds || 5))),
    obsScene: String(req.body?.obsScene || '').trim(),
    enabled: req.body?.enabled !== false,
  };
  const idx = state.rewards.findIndex((r) => r.id === item.id);
  if (idx >= 0) state.rewards[idx] = item;
  else state.rewards.push(item);

  const updated = db.updatePartial({ rewards: state.rewards });
  res.json({ ok: true, rewards: updated.rewards });
});

app.delete('/api/rewards/:id', (req, res) => {
  const state = db.getAll();
  state.rewards = state.rewards.filter((r) => r.id !== req.params.id);
  const updated = db.updatePartial({ rewards: state.rewards });
  res.json({ ok: true, rewards: updated.rewards });
});

app.post('/api/rewards/:id/test', (req, res) => {
  const rew = db.getAll().rewards.find((r) => r.id === req.params.id);
  if (!rew) {
    res.status(404).json({ ok: false, error: 'Ödül bulunamadı.' });
    return;
  }
  broadcastWs('reward_redeemed', {
    id: `rew-test-${Date.now()}`,
    platform: 'kick',
    username: 'TestIzleyici',
    rewardName: rew.name,
    cost: rew.cost,
    imageUrl: rew.imageUrl,
    soundUrl: rew.soundUrl,
    durationSeconds: rew.durationSeconds || 5,
    timestamp: Date.now(),
  });
  res.json({ ok: true });
});

// ==================== SONG REQUEST / MUSIC API ====================

app.get('/api/music', (_req, res) => {
  const state = db.getAll();
  res.json({
    ok: true,
    music: musicQueue.getState(),
    musicConfig: state.musicConfig,
    musicOverlay: state.musicOverlay,
  });
});

app.put('/api/music/config', (req, res) => {
  const updated = db.updatePartial({ musicConfig: req.body });
  res.json({ ok: true, musicConfig: updated.musicConfig });
});

app.put('/api/overlays/music', (req, res) => {
  const updated = db.updatePartial({ musicOverlay: req.body });
  broadcastWs('music_update', {
    queueState: musicQueue.getState(),
    musicOverlay: updated.musicOverlay,
  });
  res.json({ ok: true, musicOverlay: updated.musicOverlay });
});

app.post('/api/music/add', async (req, res) => {
  const state = db.getAll();
  const input = String(req.body?.url || req.body?.videoId || '').trim();
  const requestedBy = String(req.body?.requestedBy || 'Yayıncı').trim();
  const result = await musicQueue.addTrack(input, requestedBy, 'system', state.musicConfig);
  if (!result.ok) {
    res.status(400).json(result);
    return;
  }
  const queueState = musicQueue.getState();
  broadcastWs('music_update', { queueState, musicOverlay: state.musicOverlay });
  res.json({ ok: true, track: result.track, music: queueState });
});

app.post('/api/music/skip', (_req, res) => {
  const queueState = musicQueue.skip();
  broadcastWs('music_update', { queueState, musicOverlay: db.getAll().musicOverlay });
  res.json({ ok: true, music: queueState });
});

app.delete('/api/music/:id', (req, res) => {
  const queueState = musicQueue.remove(req.params.id);
  broadcastWs('music_update', { queueState, musicOverlay: db.getAll().musicOverlay });
  res.json({ ok: true, music: queueState });
});

app.post('/api/music/clear', (_req, res) => {
  const queueState = musicQueue.clear();
  broadcastWs('music_update', { queueState, musicOverlay: db.getAll().musicOverlay });
  res.json({ ok: true, music: queueState });
});

// ==================== OBS STUDIO WEBSOCKET v5 API ====================

app.get('/api/obs/status', (_req, res) => {
  res.json({ ok: true, status: obsClient.getStatus(), config: sanitizeDbForClient().obsWs });
});

app.put('/api/obs/config', (req, res) => {
  const current = db.getAll().obsWs;
  const merged = {
    ...current,
    ...(req.body || {}),
    password: unmaskOrKeep(req.body?.password, current.password),
  };
  const updated = db.updatePartial({ obsWs: merged });
  obsClient.configure(updated.obsWs);
  res.json({ ok: true, obsWs: sanitizeDbForClient().obsWs, status: obsClient.getStatus() });
});

app.post('/api/obs/scene', async (req, res) => {
  const sceneName = String(req.body?.sceneName || '').trim();
  if (!sceneName) {
    res.status(400).json({ ok: false, error: 'Sahne adı gereklidir.' });
    return;
  }
  const ok = await obsClient.setScene(sceneName);
  res.json({ ok, status: obsClient.getStatus() });
});

app.post('/api/obs/source', async (req, res) => {
  const sceneName = String(req.body?.sceneName || '').trim();
  const sourceName = String(req.body?.sourceName || '').trim();
  const visible = Boolean(req.body?.visible);
  if (!sourceName) {
    res.status(400).json({ ok: false, error: 'Kaynak adı gereklidir.' });
    return;
  }
  const ok = await obsClient.setSourceVisible(sceneName, sourceName, visible);
  res.json({ ok, status: obsClient.getStatus() });
});

// ==================== LOCAL MEDIA UPLOAD & DONATION MEDIA RULES ====================

const ALLOWED_MEDIA_EXTS = new Set([
  '.mp4', '.webm', '.gif', '.png', '.jpg', '.jpeg', '.webp', '.mp3', '.wav', '.ogg',
]);

function matchesMediaMagicBytes(ext: string, buf: Buffer): boolean {
  if (buf.length < 4) return false;
  if (ext === '.gif') {
    const h = buf.subarray(0, 6).toString('ascii');
    return h === 'GIF87a' || h === 'GIF89a';
  }
  if (ext === '.png') {
    return buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === '.webp') {
    return buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  if (ext === '.mp4') {
    return buf.length >= 8 && buf.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  if (ext === '.webm') {
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  if (ext === '.mp3') {
    const id3 = buf.subarray(0, 3).toString('ascii') === 'ID3';
    const frameSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
    return id3 || frameSync;
  }
  if (ext === '.wav') {
    return buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WAVE';
  }
  if (ext === '.ogg') {
    return buf.subarray(0, 4).toString('ascii') === 'OggS';
  }
  return false;
}

app.get('/api/media', (_req, res) => {
  try {
    const files = fs
      .readdirSync(mediaDir)
      .filter((f) => ALLOWED_MEDIA_EXTS.has(path.extname(f).toLowerCase()))
      .map((f) => ({ filename: f, url: `/media/${encodeURIComponent(f)}` }));
    res.json({ ok: true, files });
  } catch {
    res.json({ ok: true, files: [] });
  }
});

app.post('/api/media/upload', (req, res) => {
  const rawName = String(req.body?.filename || '').trim();
  const dataBase64 = String(req.body?.dataBase64 || '').trim();
  if (!rawName || !dataBase64) {
    res.status(400).json({ ok: false, error: 'Dosya adı ve içeriği zorunludur.' });
    return;
  }

  const ext = path.extname(rawName).toLowerCase();
  if (!ALLOWED_MEDIA_EXTS.has(ext)) {
    res.status(400).json({
      ok: false,
      error: 'Desteklenmeyen dosya türü. İzin verilenler: mp4, webm, gif, png, jpg, webp, mp3, wav, ogg',
    });
    return;
  }

  const base = path
    .basename(rawName, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40) || 'media';
  const safeFilename = `${Date.now()}-${base}${ext}`;
  const cleanB64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
  const buf = Buffer.from(cleanB64, 'base64');

  if (buf.length > 25 * 1024 * 1024) {
    res.status(413).json({ ok: false, error: 'Dosya boyutu 25 MB sınırını aşıyor.' });
    return;
  }

  if (!matchesMediaMagicBytes(ext, buf)) {
    res.status(400).json({ ok: false, error: 'Dosya içeriği uzantısıyla eşleşmiyor (geçersiz medya dosyası).' });
    return;
  }

  // Enforce media library quota (max 100 files / 500 MB total)
  try {
    const existingFiles = fs.readdirSync(mediaDir);
    if (existingFiles.length >= 100) {
      res.status(413).json({ ok: false, error: 'Medya kütüphanesi dolu (maks. 100 dosya). Eski dosyaları silin.' });
      return;
    }
    const totalBytes = existingFiles.reduce((sum, f) => {
      try { return sum + fs.statSync(path.join(mediaDir, f)).size; } catch { return sum; }
    }, 0);
    if (totalBytes + buf.length > 500 * 1024 * 1024) {
      res.status(413).json({ ok: false, error: 'Medya kütüphanesi 500 MB toplam kota sınırına ulaştı.' });
      return;
    }
  } catch {
    // Ignore quota stat error
  }

  fs.writeFileSync(path.join(mediaDir, safeFilename), buf);
  res.json({
    ok: true,
    filename: safeFilename,
    url: `/media/${encodeURIComponent(safeFilename)}`,
  });
});

app.delete('/api/media/:filename', (req, res) => {
  const safe = path.basename(req.params.filename);
  const full = path.join(mediaDir, safe);
  if (fs.existsSync(full)) {
    fs.unlinkSync(full);
  }
  res.json({ ok: true });
});

app.get('/api/media-rules', (_req, res) => {
  const state = db.getAll();
  res.json({
    ok: true,
    mediaRules: state.mediaRules,
    donationWebhook: state.donationWebhook,
  });
});

app.post('/api/media-rules', (req, res) => {
  const state = db.getAll();
  const name = String(req.body?.name || '').trim();
  if (!name) {
    res.status(400).json({ ok: false, error: 'Kural adı zorunludur.' });
    return;
  }

  const rule: MediaTriggerRule = {
    id: sanitizeId(req.body?.id, 'rule'),
    name,
    enabled: req.body?.enabled !== false,
    eventType: req.body?.eventType || 'tip',
    matchMode: req.body?.matchMode === 'exact' ? 'exact' : 'min',
    amount: Math.max(0, Number(req.body?.amount ?? 50)),
    mediaType:
      req.body?.mediaType === 'video' || req.body?.mediaType === 'audio_only'
        ? req.body.mediaType
        : 'image',
    mediaUrl: sanitizeMediaUrl(req.body?.mediaUrl),
    soundUrl: sanitizeMediaUrl(req.body?.soundUrl),
    volume: Math.max(0, Math.min(100, Number(req.body?.volume ?? 85))),
    durationSeconds: Math.max(1, Math.min(30, Number(req.body?.durationSeconds || 5))),
    fullscreen: Boolean(req.body?.fullscreen),
    shake: Boolean(req.body?.shake),
    hideText: Boolean(req.body?.hideText),
    obsScene: String(req.body?.obsScene || '').trim(),
  };

  const idx = state.mediaRules.findIndex((r) => r.id === rule.id);
  if (idx >= 0) state.mediaRules[idx] = rule;
  else state.mediaRules.push(rule);

  const updated = db.updatePartial({ mediaRules: state.mediaRules });
  res.json({ ok: true, mediaRules: updated.mediaRules });
});

app.delete('/api/media-rules/:id', (req, res) => {
  const state = db.getAll();
  state.mediaRules = state.mediaRules.filter((r) => r.id !== req.params.id);
  const updated = db.updatePartial({ mediaRules: state.mediaRules });
  res.json({ ok: true, mediaRules: updated.mediaRules });
});

app.post('/api/media-rules/:id/test', (req, res) => {
  const rule = db.getAll().mediaRules.find((r) => r.id === req.params.id);
  if (!rule) {
    res.status(404).json({ ok: false, error: 'Medya kuralı bulunamadı.' });
    return;
  }
  const type: AlertType = rule.eventType === 'any' ? 'tip' : rule.eventType;
  broadcastWs('stream_alert', {
    id: `rule-test-${Date.now()}`,
    platform: 'kick',
    type,
    username: 'TestBagisci',
    amount: rule.amount || 66,
    message: `${rule.name} testi!`,
    timestamp: Date.now(),
    mediaRule: rule,
  });
  res.json({ ok: true });
});

app.put('/api/webhooks/donation/config', (req, res) => {
  const current = db.getAll().donationWebhook;
  const updated = db.updatePartial({
    donationWebhook: {
      enabled: Boolean(req.body?.enabled),
      secret: String(req.body?.secret || current.secret || crypto.randomBytes(12).toString('hex')).trim(),
    },
  });
  res.json({ ok: true, donationWebhook: updated.donationWebhook });
});

app.post('/api/webhooks/donation', (req, res) => {
  const cfg = db.getAll().donationWebhook;
  if (!cfg?.enabled) {
    res.status(403).json({ ok: false, error: 'Bağış webhook kapalı.' });
    return;
  }

  const providedSecret = String(
    req.headers['x-webhook-secret'] ||
      req.body?.secret ||
      ''
  ).trim();

  if (!cfg.secret || !timingSafeCompare(providedSecret, cfg.secret)) {
    res.status(401).json({ ok: false, error: 'Geçersiz bağış webhook anahtarı.' });
    return;
  }

  const body = req.body || {};
  const username = String(
    body.username || body.from || body.name || body.donator || 'AnonimBagisci'
  ).trim();
  const amount = Math.max(0, Number(body.amount ?? body.price ?? body.total ?? 1));
  const message = String(body.message || body.comment || '').trim();
  const platform: PlatformType =
    body.platform === 'kick' || body.platform === 'twitch' || body.platform === 'youtube'
      ? body.platform
      : 'system';

  const alert: StreamAlert = {
    id: `don-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    platform,
    type: 'tip',
    username,
    amount,
    message,
    timestamp: Date.now(),
  };

  handleStreamAlert(alert);
  res.json({ ok: true, alert });
});

// ==================== DISCORD, SUBATHON, WHEEL, VIEWERS API ====================

app.put('/api/discord/config', (req, res) => {
  const updated = db.updatePartial({ discord: req.body });
  res.json({ ok: true, discord: updated.discord });
});

app.post('/api/discord/announce', async (req, res) => {
  const cfg = db.getAll().discord;
  const result = await sendDiscordLiveAnnouncement(cfg, req.body?.title);
  if (!result.ok) {
    res.status(400).json(result);
    return;
  }
  res.json({ ok: true });
});

app.get('/api/subathon', (_req, res) => {
  res.json({ ok: true, subathon: subathonEngine.getState() });
});

app.put('/api/subathon/config', (req, res) => {
  const next = subathonEngine.updateConfig(req.body || {});
  res.json({ ok: true, subathon: next });
});

app.post('/api/subathon/start', (_req, res) => {
  res.json({ ok: true, subathon: subathonEngine.start() });
});

app.post('/api/subathon/pause', (_req, res) => {
  res.json({ ok: true, subathon: subathonEngine.pause() });
});

app.post('/api/subathon/add', (req, res) => {
  const seconds = Number(req.body?.seconds || 0);
  const reason = String(req.body?.reason || 'Manuel');
  res.json({ ok: true, subathon: subathonEngine.addSeconds(seconds, reason) });
});

app.post('/api/subathon/reset', (req, res) => {
  const seconds = Number(req.body?.seconds ?? 3600);
  res.json({ ok: true, subathon: subathonEngine.reset(seconds) });
});

app.get('/api/wheel', (_req, res) => {
  res.json({ ok: true, wheel: db.getAll().wheel });
});

app.put('/api/wheel/config', (req, res) => {
  const updated = db.updatePartial({ wheel: req.body });
  broadcastWs('wheel_config', updated.wheel);
  res.json({ ok: true, wheel: updated.wheel });
});

app.post('/api/wheel/spin', (req, res) => {
  const by = String(req.body?.triggeredBy || 'Yayıncı');
  const result = triggerWheelSpin(by);
  if (!result) {
    res.status(400).json({ ok: false, error: 'Çarkıfelek pasif veya en az 2 dilim gerekli.' });
    return;
  }
  res.json({ ok: true, ...result });
});

app.get('/api/viewers', (_req, res) => {
  res.json({
    ok: true,
    counts: viewerPoller.getState(),
    config: db.getAll().viewerOverlay,
  });
});

app.put('/api/overlays/viewers', (req, res) => {
  const updated = db.updatePartial({ viewerOverlay: req.body });
  broadcastWs('viewer_update', {
    counts: viewerPoller.getState(),
    config: updated.viewerOverlay,
  });
  res.json({ ok: true, viewerOverlay: updated.viewerOverlay });
});

app.post('/api/test/viewers', (req, res) => {
  const counts = viewerPoller.setManual(
    Number(req.body?.kick ?? 120),
    Number(req.body?.twitch ?? 85),
    Number(req.body?.youtube ?? 45)
  );
  res.json({ ok: true, counts });
});

// ==================== UX & QOL: PRESETS, PANIC MUTE, OBS EXPORT ====================

const THEME_PRESETS: Record<
  string,
  {
    theme: 'glass' | 'neon' | 'minimal' | 'boxed';
    accent: string;
    bg: string;
    opacity: number;
    text: string;
    font: string;
  }
> = {
  kick_neon:     { theme: 'neon',  accent: '#53fc18', bg: '#080c0a', opacity: 88, text: '#ffffff', font: 'Space Grotesk' },
  twitch_cyber:  { theme: 'neon',  accent: '#9146FF', bg: '#0d0917', opacity: 88, text: '#f5f3ff', font: 'Poppins' },
  youtube_clean: { theme: 'boxed', accent: '#ff3b3b', bg: '#141418', opacity: 92, text: '#ffffff', font: 'Montserrat' },
  modern_glass:  { theme: 'glass', accent: '#00e5ff', bg: '#0d1119', opacity: 76, text: '#f4f6fb', font: 'Inter' },
  pastel_pink:   { theme: 'glass', accent: '#ff6ec7', bg: '#18101c', opacity: 80, text: '#fff5fb', font: 'Rubik' },
};

app.post('/api/presets/theme', (req, res) => {
  const key = String(req.body?.preset || 'modern_glass');
  const p = THEME_PRESETS[key];
  if (!p) {
    res.status(400).json({ ok: false, error: 'Geçersiz tema paketi.' });
    return;
  }

  const state = db.getAll();
  const chatOverlay = { ...state.chatOverlay, theme: p.theme, fontFamily: p.font, backgroundColor: p.bg, backgroundOpacity: p.opacity, textColor: p.text };
  const alertOverlay = { ...state.alertOverlay, theme: p.theme, fontFamily: p.font, backgroundColor: p.bg, backgroundOpacity: p.opacity, textColor: p.text, accentColor: p.accent };
  const goalOverlay = {
    ...state.goalOverlay,
    theme: p.theme,
    fontFamily: p.font,
    backgroundColor: p.bg,
    backgroundOpacity: p.opacity,
    textColor: p.text,
    goals: state.goalOverlay.goals.map((g) => ({ ...g, accentColor: p.accent })),
  };
  const pollOverlay = { ...state.pollOverlay, theme: p.theme, fontFamily: p.font, backgroundColor: p.bg, backgroundOpacity: p.opacity, textColor: p.text, accentColor: p.accent };
  const counterOverlay = { ...state.counterOverlay, theme: p.theme, fontFamily: p.font, backgroundColor: p.bg, backgroundOpacity: p.opacity, textColor: p.text };
  const labelsOverlay = { ...state.labelsOverlay, theme: p.theme, fontFamily: p.font, backgroundColor: p.bg, backgroundOpacity: p.opacity, textColor: p.text, accentColor: p.accent };
  const musicOverlay = { ...state.musicOverlay, theme: p.theme, fontFamily: p.font, backgroundColor: p.bg, backgroundOpacity: p.opacity, textColor: p.text, accentColor: p.accent };
  const viewerOverlay = { ...state.viewerOverlay, theme: p.theme, accentColor: p.accent };
  const subathon = subathonEngine.updateConfig({ theme: p.theme, accentColor: p.accent });

  const updated = db.updatePartial({
    chatOverlay,
    alertOverlay,
    goalOverlay,
    pollOverlay,
    counterOverlay,
    labelsOverlay,
    musicOverlay,
    viewerOverlay,
    subathon,
  });

  broadcastWs('overlay_config', updated.chatOverlay);
  broadcastWs('alert_config', updated.alertOverlay);
  broadcastWs('goal_config', updated.goalOverlay);
  broadcastWs('poll_config', updated.pollOverlay);
  broadcastWs('counter_update', { counters: updated.counters, counterOverlay: updated.counterOverlay });
  broadcastWs('labels_update', { labels: updated.streamLabels, config: updated.labelsOverlay });
  broadcastWs('music_update', { queueState: musicQueue.getState(), musicOverlay: updated.musicOverlay });
  broadcastWs('viewer_update', { counts: viewerPoller.getState(), config: updated.viewerOverlay });

  res.json({ ok: true, preset: key, db: sanitizeDbForClient() });
});

app.post('/api/panic/mute', (_req, res) => {
  broadcastWs('panic_mute', { timestamp: Date.now() });
  res.json({ ok: true });
});

app.get('/api/obs/export-collection', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const items = [
    { name: 'OpenRix - Chat',     url: `${baseUrl}/overlay/chat`,     width: 460, height: 700, x: 20,   y: 340 },
    { name: 'OpenRix - Alerts',   url: `${baseUrl}/overlay/alerts`,   width: 600, height: 350, x: 660,  y: 80  },
    { name: 'OpenRix - Goals',    url: `${baseUrl}/overlay/goals`,    width: 560, height: 140, x: 680,  y: 920 },
    { name: 'OpenRix - Poll',     url: `${baseUrl}/overlay/poll`,     width: 500, height: 380, x: 1380, y: 320 },
    { name: 'OpenRix - Counters', url: `${baseUrl}/overlay/counters`, width: 320, height: 100, x: 1580, y: 20  },
    { name: 'OpenRix - Labels',   url: `${baseUrl}/overlay/labels`,   width: 900, height: 80,  x: 510,  y: 10  },
    { name: 'OpenRix - Music',    url: `${baseUrl}/overlay/music`,    width: 460, height: 110, x: 20,   y: 20  },
    { name: 'OpenRix - Subathon', url: `${baseUrl}/overlay/timer`,    width: 380, height: 130, x: 1520, y: 140 },
    { name: 'OpenRix - Wheel',    url: `${baseUrl}/overlay/wheel`,    width: 420, height: 450, x: 750,  y: 315 },
    { name: 'OpenRix - Viewers',  url: `${baseUrl}/overlay/viewers`,  width: 380, height: 80,  x: 1520, y: 980 },
  ];

  const sources = items.map((it) => ({
    id: 'browser_source',
    versioned_id: 'browser_source',
    name: it.name,
    settings: {
      url: it.url,
      width: it.width,
      height: it.height,
      reroute_audio: it.name.includes('Alerts'),
      shutdown: false,
      restart_when_active: false,
    },
  }));

  const sceneItems = items.map((it, idx) => ({
    name: it.name,
    id: idx + 1,
    visible: true,
    pos: { x: it.x, y: it.y },
    scale: { x: 1.0, y: 1.0 },
  }));

  const collection = {
    name: 'OpenRix Overlays',
    current_scene: 'OpenRix Overlays',
    current_program_scene: 'OpenRix Overlays',
    scene_order: [{ name: 'OpenRix Overlays' }],
    sources: [
      ...sources,
      {
        id: 'scene',
        versioned_id: 'scene',
        name: 'OpenRix Overlays',
        settings: {
          id_counter: items.length,
          items: sceneItems,
        },
      },
    ],
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="openrix-obs-scenes.json"');
  res.send(JSON.stringify(collection, null, 2));
});

// Clean Page Routes for OBS Browser Sources & Live Dock
app.get('/dock', (_req, res) => {
  res.sendFile(path.join(publicDir, 'dock.html'));
});
app.get('/overlay/chat', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-chat.html'));
});

app.get('/overlay/alerts', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-alerts.html'));
});

app.get('/overlay/goals', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-goals.html'));
});

app.get('/overlay/poll', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-poll.html'));
});

app.get('/overlay/counters', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-counters.html'));
});

app.get('/overlay/labels', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-labels.html'));
});

app.get('/overlay/music', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-music.html'));
});

app.get('/overlay/timer', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-timer.html'));
});

app.get('/overlay/wheel', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-wheel.html'));
});

app.get('/overlay/viewers', (_req, res) => {
  res.sendFile(path.join(publicDir, 'overlay-viewers.html'));
});

// Global Express Error Handler (never leak stack traces)
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ ok: false, error: 'İstek boyutu izin verilen limiti aşıyor.' });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ ok: false, error: 'Geçersiz JSON formatı.' });
    return;
  }
  console.error('[OpenRix Error]', err?.message || err);
  res.status(500).json({ ok: false, error: 'Sunucu hatası oluştu.' });
});

// Start Server & Engines
server.listen(PORT, '0.0.0.0', async () => {
  console.log(`\n======================================================`);
  console.log(`🚀 OpenRix v1.4.0 (Self-Hosted Streaming Bot & Overlay)`);
  console.log(`🌐 Web Yönetim Paneli : http://localhost:${PORT}`);
  console.log(`💬 OBS Chat Overlay   : http://localhost:${PORT}/overlay/chat`);
  console.log(`🔔 OBS Alert Overlay  : http://localhost:${PORT}/overlay/alerts`);
  console.log(`🎯 OBS Goal Overlay   : http://localhost:${PORT}/overlay/goals`);
  console.log(`📊 OBS Poll Overlay   : http://localhost:${PORT}/overlay/poll`);
  console.log(`🔢 OBS Counter Overlay: http://localhost:${PORT}/overlay/counters`);
  console.log(`📈 OBS Labels Overlay : http://localhost:${PORT}/overlay/labels`);
  console.log(`🎵 OBS Music Overlay  : http://localhost:${PORT}/overlay/music`);
  console.log(`⏳ OBS Subathon Timer : http://localhost:${PORT}/overlay/timer`);
  console.log(`🎡 OBS Wheel Overlay  : http://localhost:${PORT}/overlay/wheel`);
  console.log(`👁️ OBS Viewer Count   : http://localhost:${PORT}/overlay/viewers`);
  console.log(`======================================================\n`);

  const initialDb = db.getAll();
  await adapters.initialize(initialDb.platforms);
  obsClient.configure(initialDb.obsWs);
  timerScheduler.start();
  viewerPoller.start();
});

async function gracefulShutdown(signal: string): Promise<void> {
  console.log(`\n[OpenRix] ${signal} alındı, servisler temiz şekilde kapatılıyor...`);
  timerScheduler.stop();
  viewerPoller.stop();
  obsClient.disconnect();
  await adapters.stopAll().catch(() => {});
  wss.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGTERM', () => { gracefulShutdown('SIGTERM'); });
process.on('SIGINT', () => { gracefulShutdown('SIGINT'); });
