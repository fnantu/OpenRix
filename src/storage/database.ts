import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { AppDatabase, BotCommand, BotTimer } from '../types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'openrix-db.json');

const DEFAULT_DB: AppDatabase = {
  language: 'tr',
  platforms: {
    kick: {
      enabled: true,
      channel: '',
      chatroomId: '',
      clientId: '',
      clientSecret: '',
      botToken: '',
      refreshToken: '',
    },
    twitch: {
      enabled: false,
      channel: '',
      botUsername: '',
      clientId: '',
      clientSecret: '',
      oauthToken: '',
      refreshToken: '',
    },
    youtube: {
      enabled: false,
      channelHandleOrVideoId: '',
      apiKey: '',
      clientId: '',
      clientSecret: '',
      oauthToken: '',
      refreshToken: '',
    },
  },
  commands: [
    {
      id: 'cmd-dc',
      trigger: '!dc',
      response: 'Selam @{user}! Discord sunucumuza katılmak için: https://discord.gg/ornek',
      cooldownSeconds: 10,
      minRole: 'everyone',
      enabled: true,
      platforms: ['kick', 'twitch', 'youtube'],
      usageCount: 0,
    },
    {
      id: 'cmd-sosyal',
      trigger: '!sosyal',
      response: '@{user} Sosyal medya hesaplarımız: X/Twitter & Instagram: @kullaniciadi',
      cooldownSeconds: 15,
      minRole: 'everyone',
      enabled: true,
      platforms: ['kick', 'twitch', 'youtube'],
      usageCount: 0,
    },
    {
      id: 'cmd-sistem',
      trigger: '!sistem',
      response: 'Yayın ve sohbet altyapımız kendi Pop!_OS Linux sunucumuzda çalışan açık kaynaklı OpenRix ile güçlendirilmiştir!',
      cooldownSeconds: 20,
      minRole: 'everyone',
      enabled: true,
      platforms: ['kick', 'twitch', 'youtube'],
      usageCount: 0,
    },
  ],
  timers: [
    {
      id: 'timer-discord',
      name: 'Discord Hatırlatıcı',
      message: '📢 Yayından haberdar olmak ve topluluğa katılmak için Discord sunucumuza bekleriz! (!dc)',
      intervalMinutes: 15,
      minChatLines: 3,
      enabled: true,
      platforms: ['kick', 'twitch', 'youtube'],
    },
    {
      id: 'timer-takip',
      name: 'Takip & Abone Hatırlatıcı',
      message: '💚 Yayın hoşunuza gittiyse kanalı takip etmeyi unutmayın! Desteğiniz için teşekkürler.',
      intervalMinutes: 25,
      minChatLines: 5,
      enabled: true,
      platforms: ['kick', 'twitch', 'youtube'],
    },
  ],
  moderation: {
    enabled: true,
    blockLinks: false,
    whitelistedDomains: ['kick.com', 'twitch.tv', 'youtube.com', 'youtu.be', 'clips.twitch.tv'],
    maxCapsPercent: 80,
    maxCapsMinLength: 15,
    maxEmotes: 15,
    bannedWords: ['spamkelime1', 'reklamkelime2'],
    action: 'hide_overlay',
    timeoutSeconds: 60,
    warningMessage: '@{user}, lütfen sohbet kurallarına uyalım!',
  },
  chatOverlay: {
    theme: 'glass',
    fontFamily: 'Inter',
    fontSize: 16,
    maxWidth: 460,
    borderRadius: 10,
    messageGap: 8,
    alignment: 'left',
    backgroundColor: '#0f1219',
    backgroundOpacity: 72,
    textColor: '#f4f6fb',
    fadeOutSeconds: 20,
    maxMessages: 8,
    showPlatformIcon: true,
    showBadges: true,
    showTimestamps: false,
    hideBotMessages: false,
    hideCommands: false,
    animation: 'slide-up',
    customCss: '',
  },
  alertOverlay: {
    theme: 'glass',
    animation: 'pop',
    fontFamily: 'Inter',
    fontSize: 24,
    width: 460,
    borderRadius: 20,
    backgroundColor: '#0c0f16',
    backgroundOpacity: 88,
    textColor: '#ffffff',
    showIcon: true,
    showPlatformLabel: true,
    customImageUrl: '',
    customCss: '',
    durationSeconds: 6,
    soundEnabled: true,
    soundPreset: 'chime',
    customSoundUrl: '',
    soundVolume: 70,
    accentColor: '#53fc18',
    templates: {
      follower: '{user} kanalı takip etmeye başladı!',
      subscriber: '{user} abone oldu! Hoş geldin!',
      gift: '{user} topluluğa {amount} abonelik hediye etti!',
      raid: '{user} {amount} izleyiciyle baskın (raid) yaptı!',
      tip: '{user} {amount} destek gönderdi!',
    },
  },
  goalOverlay: {
    activeGoalId: 'goal-followers',
    theme: 'glass',
    fontFamily: 'Inter',
    fontSize: 16,
    width: 520,
    barHeight: 18,
    borderRadius: 16,
    backgroundColor: '#0d1119',
    backgroundOpacity: 80,
    textColor: '#ffffff',
    showTitle: true,
    showCount: true,
    showPercentage: true,
    customCss: '',
    goals: [
      {
        id: 'goal-followers',
        title: 'Takipçi Hedefi',
        type: 'follower',
        current: 42,
        target: 100,
        accentColor: '#53fc18',
        autoIncrement: true,
      },
      {
        id: 'goal-subs',
        title: 'Abone Hedefi',
        type: 'subscriber',
        current: 8,
        target: 25,
        accentColor: '#9146FF',
        autoIncrement: true,
      },
    ],
  },
  pollOverlay: {
    theme: 'glass',
    accentColor: '#53fc18',
    backgroundColor: '#0d1119',
    backgroundOpacity: 86,
    textColor: '#ffffff',
    fontFamily: 'Inter',
    fontSize: 15,
    width: 460,
    borderRadius: 18,
    showVoteCount: true,
    showPercentage: true,
    showHint: true,
    customCss: '',
  },
  counters: [
    {
      id: 'cnt-deaths',
      name: 'Ölüm Sayacı',
      command: '!olum',
      value: 0,
      accentColor: '#ff4081',
    },
    {
      id: 'cnt-wins',
      name: 'Galibiyet (Win)',
      command: '!win',
      value: 0,
      accentColor: '#53fc18',
    },
  ],
  counterOverlay: {
    activeCounterId: 'cnt-deaths',
    theme: 'glass',
    fontFamily: 'Inter',
    fontSize: 22,
    borderRadius: 14,
    backgroundColor: '#0d1119',
    backgroundOpacity: 82,
    textColor: '#ffffff',
    customCss: '',
  },
  loyalty: {
    enabled: true,
    currencyName: 'RixPuan',
    pointsPerMessage: 10,
    cooldownSeconds: 30,
    subscriberMultiplier: 2,
    gambleEnabled: true,
    maxGambleBet: 5000,
  },
  loyaltyUsers: {},
  activityFeed: [],
  streamLabels: {
    latestFollower: '-',
    latestSubscriber: '-',
    latestGift: '-',
    latestRaid: '-',
    topTipper: '-',
    topTipAmount: 0,
  },
  labelsOverlay: {
    theme: 'glass',
    fontFamily: 'Inter',
    fontSize: 14,
    borderRadius: 12,
    backgroundColor: '#0d1119',
    backgroundOpacity: 82,
    textColor: '#ffffff',
    accentColor: '#53fc18',
    showFollower: true,
    showSubscriber: true,
    showTip: true,
    showRaid: false,
    separator: '•',
    customCss: '',
  },
  rewards: [
    {
      id: 'rew-alkis',
      name: 'Alkış Efekti',
      command: 'alkis',
      cost: 50,
      imageUrl: '',
      soundUrl: '',
      durationSeconds: 5,
      obsScene: '',
      enabled: true,
    },
  ],
  musicConfig: {
    enabled: true,
    commandTrigger: '!sr',
    minRole: 'everyone',
    maxQueueSize: 20,
    allowDuplicates: false,
  },
  musicOverlay: {
    theme: 'glass',
    fontFamily: 'Inter',
    fontSize: 15,
    width: 420,
    borderRadius: 14,
    backgroundColor: '#0d1119',
    backgroundOpacity: 84,
    textColor: '#ffffff',
    accentColor: '#53fc18',
    customCss: '',
  },
  obsWs: {
    enabled: false,
    host: '127.0.0.1',
    port: 4455,
    password: '',
    sceneCommandTrigger: '!sahne',
  },
  mediaRules: [
    {
      id: 'rule-jumpscare-66',
      name: '👻 Jumpscare (Tam 66 Bağış)',
      enabled: true,
      eventType: 'tip',
      matchMode: 'exact',
      amount: 66,
      mediaType: 'image',
      mediaUrl: '',
      soundUrl: '',
      volume: 95,
      durationSeconds: 4,
      fullscreen: true,
      shake: true,
      hideText: false,
      obsScene: '',
    },
  ],
  donationWebhook: {
    enabled: false,
    secret: '',
  },
  discord: {
    enabled: false,
    webhookUrl: '',
    botName: 'OpenRix Yayın Botu',
    messageTemplate: '@everyone 🔴 CANLI YAYIN BAŞLADI! Hemen aramıza katıl!',
    streamTitle: 'Harika bir yayın başlıyor!',
    streamUrl: 'https://kick.com/kanal_adiniz',
    accentColor: '#53fc18',
  },
  subathon: {
    enabled: true,
    running: false,
    remainingSeconds: 3600,
    secondsPerSub: 180,
    secondsPerGift: 180,
    secondsPerTipUnit: 60,
    tipUnitAmount: 50,
    maxSeconds: 86400,
    title: 'SUBATHON SAYACI',
    theme: 'glass',
    fontSize: 34,
    accentColor: '#53fc18',
  },
  wheel: {
    enabled: true,
    title: 'Şans Çarkı',
    spinDurationSeconds: 5,
    triggerOnSub: false,
    triggerOnMinTip: 0,
    segments: [
      { label: '2x Puan', color: '#53fc18' },
      { label: 'Şarkı Seçimi', color: '#9146FF' },
      { label: 'VIP (1 Gün)', color: '#00e5ff' },
      { label: '10 Şınav', color: '#ff4081' },
      { label: 'Tekrar Çevir', color: '#ffd740' },
      { label: 'Pas Geç', color: '#64748b' },
    ],
  },
  viewerOverlay: {
    theme: 'glass',
    fontSize: 16,
    accentColor: '#53fc18',
    showBreakdown: true,
    showTotal: true,
  },
  tts: {
    enabled: true,
    commandTrigger: '!tts',
    minRole: 'everyone',
    cooldownSeconds: 15,
    maxLength: 200,
    lang: 'tr-TR',
    rate: 1.0,
    volume: 85,
    readAlerts: false,
  },
  security: {
    enabled: false,
    passwordHash: '',
  },
};

export class DatabaseManager {
  private data: AppDatabase;

  constructor() {
    this.ensureDir();
    this.data = this.load();
  }

  private ensureDir(): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private load(): AppDatabase {
    try {
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_DB,
          ...parsed,
          platforms: {
            kick: { ...DEFAULT_DB.platforms.kick, ...(parsed.platforms?.kick || {}) },
            twitch: { ...DEFAULT_DB.platforms.twitch, ...(parsed.platforms?.twitch || {}) },
            youtube: { ...DEFAULT_DB.platforms.youtube, ...(parsed.platforms?.youtube || {}) },
          },
          moderation: { ...DEFAULT_DB.moderation, ...(parsed.moderation || {}) },
          chatOverlay: { ...DEFAULT_DB.chatOverlay, ...(parsed.chatOverlay || {}) },
          alertOverlay: {
            ...DEFAULT_DB.alertOverlay,
            ...(parsed.alertOverlay || {}),
            templates: {
              ...DEFAULT_DB.alertOverlay.templates,
              ...(parsed.alertOverlay?.templates || {}),
            },
          },
          goalOverlay: {
            ...DEFAULT_DB.goalOverlay,
            ...(parsed.goalOverlay || {}),
            goals: Array.isArray(parsed.goalOverlay?.goals) && parsed.goalOverlay.goals.length > 0
              ? parsed.goalOverlay.goals
              : structuredClone(DEFAULT_DB.goalOverlay.goals),
          },
          pollOverlay: { ...DEFAULT_DB.pollOverlay, ...(parsed.pollOverlay || {}) },
          counters: Array.isArray(parsed.counters) && parsed.counters.length > 0
            ? parsed.counters
            : structuredClone(DEFAULT_DB.counters),
          counterOverlay: { ...DEFAULT_DB.counterOverlay, ...(parsed.counterOverlay || {}) },
          loyalty: { ...DEFAULT_DB.loyalty, ...(parsed.loyalty || {}) },
          loyaltyUsers: parsed.loyaltyUsers && typeof parsed.loyaltyUsers === 'object' ? parsed.loyaltyUsers : {},
          activityFeed: Array.isArray(parsed.activityFeed) ? parsed.activityFeed : [],
          streamLabels: { ...DEFAULT_DB.streamLabels, ...(parsed.streamLabels || {}) },
          labelsOverlay: { ...DEFAULT_DB.labelsOverlay, ...(parsed.labelsOverlay || {}) },
          rewards: Array.isArray(parsed.rewards) ? parsed.rewards : structuredClone(DEFAULT_DB.rewards),
          musicConfig: { ...DEFAULT_DB.musicConfig, ...(parsed.musicConfig || {}) },
          musicOverlay: { ...DEFAULT_DB.musicOverlay, ...(parsed.musicOverlay || {}) },
          obsWs: { ...DEFAULT_DB.obsWs, ...(parsed.obsWs || {}) },
          mediaRules: Array.isArray(parsed.mediaRules)
            ? parsed.mediaRules
            : structuredClone(DEFAULT_DB.mediaRules),
          donationWebhook: { ...DEFAULT_DB.donationWebhook, ...(parsed.donationWebhook || {}) },
          discord: { ...DEFAULT_DB.discord, ...(parsed.discord || {}) },
          subathon: { ...DEFAULT_DB.subathon, ...(parsed.subathon || {}) },
          wheel: {
            ...DEFAULT_DB.wheel,
            ...(parsed.wheel || {}),
            segments: Array.isArray(parsed.wheel?.segments) && parsed.wheel.segments.length >= 2
              ? parsed.wheel.segments
              : structuredClone(DEFAULT_DB.wheel.segments),
          },
          viewerOverlay: { ...DEFAULT_DB.viewerOverlay, ...(parsed.viewerOverlay || {}) },
          tts: { ...DEFAULT_DB.tts, ...(parsed.tts || {}) },
          security: { ...DEFAULT_DB.security, ...(parsed.security || {}) },
        };
      }
    } catch (err) {
      console.error('[OpenRix DB] Veritabanı okunurken hata oluştu, varsayılan ayarlar yükleniyor:', err);
    }
    const fresh = structuredClone(DEFAULT_DB);
    fresh.donationWebhook.secret = crypto.randomBytes(18).toString('hex');
    this.saveData(fresh);
    return fresh;
  }

  private saveData(data: AppDatabase): void {
    try {
      this.ensureDir();
      const tmpPath = `${DB_PATH}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
      fs.renameSync(tmpPath, DB_PATH);
    } catch (err) {
      console.error('[OpenRix DB] Veritabanı kaydedilemedi:', err);
    }
  }

  public getAll(): AppDatabase {
    return this.data;
  }

  public updatePartial(partial: Partial<AppDatabase>): AppDatabase {
    this.data = {
      ...this.data,
      ...partial,
    };
    this.saveData(this.data);
    return this.data;
  }

  public getCommands(): BotCommand[] {
    return this.data.commands;
  }

  public saveCommand(cmd: BotCommand): BotCommand[] {
    const idx = this.data.commands.findIndex((c) => c.id === cmd.id);
    if (idx >= 0) {
      this.data.commands[idx] = cmd;
    } else {
      this.data.commands.push(cmd);
    }
    this.saveData(this.data);
    return this.data.commands;
  }

  public deleteCommand(id: string): BotCommand[] {
    this.data.commands = this.data.commands.filter((c) => c.id !== id);
    this.saveData(this.data);
    return this.data.commands;
  }

  public getTimers(): BotTimer[] {
    return this.data.timers;
  }

  public saveTimer(timer: BotTimer): BotTimer[] {
    const idx = this.data.timers.findIndex((t) => t.id === timer.id);
    if (idx >= 0) {
      this.data.timers[idx] = timer;
    } else {
      this.data.timers.push(timer);
    }
    this.saveData(this.data);
    return this.data.timers;
  }

  public deleteTimer(id: string): BotTimer[] {
    this.data.timers = this.data.timers.filter((t) => t.id !== id);
    this.saveData(this.data);
    return this.data.timers;
  }

  private sanitizeIdList<T extends { id?: string }>(items: T[], prefix: string): T[] {
    return items.map((item, idx) => {
      const raw = String(item?.id || '').trim();
      const safeId = /^[a-zA-Z0-9_-]{1,64}$/.test(raw)
        ? raw
        : `${prefix}-${Date.now()}-${idx}`;
      return { ...item, id: safeId };
    });
  }

  public replaceAll(nextData: Partial<AppDatabase>): AppDatabase {
    const incomingCommands = Array.isArray(nextData.commands)
      ? this.sanitizeIdList(nextData.commands, 'cmd')
      : structuredClone(DEFAULT_DB.commands);
    const incomingTimers = Array.isArray(nextData.timers)
      ? this.sanitizeIdList(nextData.timers, 'timer')
      : structuredClone(DEFAULT_DB.timers);
    const incomingGoals =
      Array.isArray(nextData.goalOverlay?.goals) && nextData.goalOverlay.goals.length > 0
        ? this.sanitizeIdList(nextData.goalOverlay.goals, 'goal')
        : structuredClone(DEFAULT_DB.goalOverlay.goals);
    const incomingCounters =
      Array.isArray(nextData.counters) && nextData.counters.length > 0
        ? this.sanitizeIdList(nextData.counters, 'cnt')
        : structuredClone(DEFAULT_DB.counters);
    const incomingRewards = Array.isArray(nextData.rewards)
      ? this.sanitizeIdList(nextData.rewards, 'rew')
      : structuredClone(DEFAULT_DB.rewards);
    const incomingRules = Array.isArray(nextData.mediaRules)
      ? this.sanitizeIdList(nextData.mediaRules, 'rule')
      : structuredClone(DEFAULT_DB.mediaRules);

    const incomingWebhookSecret = String(nextData.donationWebhook?.secret || '').trim();
    const safeWebhookSecret =
      incomingWebhookSecret ||
      this.data.donationWebhook.secret ||
      crypto.randomBytes(18).toString('hex');

    const merged: AppDatabase = {
      ...DEFAULT_DB,
      ...nextData,
      commands: incomingCommands,
      timers: incomingTimers,
      platforms: {
        kick: { ...DEFAULT_DB.platforms.kick, ...(nextData.platforms?.kick || {}) },
        twitch: { ...DEFAULT_DB.platforms.twitch, ...(nextData.platforms?.twitch || {}) },
        youtube: { ...DEFAULT_DB.platforms.youtube, ...(nextData.platforms?.youtube || {}) },
      },
      moderation: { ...DEFAULT_DB.moderation, ...(nextData.moderation || {}) },
      chatOverlay: { ...DEFAULT_DB.chatOverlay, ...(nextData.chatOverlay || {}) },
      alertOverlay: {
        ...DEFAULT_DB.alertOverlay,
        ...(nextData.alertOverlay || {}),
        templates: {
          ...DEFAULT_DB.alertOverlay.templates,
          ...(nextData.alertOverlay?.templates || {}),
        },
      },
      goalOverlay: {
        ...DEFAULT_DB.goalOverlay,
        ...(nextData.goalOverlay || {}),
        goals: incomingGoals,
      },
      pollOverlay: { ...DEFAULT_DB.pollOverlay, ...(nextData.pollOverlay || {}) },
      counters: incomingCounters,
      counterOverlay: { ...DEFAULT_DB.counterOverlay, ...(nextData.counterOverlay || {}) },
      loyalty: { ...DEFAULT_DB.loyalty, ...(nextData.loyalty || {}) },
      loyaltyUsers: nextData.loyaltyUsers && typeof nextData.loyaltyUsers === 'object' ? nextData.loyaltyUsers : {},
      activityFeed: Array.isArray(nextData.activityFeed) ? nextData.activityFeed : [],
      streamLabels: { ...DEFAULT_DB.streamLabels, ...(nextData.streamLabels || {}) },
      labelsOverlay: { ...DEFAULT_DB.labelsOverlay, ...(nextData.labelsOverlay || {}) },
      rewards: incomingRewards,
      musicConfig: { ...DEFAULT_DB.musicConfig, ...(nextData.musicConfig || {}) },
      musicOverlay: { ...DEFAULT_DB.musicOverlay, ...(nextData.musicOverlay || {}) },
      obsWs: { ...DEFAULT_DB.obsWs, ...(nextData.obsWs || {}) },
      mediaRules: incomingRules,
      donationWebhook: {
        ...DEFAULT_DB.donationWebhook,
        ...(nextData.donationWebhook || {}),
        secret: safeWebhookSecret,
      },
      discord: { ...DEFAULT_DB.discord, ...(nextData.discord || {}) },
      subathon: { ...DEFAULT_DB.subathon, ...(nextData.subathon || {}) },
      wheel: {
        ...DEFAULT_DB.wheel,
        ...(nextData.wheel || {}),
        segments: Array.isArray(nextData.wheel?.segments) && nextData.wheel.segments.length >= 2
          ? nextData.wheel.segments
          : structuredClone(DEFAULT_DB.wheel.segments),
      },
      viewerOverlay: { ...DEFAULT_DB.viewerOverlay, ...(nextData.viewerOverlay || {}) },
      tts: { ...DEFAULT_DB.tts, ...(nextData.tts || {}) },
      // Never allow a restored backup to silently disable an active panel lock
      security: this.data.security.enabled
        ? { ...this.data.security }
        : { ...this.data.security, ...(nextData.security || {}) },
    };
    this.data = merged;
    this.saveData(this.data);
    return this.data;
  }
}
