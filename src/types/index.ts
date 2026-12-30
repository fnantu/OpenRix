export type PlatformType = 'kick' | 'twitch' | 'youtube' | 'system';

export type UserRole = 'everyone' | 'subscriber' | 'vip' | 'moderator' | 'broadcaster';

export interface ChatBadge {
  type: string;
  label: string;
  icon?: string;
}

export interface ChatMessage {
  id: string;
  platform: PlatformType;
  channel: string;
  username: string;
  displayName: string;
  color: string;
  message: string;
  htmlMessage?: string;
  badges: ChatBadge[];
  roles: UserRole[];
  isBot?: boolean;
  timestamp: number;
}

export type AlertType = 'follower' | 'subscriber' | 'gift' | 'raid' | 'tip';

export interface StreamAlert {
  id: string;
  platform: PlatformType;
  type: AlertType;
  username: string;
  amount?: number;
  message?: string;
  timestamp: number;
}

export interface BotCommand {
  id: string;
  trigger: string; // e.g. "!dc"
  response: string; // e.g. "Join our Discord, @{user}: https://discord.gg/..."
  cooldownSeconds: number;
  minRole: UserRole;
  enabled: boolean;
  platforms: PlatformType[];
  usageCount: number;
  lastUsedAt?: number;
}

export interface BotTimer {
  id: string;
  name: string;
  message: string;
  intervalMinutes: number;
  minChatLines: number;
  enabled: boolean;
  platforms: PlatformType[];
  lastTriggeredAt?: number;
}

export interface ModerationConfig {
  enabled: boolean;
  blockLinks: boolean;
  whitelistedDomains: string[];
  maxCapsPercent: number;
  maxCapsMinLength: number;
  maxEmotes: number;
  bannedWords: string[];
  action: 'hide_overlay' | 'warn_and_hide' | 'timeout_and_hide';
  timeoutSeconds?: number;
  warningMessage: string;
}

export interface ChatOverlayConfig {
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  fontFamily: string;
  fontSize: number;
  maxWidth: number; // px, 0 = full width
  borderRadius: number; // px
  messageGap: number; // px
  alignment: 'left' | 'right';
  backgroundColor: string;
  backgroundOpacity: number; // 0 to 100
  textColor: string;
  fadeOutSeconds: number; // 0 = never fade out
  maxMessages: number;
  showPlatformIcon: boolean;
  showBadges: boolean;
  showTimestamps: boolean;
  hideBotMessages: boolean;
  hideCommands: boolean; // hide messages starting with !
  animation: 'slide-up' | 'slide-left' | 'fade' | 'pop';
  customCss: string;
}

export interface AlertOverlayConfig {
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  animation: 'pop' | 'slide-up' | 'slide-down' | 'fade';
  fontFamily: string;
  fontSize: number;
  width: number; // px
  borderRadius: number; // px
  backgroundColor: string;
  backgroundOpacity: number; // 0 to 100
  textColor: string;
  showIcon: boolean;
  showPlatformLabel: boolean;
  customImageUrl: string;
  customCss: string;
  durationSeconds: number;
  soundEnabled: boolean;
  soundPreset: 'chime' | 'fanfare' | 'retro' | 'bell' | 'custom';
  customSoundUrl: string;
  soundVolume: number; // 0 to 100
  accentColor: string;
  templates: {
    follower: string;
    subscriber: string;
    gift: string;
    raid: string;
    tip: string;
  };
}

export interface PlatformSettings {
  kick: {
    enabled: boolean;
    channel: string;
    chatroomId: string;
    clientId: string;       // Official Kick Developer App Client ID
    clientSecret: string;   // Official Kick Developer App Client Secret
    botToken: string;       // Official OAuth2 Access Token
    refreshToken: string;   // Official OAuth2 Refresh Token
    tokenExpiresAt?: number;
    broadcasterUserId?: number;
  };
  twitch: {
    enabled: boolean;
    channel: string;
    botUsername: string;
    clientId: string;       // Official Twitch Dev Console Client ID
    clientSecret: string;   // Official Twitch Dev Console Client Secret
    oauthToken: string;     // Official OAuth2 Access Token
    refreshToken: string;
    tokenExpiresAt?: number;
  };
  youtube: {
    enabled: boolean;
    channelHandleOrVideoId: string;
    apiKey: string;         // Official Google Cloud YouTube Data API v3 Key
    clientId?: string;
    clientSecret?: string;
    oauthToken: string;     // Official OAuth2 Access Token
    refreshToken?: string;
    tokenExpiresAt?: number;
  };
}

export interface TokenUpdateEvent {
  platform: PlatformType;
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: number;
}

export interface GoalItem {
  id: string;
  title: string;
  type: 'follower' | 'subscriber' | 'tip' | 'custom';
  current: number;
  target: number;
  accentColor: string;
  autoIncrement: boolean;
}

export interface GoalOverlayConfig {
  activeGoalId: string;
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  fontFamily: string;
  fontSize: number;
  width: number; // px
  barHeight: number; // px
  borderRadius: number; // px
  backgroundColor: string;
  backgroundOpacity: number; // 0 to 100
  textColor: string;
  showTitle: boolean;
  showCount: boolean;
  showPercentage: boolean;
  customCss: string;
  goals: GoalItem[];
}

export interface PollOverlayConfig {
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  accentColor: string;
  backgroundColor: string;
  backgroundOpacity: number; // 0 to 100
  textColor: string;
  fontFamily: string;
  fontSize: number;
  width: number; // px
  borderRadius: number; // px
  showVoteCount: boolean;
  showPercentage: boolean;
  showHint: boolean;
  customCss: string;
}

export interface TtsConfig {
  enabled: boolean;
  commandTrigger: string;
  minRole: UserRole;
  cooldownSeconds: number;
  maxLength: number;
  lang: string;
  rate: number;
  volume: number;
  readAlerts: boolean;
}

export interface SecurityConfig {
  enabled: boolean;
  passwordHash: string;
}

export interface TtsPayload {
  id: string;
  username: string;
  text: string;
  lang: string;
  rate: number;
  volume: number;
  timestamp: number;
}

export interface GiveawayParticipant {
  username: string;
  displayName: string;
  platform: PlatformType;
  isSubscriber: boolean;
  joinedAt: number;
}

export interface GiveawayWinner {
  username: string;
  displayName: string;
  platform: PlatformType;
  wonAt: number;
}

export interface GiveawayState {
  active: boolean;
  title: string;
  keyword: string;
  subscriberMultiplier: number;
  participants: GiveawayParticipant[];
  winners: GiveawayWinner[];
  startedAt?: number;
}

export interface PollOption {
  id: number;
  label: string;
  votes: number;
}

export interface PollState {
  active: boolean;
  question: string;
  options: PollOption[];
  totalVotes: number;
  startedAt?: number;
  endsAt?: number;
}

export interface StreamCounter {
  id: string;
  name: string;
  command: string; // e.g. "!olum"
  value: number;
  accentColor: string;
}

export interface CounterOverlayConfig {
  activeCounterId: string;
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  fontFamily: string;
  fontSize: number;
  borderRadius: number;
  backgroundColor: string;
  backgroundOpacity: number;
  textColor: string;
  customCss: string;
}

export interface LoyaltyConfig {
  enabled: boolean;
  currencyName: string;
  pointsPerMessage: number;
  cooldownSeconds: number;
  subscriberMultiplier: number;
  gambleEnabled: boolean;
  maxGambleBet: number;
}

export interface LoyaltyUser {
  username: string;
  displayName: string;
  platform: PlatformType;
  points: number;
  messages: number;
  lastEarnedAt?: number;
}

export interface ActivityItem {
  id: string;
  platform: PlatformType;
  type: AlertType | 'redemption';
  username: string;
  amount?: number;
  message?: string;
  timestamp: number;
}

export interface StreamLabels {
  latestFollower: string;
  latestSubscriber: string;
  latestGift: string;
  latestRaid: string;
  topTipper: string;
  topTipAmount: number;
}

export interface LabelsOverlayConfig {
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  fontFamily: string;
  fontSize: number;
  borderRadius: number;
  backgroundColor: string;
  backgroundOpacity: number;
  textColor: string;
  accentColor: string;
  showFollower: boolean;
  showSubscriber: boolean;
  showTip: boolean;
  showRaid: boolean;
  separator: string;
  customCss: string;
}

export interface RewardItem {
  id: string;
  name: string;
  command: string; // e.g. "alkis" -> !odul alkis
  cost: number;
  imageUrl: string;
  soundUrl: string;
  durationSeconds: number;
  obsScene?: string;
  enabled: boolean;
}

export interface MusicTrack {
  id: string;
  videoId: string;
  title: string;
  requestedBy: string;
  platform: PlatformType;
  addedAt: number;
}

export interface MusicConfig {
  enabled: boolean;
  commandTrigger: string; // default "!sr"
  minRole: UserRole;
  maxQueueSize: number;
  allowDuplicates: boolean;
}

export interface MusicOverlayConfig {
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  fontFamily: string;
  fontSize: number;
  width: number;
  borderRadius: number;
  backgroundColor: string;
  backgroundOpacity: number;
  textColor: string;
  accentColor: string;
  customCss: string;
}

export interface ObsWsConfig {
  enabled: boolean;
  host: string;
  port: number;
  password: string;
  sceneCommandTrigger: string; // default "!sahne"
}

export interface MediaTriggerRule {
  id: string;
  name: string;
  enabled: boolean;
  eventType: AlertType | 'any';
  matchMode: 'exact' | 'min';
  amount: number;
  mediaType: 'video' | 'image' | 'audio_only';
  mediaUrl: string;
  soundUrl: string;
  volume: number;
  durationSeconds: number;
  fullscreen: boolean;
  shake: boolean;
  hideText: boolean;
  obsScene?: string;
}

export interface DonationWebhookConfig {
  enabled: boolean;
  secret: string;
}

export interface DiscordWebhookConfig {
  enabled: boolean;
  webhookUrl: string;
  botName: string;
  messageTemplate: string;
  streamTitle: string;
  streamUrl: string;
  accentColor: string;
}

export interface SubathonConfig {
  enabled: boolean;
  running: boolean;
  remainingSeconds: number;
  secondsPerSub: number;
  secondsPerGift: number;
  secondsPerTipUnit: number;
  tipUnitAmount: number;
  maxSeconds: number;
  title: string;
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  fontSize: number;
  accentColor: string;
}

export interface WheelSegment {
  label: string;
  color: string;
}

export interface WheelConfig {
  enabled: boolean;
  title: string;
  segments: WheelSegment[];
  spinDurationSeconds: number;
  triggerOnSub: boolean;
  triggerOnMinTip: number;
}

export interface ViewerCountState {
  kick: number;
  twitch: number;
  youtube: number;
  total: number;
  updatedAt: number;
}

export interface ViewerOverlayConfig {
  theme: 'glass' | 'neon' | 'minimal' | 'boxed';
  fontSize: number;
  accentColor: string;
  showBreakdown: boolean;
  showTotal: boolean;
}

export interface AppDatabase {
  language: 'tr' | 'en';
  platforms: PlatformSettings;
  commands: BotCommand[];
  timers: BotTimer[];
  moderation: ModerationConfig;
  chatOverlay: ChatOverlayConfig;
  alertOverlay: AlertOverlayConfig;
  goalOverlay: GoalOverlayConfig;
  pollOverlay: PollOverlayConfig;
  counters: StreamCounter[];
  counterOverlay: CounterOverlayConfig;
  loyalty: LoyaltyConfig;
  loyaltyUsers: Record<string, LoyaltyUser>;
  activityFeed: ActivityItem[];
  streamLabels: StreamLabels;
  labelsOverlay: LabelsOverlayConfig;
  rewards: RewardItem[];
  musicConfig: MusicConfig;
  musicOverlay: MusicOverlayConfig;
  obsWs: ObsWsConfig;
  mediaRules: MediaTriggerRule[];
  donationWebhook: DonationWebhookConfig;
  discord: DiscordWebhookConfig;
  subathon: SubathonConfig;
  wheel: WheelConfig;
  viewerOverlay: ViewerOverlayConfig;
  tts: TtsConfig;
  security: SecurityConfig;
}

export interface PlatformStatus {
  platform: PlatformType;
  enabled: boolean;
  connected: boolean;
  canWrite: boolean;
  channel: string;
  lastError?: string;
}
