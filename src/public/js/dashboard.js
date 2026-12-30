let appState = null;
let currentLang = 'tr';

const I18N = {
  tr: {
    nav_overview: 'Genel Bakış & Canlı Test',
    nav_platforms: 'Platform & Bot Bağlantısı',
    nav_commands: 'Komutlar (!komut)',
    nav_timers: 'Zamanlayıcılar (Timers)',
    nav_moderation: 'Otomatik Moderasyon',
    nav_chat_overlay: 'OBS Chat Overlay',
    nav_alert_overlay: 'OBS Bildirim (Alert)',
    nav_goals: 'OBS Hedef Çubuğu',
    nav_interactive: 'Çekiliş & Canlı Anket',
    nav_loyalty_counters: 'Sadakat & Sayaçlar',
    nav_rewards_music: 'Ödül Mağazası & Müzik',
    nav_activity_obs: 'Etkinlik, Etiket & OBS',
    nav_extras: 'Subathon, Çark & Discord',
    nav_tts_security: 'TTS, Güvenlik & Yedek',
    ov_title: 'Kontrol Merkezi & Canlı Sohbet',
    ov_sub: 'Kendi sunucunuzda çalışan bağımsız yayın botu ve OBS tarayıcı kaynakları.',
    obs_links_title: '🎥 OBS Tarayıcı Kaynağı (Browser Source) Linkleri',
    obs_links_desc: 'Bu adresleri OBS Studio içinde "Tarayıcı (Browser)" kaynağı olarak ekleyin:',
    btn_copy: 'Kopyala',
    sim_title: '🧪 Hızlı Simülasyon & Test Paneli',
    sim_desc: 'Yayın açık olmasa bile OBS ekranınızı, komutları ve bildirimleri buradan anında test edebilirsiniz:',
    manual_msg_lbl: 'Sohbete veya Overlay\'e Özel Mesaj Gönder:',
    live_chat_feed: '💬 Canlı Sohbet & Bot Akışı',
    plat_title: 'Platform & Bot Bağlantıları',
    plat_sub: 'Sohbeti okumak için sadece kanal adı yeterlidir. Botun mesaj yazması için Token ekleyin.',
    btn_save_connect: 'Kaydet ve Bağlan',
    cmd_title: 'Sohbet Komutları (!komut)',
    cmd_sub: 'İzleyiciler sohbete komut yazdığında botun otomatik vereceği yanıtları yönetin.',
    tmr_title: 'Akıllı Zamanlayıcılar (Timers)',
    tmr_sub: 'BotRix gibi belirli dakika aralıklarıyla sohbete otomatik duyuru mesajları gönderin.',
    mod_title: 'Otomatik Moderasyon (AutoMod)',
    mod_sub: 'Yasaklı kelimeleri, izinsiz linkleri ve aşırı büyük harf (CAPS) kullanımını filtreleyin.',
    co_title: 'OBS Chat Overlay Tasarımcısı',
    co_sub: 'Ayarları değiştirdiğinizde hem sağdaki canlı önizleme hem de OBS ekranınız anında güncellenir.',
    ao_title: 'OBS Bildirim (Alert) Tasarımcısı',
    ao_sub: 'Yeni takipçi, abone veya hediye geldiğinde ekranda belirecek sesli ve animasyonlu bildirimler.',
    goals_title: 'OBS Hedef Çubuğu (Goal Bar)',
    goals_sub: 'Takipçi, abone veya bağış hedeflerinizi OBS ekranında canlı ilerleyen şeffaf bar olarak gösterin.',
    int_title: 'Canlı Çekiliş (Giveaway) & Sohbet Anketi (Poll)',
    int_sub: 'Sohbet etkileşimini artırmak için tek tıkla çekiliş başlatın veya OBS üzerinde canlı anket açın.',
    lc_title: 'Sadakat Puanı & Canlı Sayaçlar',
    lc_sub: 'İzleyicilere sohbet puanı (!puan, !top, !kumar, !hediye) kazandırın ve !olum / !win gibi canlı sayaçları yönetin.',
    rm_title: 'Puan Ödül Mağazası & Şarkı İsteği (!sr)',
    rm_sub: 'İzleyiciler puanlarıyla özel GIF/ses ödülleri (!odul) kullanabilir veya YouTube şarkı sırası (!sr) oluşturabilir.',
    ao2_title: 'Etkinlik Geçmişi, Yayın Etiketleri & OBS WebSocket v5',
    ao2_sub: 'Canlı etkinlik akışını takip edin, OBS etiket barını tasarlayın ve OBS Studio sahnelerinizi doğrudan yönetin.',
    ex_title: 'Subathon Sayacı, Çarkıfelek, Discord Duyurusu & İzleyici Sayacı',
    ex_sub: 'Otomatik uzayan Subathon sayacı, canlı çark, Discord yayın bildirimi ve toplam izleyici barı.',
    ts_title: 'Sesli Okuma (TTS), Sunucu Güvenliği & Yedekleme',
    ts_sub: 'Yerel Web Speech API ile ücretsiz sesli okuma, panel şifre koruması ve tek tıkla yedekleme.'
  },
  en: {
    nav_overview: 'Overview & Live Test',
    nav_platforms: 'Platform & Bot Auth',
    nav_commands: 'Commands (!cmd)',
    nav_timers: 'Smart Timers',
    nav_moderation: 'Auto Moderation',
    nav_chat_overlay: 'OBS Chat Overlay',
    nav_alert_overlay: 'OBS Alert Overlay',
    nav_goals: 'OBS Goal Bar',
    nav_interactive: 'Giveaway & Live Poll',
    nav_loyalty_counters: 'Loyalty & Counters',
    nav_rewards_music: 'Rewards & Music (!sr)',
    nav_activity_obs: 'Activity, Labels & OBS',
    nav_extras: 'Subathon, Wheel & Discord',
    nav_tts_security: 'TTS, Security & Backup',
    ov_title: 'Control Center & Live Chat',
    ov_sub: 'Self-hosted streaming chatbot and OBS browser sources running on your server.',
    obs_links_title: '🎥 OBS Browser Source URLs',
    obs_links_desc: 'Add these URLs into OBS Studio as a "Browser" source:',
    btn_copy: 'Copy',
    sim_title: '🧪 Quick Simulation & Test Panel',
    sim_desc: 'Test your OBS overlay, commands, and alerts anytime even when offline:',
    manual_msg_lbl: 'Send Custom Message to Chat / Overlay:',
    live_chat_feed: '💬 Live Chat & Bot Activity Feed',
    plat_title: 'Platform & Bot Connections',
    plat_sub: 'Only channel name is needed to read chat. Add a Bot Token to send messages.',
    btn_save_connect: 'Save & Connect',
    cmd_title: 'Chat Commands (!command)',
    cmd_sub: 'Manage automated bot responses when viewers type commands in chat.',
    tmr_title: 'Smart Scheduled Timers',
    tmr_sub: 'Send periodic announcements to chat with minimum chat line spam protection.',
    mod_title: 'Auto Moderation (AutoMod)',
    mod_sub: 'Filter banned words, unauthorized links, and excessive CAPS.',
    co_title: 'OBS Chat Overlay Designer',
    co_sub: 'Changes update both the live preview on the right and your OBS screen in real time.',
    ao_title: 'OBS Alert Overlay Designer',
    ao_sub: 'Animated and audio alerts for new followers, subscribers, gifts, and raids.',
    goals_title: 'OBS Goal Bar Designer',
    goals_sub: 'Display live follower, subscriber, or tip goals as a customizable transparent OBS bar.',
    int_title: 'Live Giveaway & Chat Poll',
    int_sub: 'Run interactive giveaways and live OBS chat polls with a single click.',
    lc_title: 'Loyalty Points & Live Counters',
    lc_sub: 'Reward chatters with points (!points, !top, !gamble, !give) and manage live stream counters.',
    rm_title: 'Point Rewards Store & Song Request (!sr)',
    rm_sub: 'Let viewers redeem custom GIF/sound alerts (!odul) or queue YouTube tracks (!sr).',
    ao2_title: 'Activity Feed, Stream Labels & OBS WebSocket v5',
    ao2_sub: 'Track live stream events, style your OBS labels bar, and control OBS Studio scenes directly.',
    ex_title: 'Subathon Timer, Wheel of Fortune, Discord Live & Viewer Count',
    ex_sub: 'Auto-extending Subathon countdown, spinning wheel, Discord live webhook, and multi-platform viewer pill.',
    ts_title: 'Local TTS, Server Security & Backup',
    ts_sub: 'Free browser Web Speech API TTS, panel password lock, and one-click JSON backup/restore.'
  }
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(text) {
  const t = document.getElementById('toast');
  t.textContent = text;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}

function applyLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'tr';
  const dict = I18N[currentLang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  document.getElementById('lang-btn').textContent = currentLang === 'tr' ? '🇹🇷 TR' : '🇬🇧 EN';
}

document.getElementById('lang-btn').addEventListener('click', async () => {
  const next = currentLang === 'tr' ? 'en' : 'tr';
  applyLanguage(next);
  await fetch('/api/language', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: next })
  });
});

// Tab switching
document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    const tabId = btn.getAttribute('data-tab');
    document.getElementById(`tab-${tabId}`).classList.add('active');
  });
});

function populateObsUrls() {
  const base = window.location.origin;
  document.getElementById('obs-chat-url').textContent = `${base}/overlay/chat`;
  document.getElementById('obs-alert-url').textContent = `${base}/overlay/alerts`;
  const goalsUrl = document.getElementById('obs-goals-url');
  if (goalsUrl) goalsUrl.textContent = `${base}/overlay/goals`;
  const pollUrl = document.getElementById('obs-poll-url');
  if (pollUrl) pollUrl.textContent = `${base}/overlay/poll`;
  const countersUrl = document.getElementById('obs-counters-url');
  if (countersUrl) countersUrl.textContent = `${base}/overlay/counters`;
  const labelsUrl = document.getElementById('obs-labels-url');
  if (labelsUrl) labelsUrl.textContent = `${base}/overlay/labels`;
  const musicUrl = document.getElementById('obs-music-url');
  if (musicUrl) musicUrl.textContent = `${base}/overlay/music`;
  const timerUrl = document.getElementById('obs-timer-url');
  if (timerUrl) timerUrl.textContent = `${base}/overlay/timer`;
  const wheelUrl = document.getElementById('obs-wheel-url');
  if (wheelUrl) wheelUrl.textContent = `${base}/overlay/wheel`;
  const viewersUrl = document.getElementById('obs-viewers-url');
  if (viewersUrl) viewersUrl.textContent = `${base}/overlay/viewers`;
  const donWhUrl = document.getElementById('donation-webhook-url');
  if (donWhUrl) donWhUrl.textContent = `${base}/api/webhooks/donation`;

  const kickCb = document.getElementById('kick-oauth-callback-url');
  if (kickCb) kickCb.textContent = `${base}/auth/kick/callback`;
  const kickWh = document.getElementById('kick-webhook-url');
  if (kickWh) kickWh.textContent = `${base}/api/webhooks/kick`;
  const twitchCb = document.getElementById('twitch-oauth-callback-url');
  if (twitchCb) twitchCb.textContent = `${base}/auth/twitch/callback`;
  const ytCb = document.getElementById('yt-oauth-callback-url');
  if (ytCb) ytCb.textContent = `${base}/auth/youtube/callback`;
}

function copyText(elementId) {
  const text = document.getElementById(elementId).textContent;
  navigator.clipboard.writeText(text);
  showToast(currentLang === 'tr' ? 'OBS linki panoya kopyalandı!' : 'OBS URL copied to clipboard!');
}

function renderStatusCards(statuses) {
  const container = document.getElementById('status-cards');
  const names = { kick: '💚 Kick', twitch: '💜 Twitch', youtube: '❤️ YouTube' };

  container.innerHTML = (statuses || []).map((st) => {
    const online = st.connected;
    const statusText = online
      ? (currentLang === 'tr' ? 'Bağlı (Canlı)' : 'Connected')
      : (st.enabled ? (currentLang === 'tr' ? 'Bekleniyor' : 'Standby') : (currentLang === 'tr' ? 'Pasif' : 'Disabled'));
    const writeBadge = st.canWrite
      ? `<span class="tag" style="color:#53fc18;">Yazma Aktif (Bot)</span>`
      : `<span class="tag">Salt Okunur (Overlay)</span>`;

    return `
      <div class="card" style="margin-bottom:20px;">
        <div class="card-title" style="margin-bottom:8px;">
          <span>${names[st.platform] || st.platform}</span>
          <span class="status-pill ${online ? 'status-online' : 'status-offline'}">
            ● ${statusText}
          </span>
        </div>
        <div style="font-size:13px; color:var(--text-muted); margin-bottom:8px;">
          Kanal: <strong style="color:var(--text-main);">${escapeHtml(st.channel || '-')}</strong>
        </div>
        <div>${writeBadge}</div>
        ${st.lastError ? `<div style="margin-top:8px; font-size:11px; color:#f87171;">⚠️ ${escapeHtml(st.lastError)}</div>` : ''}
      </div>
    `;
  }).join('');
}

function sanitizeColor(color) {
  const c = String(color || '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : '#53fc18';
}

function appendFeedMessage(msg) {
  const feed = document.getElementById('dashboard-chat-feed');
  const div = document.createElement('div');
  div.className = 'feed-msg';
  const time = new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  div.innerHTML = `
    <span style="color:var(--text-muted); font-size:11px;">[${time}]</span>
    <span class="tag">${escapeHtml((msg.platform || 'kick').toUpperCase())}</span>
    <strong style="color:${sanitizeColor(msg.color)};">${escapeHtml(msg.displayName || msg.username)}:</strong>
    <span>${msg.htmlMessage || escapeHtml(msg.message)}</span>
  `;
  feed.appendChild(div);
  feed.scrollTop = feed.scrollHeight;
}

function populateForms(db) {
  // Platforms
  document.getElementById('kick-enabled').checked = Boolean(db.platforms.kick.enabled);
  document.getElementById('kick-channel').value = db.platforms.kick.channel || '';
  document.getElementById('kick-chatroom-id').value = db.platforms.kick.chatroomId || '';
  document.getElementById('kick-client-id').value = db.platforms.kick.clientId || '';
  document.getElementById('kick-client-secret').value = db.platforms.kick.clientSecret || '';
  document.getElementById('kick-token').value = db.platforms.kick.botToken || '';

  document.getElementById('twitch-enabled').checked = Boolean(db.platforms.twitch.enabled);
  document.getElementById('twitch-channel').value = db.platforms.twitch.channel || '';
  document.getElementById('twitch-client-id').value = db.platforms.twitch.clientId || '';
  document.getElementById('twitch-client-secret').value = db.platforms.twitch.clientSecret || '';
  document.getElementById('twitch-bot-user').value = db.platforms.twitch.botUsername || '';
  document.getElementById('twitch-token').value = db.platforms.twitch.oauthToken || '';

  document.getElementById('yt-enabled').checked = Boolean(db.platforms.youtube.enabled);
  document.getElementById('yt-channel').value = db.platforms.youtube.channelHandleOrVideoId || '';
  document.getElementById('yt-apikey').value = db.platforms.youtube.apiKey || '';
  document.getElementById('yt-client-id').value = db.platforms.youtube.clientId || '';
  document.getElementById('yt-client-secret').value = db.platforms.youtube.clientSecret || '';
  document.getElementById('yt-token').value = db.platforms.youtube.oauthToken || '';

  // Moderation
  document.getElementById('mod-enabled').checked = Boolean(db.moderation.enabled);
  document.getElementById('mod-links').checked = Boolean(db.moderation.blockLinks);
  document.getElementById('mod-whitelist').value = (db.moderation.whitelistedDomains || []).join(', ');
  document.getElementById('mod-caps').value = db.moderation.maxCapsPercent ?? 80;
  document.getElementById('mod-max-emotes').value = db.moderation.maxEmotes ?? 15;
  document.getElementById('mod-action').value = db.moderation.action || 'hide_overlay';
  document.getElementById('mod-timeout-sec').value = db.moderation.timeoutSeconds ?? 60;
  document.getElementById('mod-warning').value = db.moderation.warningMessage || '';
  document.getElementById('mod-badwords').value = (db.moderation.bannedWords || []).join('\n');

  // Chat Overlay
  document.getElementById('co-theme').value = db.chatOverlay.theme || 'glass';
  document.getElementById('co-anim').value = db.chatOverlay.animation || 'slide-up';
  document.getElementById('co-font').value = db.chatOverlay.fontFamily || 'Inter';
  document.getElementById('co-fontsize').value = db.chatOverlay.fontSize || 16;
  document.getElementById('co-maxwidth').value = db.chatOverlay.maxWidth ?? 460;
  document.getElementById('co-radius').value = db.chatOverlay.borderRadius ?? 10;
  document.getElementById('co-gap').value = db.chatOverlay.messageGap ?? 8;
  document.getElementById('co-align').value = db.chatOverlay.alignment || 'left';
  document.getElementById('co-bgcolor').value = db.chatOverlay.backgroundColor || '#0f1219';
  document.getElementById('co-bgopacity').value = db.chatOverlay.backgroundOpacity ?? 72;
  document.getElementById('co-textcolor').value = db.chatOverlay.textColor || '#f4f6fb';
  document.getElementById('co-fade').value = db.chatOverlay.fadeOutSeconds ?? 20;
  document.getElementById('co-max').value = db.chatOverlay.maxMessages || 8;
  document.getElementById('co-platform-icon').checked = Boolean(db.chatOverlay.showPlatformIcon);
  document.getElementById('co-badges').checked = Boolean(db.chatOverlay.showBadges);
  document.getElementById('co-timestamps').checked = Boolean(db.chatOverlay.showTimestamps);
  document.getElementById('co-hide-bot').checked = Boolean(db.chatOverlay.hideBotMessages);
  document.getElementById('co-hide-cmds').checked = Boolean(db.chatOverlay.hideCommands);
  document.getElementById('co-css').value = db.chatOverlay.customCss || '';

  // Alert Overlay
  document.getElementById('ao-theme').value = db.alertOverlay.theme || 'glass';
  document.getElementById('ao-anim').value = db.alertOverlay.animation || 'pop';
  document.getElementById('ao-font').value = db.alertOverlay.fontFamily || 'Inter';
  document.getElementById('ao-fontsize').value = db.alertOverlay.fontSize || 24;
  document.getElementById('ao-width').value = db.alertOverlay.width || 460;
  document.getElementById('ao-radius').value = db.alertOverlay.borderRadius ?? 20;
  document.getElementById('ao-bgcolor').value = db.alertOverlay.backgroundColor || '#0c0f16';
  document.getElementById('ao-bgopacity').value = db.alertOverlay.backgroundOpacity ?? 88;
  document.getElementById('ao-textcolor').value = db.alertOverlay.textColor || '#ffffff';
  document.getElementById('ao-duration').value = db.alertOverlay.durationSeconds || 6;
  document.getElementById('ao-sound-preset').value = db.alertOverlay.soundPreset || 'chime';
  document.getElementById('ao-custom-sound').value = db.alertOverlay.customSoundUrl || '';
  document.getElementById('ao-volume').value = db.alertOverlay.soundVolume ?? 70;
  document.getElementById('ao-color').value = db.alertOverlay.accentColor || '#53fc18';
  document.getElementById('ao-custom-img').value = db.alertOverlay.customImageUrl || '';
  document.getElementById('ao-css').value = db.alertOverlay.customCss || '';
  document.getElementById('ao-sound').checked = Boolean(db.alertOverlay.soundEnabled);
  document.getElementById('ao-show-icon').checked = db.alertOverlay.showIcon !== false;
  document.getElementById('ao-show-platform').checked = db.alertOverlay.showPlatformLabel !== false;
  document.getElementById('ao-tpl-follower').value = db.alertOverlay.templates.follower || '';
  document.getElementById('ao-tpl-sub').value = db.alertOverlay.templates.subscriber || '';
  document.getElementById('ao-tpl-gift').value = db.alertOverlay.templates.gift || '';
  document.getElementById('ao-tpl-raid').value = db.alertOverlay.templates.raid || '';

  renderCommandsList(db.commands || []);
  renderTimersList(db.timers || []);

  // Goals
  if (db.goalOverlay) {
    populateGoalsForm(db.goalOverlay);
  }

  // Poll Overlay Style
  if (db.pollOverlay) {
    populatePollOverlayForm(db.pollOverlay);
  }

  // Loyalty & Counters
  if (db.loyalty) {
    document.getElementById('loy-enabled').checked = Boolean(db.loyalty.enabled);
    document.getElementById('loy-gamble').checked = Boolean(db.loyalty.gambleEnabled);
    document.getElementById('loy-currency').value = db.loyalty.currencyName || 'RixPuan';
    document.getElementById('loy-ppm').value = db.loyalty.pointsPerMessage ?? 10;
    document.getElementById('loy-cd').value = db.loyalty.cooldownSeconds ?? 30;
    document.getElementById('loy-submult').value = db.loyalty.subscriberMultiplier ?? 2;
    document.getElementById('loy-maxbet').value = db.loyalty.maxGambleBet ?? 5000;
  }
  if (db.counters) {
    renderCountersList(db.counters, db.counterOverlay);
  }

  // Rewards, Music, Labels, Activity, OBS
  renderRewardsList(db.rewards || []);
  if (db.musicConfig) {
    document.getElementById('mus-enabled').checked = Boolean(db.musicConfig.enabled);
  }
  renderActivityFeed(db.activityFeed || []);
  if (db.labelsOverlay) {
    document.getElementById('lbl-theme').value = db.labelsOverlay.theme || 'glass';
    document.getElementById('lbl-fontsize').value = db.labelsOverlay.fontSize || 14;
    document.getElementById('lbl-accent').value = db.labelsOverlay.accentColor || '#53fc18';
    document.getElementById('lbl-show-fol').checked = db.labelsOverlay.showFollower !== false;
    document.getElementById('lbl-show-sub').checked = db.labelsOverlay.showSubscriber !== false;
    document.getElementById('lbl-show-tip').checked = db.labelsOverlay.showTip !== false;
    document.getElementById('lbl-show-raid').checked = Boolean(db.labelsOverlay.showRaid);
  }
  if (db.obsWs) {
    document.getElementById('obs-enabled').checked = Boolean(db.obsWs.enabled);
    document.getElementById('obs-host').value = db.obsWs.host || '127.0.0.1';
    document.getElementById('obs-port').value = db.obsWs.port || 4455;
    document.getElementById('obs-pass').value = db.obsWs.password || '';
    document.getElementById('obs-scene-cmd').value = db.obsWs.sceneCommandTrigger || '!sahne';
  }
  renderMediaRulesList(db.mediaRules || []);
  if (db.donationWebhook) {
    document.getElementById('don-wh-enabled').checked = Boolean(db.donationWebhook.enabled);
    document.getElementById('don-wh-secret').value = db.donationWebhook.secret || '';
  }
  if (db.subathon) {
    document.getElementById('sub-enabled').checked = Boolean(db.subathon.enabled);
    document.getElementById('sub-title').value = db.subathon.title || 'SUBATHON SAYACI';
    document.getElementById('sub-theme').value = db.subathon.theme || 'glass';
    document.getElementById('sub-per-sub').value = db.subathon.secondsPerSub ?? 180;
    document.getElementById('sub-per-gift').value = db.subathon.secondsPerGift ?? 180;
    document.getElementById('sub-per-tip').value = db.subathon.secondsPerTipUnit ?? 60;
  }
  if (db.wheel) {
    document.getElementById('whl-enabled').checked = Boolean(db.wheel.enabled);
    document.getElementById('whl-on-sub').checked = Boolean(db.wheel.triggerOnSub);
    document.getElementById('whl-min-tip').value = db.wheel.triggerOnMinTip ?? 0;
    document.getElementById('whl-dur').value = db.wheel.spinDurationSeconds ?? 5;
    document.getElementById('whl-segments').value = (db.wheel.segments || []).map((s) => s.label).join('\n');
  }
  if (db.discord) {
    document.getElementById('dc-enabled').checked = Boolean(db.discord.enabled);
    document.getElementById('dc-url').value = db.discord.webhookUrl || '';
    document.getElementById('dc-title').value = db.discord.streamTitle || '';
    document.getElementById('dc-stream-url').value = db.discord.streamUrl || '';
    document.getElementById('dc-msg').value = db.discord.messageTemplate || '';
  }
  if (db.viewerOverlay) {
    document.getElementById('vw-theme').value = db.viewerOverlay.theme || 'glass';
    document.getElementById('vw-fontsize').value = db.viewerOverlay.fontSize || 16;
    document.getElementById('vw-accent').value = db.viewerOverlay.accentColor || '#53fc18';
    document.getElementById('vw-show-total').checked = db.viewerOverlay.showTotal !== false;
    document.getElementById('vw-show-break').checked = db.viewerOverlay.showBreakdown !== false;
  }

  // TTS
  if (db.tts) {
    document.getElementById('tts-enabled').checked = Boolean(db.tts.enabled);
    document.getElementById('tts-read-alerts').checked = Boolean(db.tts.readAlerts);
    document.getElementById('tts-trigger').value = db.tts.commandTrigger || '!tts';
    document.getElementById('tts-role').value = db.tts.minRole || 'everyone';
    document.getElementById('tts-lang').value = db.tts.lang || 'tr-TR';
    document.getElementById('tts-rate').value = db.tts.rate ?? 1.0;
    document.getElementById('tts-volume').value = db.tts.volume ?? 85;
    document.getElementById('tts-cooldown').value = db.tts.cooldownSeconds ?? 15;
    document.getElementById('tts-maxlen').value = db.tts.maxLength ?? 200;
  }

  // Security
  if (db.security) {
    document.getElementById('sec-enabled').checked = Boolean(db.security.enabled);
  }
}

// Commands CRUD
function renderCommandsList(commands) {
  const el = document.getElementById('commands-list');
  if (!commands.length) {
    el.innerHTML = `<div style="color:var(--text-muted); font-size:13px;">Henüz komut eklenmemiş.</div>`;
    return;
  }

  el.innerHTML = commands.map((c) => `
    <div class="item-row">
      <div>
        <div style="font-weight:800; color:var(--accent); font-size:15px;">${escapeHtml(c.trigger)}</div>
        <div style="font-size:13px; margin-top:2px;">${escapeHtml(c.response)}</div>
        <div class="item-meta">
          <span class="tag" style="color:${c.enabled ? '#53fc18' : '#f87171'};">${c.enabled ? 'Aktif' : 'Pasif'}</span>
          <span class="tag">Cooldown: ${Number(c.cooldownSeconds || 0)}sn</span>
          <span class="tag">Yetki: ${escapeHtml(c.minRole)}</span>
          <span class="tag">Kullanım: ${Number(c.usageCount || 0)}</span>
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" onclick="toggleCommand('${c.id}')">${c.enabled ? '⏸️ Kapat' : '▶️ Aç'}</button>
        <button class="btn btn-primary btn-sm" onclick="testCommandById('${c.id}')">🧪 Test Et</button>
        <button class="btn btn-secondary btn-sm" onclick="editCommandById('${c.id}')">Düzenle</button>
        <button class="btn btn-danger btn-sm" onclick="deleteCommand('${c.id}')">Sil</button>
      </div>
    </div>
  `).join('');
}

function testCommandById(id) {
  const cmd = (appState?.commands || []).find((c) => c.id === id);
  if (cmd) testCommand(cmd.trigger);
}

function editCommandById(id) {
  const cmd = (appState?.commands || []).find((c) => c.id === id);
  if (cmd) editCommand(cmd);
}

async function toggleCommand(id) {
  const cmd = (appState?.commands || []).find((c) => c.id === id);
  if (!cmd) return;
  const res = await fetch('/api/commands', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...cmd, enabled: !cmd.enabled })
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.commands = data.commands;
    renderCommandsList(data.commands);
    showToast(cmd.enabled ? `"${cmd.trigger}" kapatıldı.` : `"${cmd.trigger}" aktif edildi!`);
  }
}

async function testCommand(trigger) {
  await fetch('/api/test/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'KomutTestIzleyici',
      message: trigger,
      roles: ['everyone', 'subscriber', 'vip', 'moderator', 'broadcaster']
    })
  });
  showToast(`"${trigger}" komutu simüle edildi! Bot yanıtını Canlı Sohbet ve OBS ekranında görebilirsiniz.`);
}

function editCommand(cmd) {
  document.getElementById('cmd-id').value = cmd.id;
  document.getElementById('cmd-trigger').value = cmd.trigger;
  document.getElementById('cmd-response').value = cmd.response;
  document.getElementById('cmd-cooldown').value = cmd.cooldownSeconds;
  document.getElementById('cmd-role').value = cmd.minRole;
}

function resetCommandForm() {
  document.getElementById('cmd-id').value = '';
  document.getElementById('cmd-trigger').value = '';
  document.getElementById('cmd-response').value = '';
  document.getElementById('cmd-cooldown').value = '10';
  document.getElementById('cmd-role').value = 'everyone';
}

async function saveCommand() {
  const payload = {
    id: document.getElementById('cmd-id').value || undefined,
    trigger: document.getElementById('cmd-trigger').value,
    response: document.getElementById('cmd-response').value,
    cooldownSeconds: Number(document.getElementById('cmd-cooldown').value || 10),
    minRole: document.getElementById('cmd-role').value,
    enabled: true,
    platforms: ['kick', 'twitch', 'youtube']
  };

  const res = await fetch('/api/commands', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.commands = data.commands;
    renderCommandsList(data.commands);
    resetCommandForm();
    showToast('Komut kaydedildi!');
  }
}

async function deleteCommand(id) {
  const res = await fetch(`/api/commands/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.commands = data.commands;
    renderCommandsList(data.commands);
    showToast('Komut silindi.');
  }
}

// Timers CRUD
function renderTimersList(timers) {
  const el = document.getElementById('timers-list');
  if (!timers.length) {
    el.innerHTML = `<div style="color:var(--text-muted); font-size:13px;">Henüz zamanlayıcı eklenmemiş.</div>`;
    return;
  }

  el.innerHTML = timers.map((t) => `
    <div class="item-row">
      <div>
        <div style="font-weight:800; color:var(--text-main); font-size:15px;">⏱️ ${escapeHtml(t.name)}</div>
        <div style="font-size:13px; margin-top:2px; color:var(--accent);">${escapeHtml(t.message)}</div>
        <div class="item-meta">
          <span class="tag" style="color:${t.enabled ? '#53fc18' : '#f87171'};">${t.enabled ? 'Aktif' : 'Pasif'}</span>
          <span class="tag">Her ${Number(t.intervalMinutes || 15)} dk</span>
          <span class="tag">Min. ${Number(t.minChatLines || 0)} mesaj</span>
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" onclick="toggleTimer('${t.id}')">${t.enabled ? '⏸️ Kapat' : '▶️ Aç'}</button>
        <button class="btn btn-primary btn-sm" onclick="triggerTimerNow('${t.id}')">Şimdi Gönder</button>
        <button class="btn btn-secondary btn-sm" onclick="editTimerById('${t.id}')">Düzenle</button>
        <button class="btn btn-danger btn-sm" onclick="deleteTimer('${t.id}')">Sil</button>
      </div>
    </div>
  `).join('');
}

function editTimerById(id) {
  const t = (appState?.timers || []).find((item) => item.id === id);
  if (t) editTimer(t);
}

async function toggleTimer(id) {
  const timer = (appState?.timers || []).find((t) => t.id === id);
  if (!timer) return;
  const res = await fetch('/api/timers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...timer, enabled: !timer.enabled })
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.timers = data.timers;
    renderTimersList(data.timers);
    showToast(timer.enabled ? `"${timer.name}" kapatıldı.` : `"${timer.name}" aktif edildi!`);
  }
}

function editTimer(t) {
  document.getElementById('tmr-id').value = t.id;
  document.getElementById('tmr-name').value = t.name;
  document.getElementById('tmr-message').value = t.message;
  document.getElementById('tmr-interval').value = t.intervalMinutes;
  document.getElementById('tmr-minlines').value = t.minChatLines;
}

function resetTimerForm() {
  document.getElementById('tmr-id').value = '';
  document.getElementById('tmr-name').value = '';
  document.getElementById('tmr-message').value = '';
  document.getElementById('tmr-interval').value = '15';
  document.getElementById('tmr-minlines').value = '3';
}

async function saveTimer() {
  const payload = {
    id: document.getElementById('tmr-id').value || undefined,
    name: document.getElementById('tmr-name').value,
    message: document.getElementById('tmr-message').value,
    intervalMinutes: Number(document.getElementById('tmr-interval').value || 15),
    minChatLines: Number(document.getElementById('tmr-minlines').value || 2),
    enabled: true,
    platforms: ['kick', 'twitch', 'youtube']
  };

  const res = await fetch('/api/timers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.timers = data.timers;
    renderTimersList(data.timers);
    resetTimerForm();
    showToast('Zamanlayıcı kaydedildi!');
  }
}

async function deleteTimer(id) {
  const res = await fetch(`/api/timers/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.timers = data.timers;
    renderTimersList(data.timers);
    showToast('Zamanlayıcı silindi.');
  }
}

async function triggerTimerNow(id) {
  const res = await fetch(`/api/timers/${id}/trigger`, { method: 'POST' });
  const data = await res.json();
  if (data.ok) {
    showToast('Zamanlayıcı mesajı sohbete ve OBS ekranına gönderildi!');
  }
}

// Save Platforms
async function savePlatforms() {
  const existingKick = appState?.platforms?.kick || {};
  const existingTwitch = appState?.platforms?.twitch || {};
  const existingYoutube = appState?.platforms?.youtube || {};

  const payload = {
    kick: {
      ...existingKick,
      enabled: document.getElementById('kick-enabled').checked,
      channel: document.getElementById('kick-channel').value.trim(),
      chatroomId: document.getElementById('kick-chatroom-id').value.trim(),
      clientId: document.getElementById('kick-client-id').value.trim(),
      clientSecret: document.getElementById('kick-client-secret').value.trim(),
      botToken: document.getElementById('kick-token').value.trim()
    },
    twitch: {
      ...existingTwitch,
      enabled: document.getElementById('twitch-enabled').checked,
      channel: document.getElementById('twitch-channel').value.trim(),
      clientId: document.getElementById('twitch-client-id').value.trim(),
      clientSecret: document.getElementById('twitch-client-secret').value.trim(),
      botUsername: document.getElementById('twitch-bot-user').value.trim(),
      oauthToken: document.getElementById('twitch-token').value.trim()
    },
    youtube: {
      ...existingYoutube,
      enabled: document.getElementById('yt-enabled').checked,
      channelHandleOrVideoId: document.getElementById('yt-channel').value.trim(),
      apiKey: document.getElementById('yt-apikey').value.trim(),
      clientId: document.getElementById('yt-client-id').value.trim(),
      clientSecret: document.getElementById('yt-client-secret').value.trim(),
      oauthToken: document.getElementById('yt-token').value.trim()
    }
  };

  const res = await fetch('/api/platforms', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.platforms = data.platforms;
    renderStatusCards(data.statuses);
    showToast('Platform ayarları kaydedildi ve bağlantılar yenilendi!');
  }
}

async function startOfficialOAuth(platform) {
  await savePlatforms();
  if (platform === 'kick') {
    const clientId = document.getElementById('kick-client-id').value.trim();
    const clientSecret = document.getElementById('kick-client-secret').value.trim();
    if (!clientId || !clientSecret) {
      openTokenWizard();
      showToast('Lütfen önce Kick Developer App Client ID ve Client Secret bilgilerini girin.');
      return;
    }
    window.location.href = `/auth/kick/login?clientId=${encodeURIComponent(clientId)}`;
  } else if (platform === 'twitch') {
    const clientId = document.getElementById('twitch-client-id').value.trim();
    const clientSecret = document.getElementById('twitch-client-secret').value.trim();
    if (!clientId || !clientSecret) {
      openTokenWizard();
      showToast('Lütfen önce Twitch Developer Console Client ID ve Client Secret bilgilerini girin.');
      return;
    }
    window.location.href = `/auth/twitch/login?clientId=${encodeURIComponent(clientId)}`;
  } else if (platform === 'youtube') {
    const clientId = document.getElementById('yt-client-id').value.trim();
    const clientSecret = document.getElementById('yt-client-secret').value.trim();
    if (!clientId || !clientSecret) {
      openTokenWizard();
      showToast('Lütfen önce Google Cloud OAuth Client ID ve Client Secret bilgilerini girin.');
      return;
    }
    window.location.href = `/auth/youtube/login?clientId=${encodeURIComponent(clientId)}`;
  }
}

async function lookupKickChatroom() {
  const slug = document.getElementById('kick-channel').value.trim();
  if (!slug) {
    showToast('Lütfen önce Kick kanal adını yazın.');
    return;
  }

  const res = await fetch(`/api/kick/lookup/${encodeURIComponent(slug)}`);
  const data = await res.json();
  if (data.ok && data.broadcasterUserId) {
    document.getElementById('kick-chatroom-id').value = data.broadcasterUserId;
    showToast(`Resmi Kick Broadcaster User ID doğrulandı: ${data.broadcasterUserId}`);
  } else {
    showToast(data.error || 'Resmi API sorgusu için önce OAuth 2.1 girişi yapın.');
  }
}

// Save Moderation
async function saveModeration() {
  const payload = {
    enabled: document.getElementById('mod-enabled').checked,
    blockLinks: document.getElementById('mod-links').checked,
    whitelistedDomains: document.getElementById('mod-whitelist').value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    maxCapsPercent: Number(document.getElementById('mod-caps').value || 80),
    maxCapsMinLength: 15,
    maxEmotes: Math.max(0, Number(document.getElementById('mod-max-emotes').value ?? 15)),
    action: document.getElementById('mod-action').value,
    timeoutSeconds: Math.max(5, Number(document.getElementById('mod-timeout-sec').value || 60)),
    warningMessage: document.getElementById('mod-warning').value,
    bannedWords: document.getElementById('mod-badwords').value
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
  };

  const res = await fetch('/api/moderation', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    showToast('Moderasyon ayarları kaydedildi!');
  }
}

// Save Chat Overlay
async function saveChatOverlay() {
  const payload = {
    theme: document.getElementById('co-theme').value,
    animation: document.getElementById('co-anim').value,
    fontFamily: document.getElementById('co-font').value,
    fontSize: Number(document.getElementById('co-fontsize').value || 16),
    maxWidth: Math.max(0, Number(document.getElementById('co-maxwidth').value ?? 460)),
    borderRadius: Math.max(0, Number(document.getElementById('co-radius').value ?? 10)),
    messageGap: Math.max(0, Number(document.getElementById('co-gap').value ?? 8)),
    alignment: document.getElementById('co-align').value,
    backgroundColor: document.getElementById('co-bgcolor').value || '#0f1219',
    backgroundOpacity: Math.max(0, Math.min(100, Number(document.getElementById('co-bgopacity').value ?? 72))),
    textColor: document.getElementById('co-textcolor').value || '#f4f6fb',
    fadeOutSeconds: Number(document.getElementById('co-fade').value ?? 20),
    maxMessages: Number(document.getElementById('co-max').value || 8),
    showPlatformIcon: document.getElementById('co-platform-icon').checked,
    showBadges: document.getElementById('co-badges').checked,
    showTimestamps: document.getElementById('co-timestamps').checked,
    hideBotMessages: document.getElementById('co-hide-bot').checked,
    hideCommands: document.getElementById('co-hide-cmds').checked,
    customCss: document.getElementById('co-css').value
  };

  await fetch('/api/overlays/chat', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  showToast('OBS Chat Overlay güncellendi!');
}

// Save Alert Overlay
async function saveAlertOverlay() {
  const payload = {
    theme: document.getElementById('ao-theme').value,
    animation: document.getElementById('ao-anim').value,
    fontFamily: document.getElementById('ao-font').value,
    fontSize: Number(document.getElementById('ao-fontsize').value || 24),
    width: Math.max(200, Number(document.getElementById('ao-width').value || 460)),
    borderRadius: Math.max(0, Number(document.getElementById('ao-radius').value ?? 20)),
    backgroundColor: document.getElementById('ao-bgcolor').value || '#0c0f16',
    backgroundOpacity: Math.max(0, Math.min(100, Number(document.getElementById('ao-bgopacity').value ?? 88))),
    textColor: document.getElementById('ao-textcolor').value || '#ffffff',
    showIcon: document.getElementById('ao-show-icon').checked,
    showPlatformLabel: document.getElementById('ao-show-platform').checked,
    customImageUrl: document.getElementById('ao-custom-img').value.trim(),
    customCss: document.getElementById('ao-css').value,
    durationSeconds: Number(document.getElementById('ao-duration').value || 6),
    soundPreset: document.getElementById('ao-sound-preset').value || 'chime',
    customSoundUrl: document.getElementById('ao-custom-sound').value.trim(),
    soundVolume: Number(document.getElementById('ao-volume').value ?? 70),
    accentColor: document.getElementById('ao-color').value || '#53fc18',
    soundEnabled: document.getElementById('ao-sound').checked,
    templates: {
      follower: document.getElementById('ao-tpl-follower').value,
      subscriber: document.getElementById('ao-tpl-sub').value,
      gift: document.getElementById('ao-tpl-gift').value,
      raid: document.getElementById('ao-tpl-raid').value,
      tip: '{user} {amount} destek gönderdi!'
    }
  };

  await fetch('/api/overlays/alerts', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  showToast('OBS Bildirim ayarları kaydedildi!');
}

// Simulation functions
async function sendSimMessage(platform, username, message) {
  await fetch('/api/test/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform, username, message })
  });
  showToast(`Test mesajı gönderildi (${platform.toUpperCase()})`);
}

async function sendBroadcasterSim() {
  await fetch('/api/test/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'YayinciKral',
      color: '#ff1744',
      message: 'Arkadaşlar yayına hoş geldiniz! Ses ve görüntü nasıl?',
      badges: [
        { type: 'broadcaster', label: 'YAYINCI' },
        { type: 'moderator', label: 'MOD' }
      ],
      roles: ['everyone', 'broadcaster', 'moderator']
    })
  });
  showToast('Yayıncı/Moderatör rozetli test mesajı gönderildi!');
}

async function sendBurstTest() {
  await fetch('/api/test/burst', { method: 'POST' });
  showToast('6 adet ardışık sohbet mesajı simülasyonu başlatıldı!');
}

async function sendRealBotTest(platform) {
  const res = await fetch('/api/test/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform,
      message: '🤖 [OpenRix Bot Test] Sunucu bağlantısı ve mesaj yazma yetkisi aktif!',
      sendToRealChat: true
    })
  });
  const data = await res.json();
  if (data.ok) {
    showToast(`Gerçek ${platform.toUpperCase()} sohbetine bot mesajı gönderildi!`);
  } else {
    showToast(`Hata: ${platform.toUpperCase()} sohbetine yazılamadı. Kanal adı ve Bot Token bilgisini kontrol edin.`);
  }
}

async function testAutoMod(type) {
  if (type === 'badword') {
    const firstBadWord =
      document.getElementById('mod-badwords').value.split('\n').map((s) => s.trim()).find(Boolean) ||
      'spamkelime1';
    await fetch('/api/test/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: 'kick',
        username: 'ToksikIzleyici',
        message: `Bu mesajda yasaklı kelime var: ${firstBadWord}`,
        roles: ['everyone']
      })
    });
    showToast(`Yasaklı kelime ("${firstBadWord}") içeren test mesajı gönderildi.`);
  } else if (type === 'link') {
    await fetch('/api/test/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: 'kick',
        username: 'ReklamciBot',
        message: 'Bedava ödül için hemen tıklayın: https://sahtesitelinki.xyz/odul',
        roles: ['everyone']
      })
    });
    showToast('İzinsiz link içeren test mesajı gönderildi (Link engelleme açıksa engellenir).');
  } else if (type === 'caps') {
    await fetch('/api/test/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: 'kick',
        username: 'BagiranIzleyici',
        message: 'HEYOOOO BÜTÜN HARFLER BÜYÜK ÇOK FENA BAĞIRIYORUM ŞU ANDA BAKIN!!!',
        roles: ['everyone']
      })
    });
    showToast('Aşırı CAPS içeren test mesajı gönderildi.');
  } else if (type === 'emotes') {
    await fetch('/api/test/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: 'kick',
        username: 'EmoteSpamci',
        message: '🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥',
        roles: ['everyone']
      })
    });
    showToast('Aşırı Emote/Emoji içeren test mesajı gönderildi.');
  } else {
    await sendSimMessage('kick', 'TemizIzleyici', 'Selamlar, kurallara uygun tertemiz bir mesaj! 😊');
  }
}

function appendAutoModLog(entry) {
  const feed = document.getElementById('automod-log-feed');
  if (!feed) return;
  const div = document.createElement('div');
  div.className = 'feed-msg';
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  div.innerHTML = `
    <span style="color:#f87171; font-weight:700;">[ENGELLENDİ - ${escapeHtml(entry.reason)}${entry.timedOut ? ' + TIMEOUT' : ''}]</span>
    <span style="color:var(--text-muted); font-size:11px;">${time}</span>
    <strong>${escapeHtml(entry.message?.displayName || 'User')}:</strong>
    <span style="text-decoration:line-through; color:var(--text-muted);">${escapeHtml(entry.message?.message || '')}</span>
  `;
  feed.appendChild(div);
  feed.scrollTop = feed.scrollHeight;
}

async function sendCustomSim() {
  const input = document.getElementById('custom-sim-text');
  const text = input.value.trim();
  if (!text) return;
  await sendSimMessage('kick', 'YayıncıTest', text);
  input.value = '';
}

async function sendSimAlert(platform, type, username, amount) {
  await fetch('/api/test/alert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform, type, username, amount })
  });
  showToast('Test bildirimi gönderildi!');
}

async function clearOverlayChat() {
  await fetch('/api/test/clear', { method: 'POST' });
  document.getElementById('dashboard-chat-feed').innerHTML = '';
  showToast('OBS sohbet ekranı temizlendi.');
}

function openTokenWizard() {
  document.getElementById('token-wizard-modal').classList.add('open');
}

function closeTokenWizard() {
  document.getElementById('token-wizard-modal').classList.remove('open');
}

async function openNetworkGuide() {
  document.getElementById('network-guide-modal').classList.add('open');
  switchNetTab('lan');
  try {
    const res = await fetch('/api/network-info');
    if (!res.ok) return;
    const info = await res.json();
    if (info.ok) {
      const dashEl = document.getElementById('net-lan-dashboard');
      const chatEl = document.getElementById('net-lan-chat');
      const dockEl = document.getElementById('net-lan-dock');
      if (dashEl) dashEl.textContent = info.lanDashboardUrl;
      if (chatEl) chatEl.textContent = info.lanChatOverlayUrl;
      if (dockEl) dockEl.textContent = info.lanDockUrl;
      const warnEl = document.getElementById('net-security-warn');
      if (warnEl) {
        warnEl.style.display = info.panelLocked ? 'none' : 'block';
      }
    }
  } catch {
    // Ignore transient network info error
  }
}

function closeNetworkGuide() {
  document.getElementById('network-guide-modal').classList.remove('open');
}

function switchNetTab(tab) {
  const lanPane = document.getElementById('net-pane-lan');
  const wanPane = document.getElementById('net-pane-wan');
  const lanBtn = document.getElementById('net-tab-btn-lan');
  const wanBtn = document.getElementById('net-tab-btn-wan');
  if (!lanPane || !wanPane) return;

  const isLan = tab === 'lan';
  lanPane.style.display = isLan ? 'block' : 'none';
  wanPane.style.display = isLan ? 'none' : 'block';
  if (lanBtn) lanBtn.className = isLan ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
  if (wanBtn) wanBtn.className = isLan ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm';
}

// ==================== GOALS ====================
function populateGoalsForm(goalOverlay) {
  const select = document.getElementById('goal-active-select');
  if (!select) return;
  const goals = goalOverlay.goals || [];
  select.innerHTML = goals
    .map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.title)} (${Number(g.current || 0)}/${Number(g.target || 1)})</option>`)
    .join('');
  select.value = goalOverlay.activeGoalId || (goals[0]?.id || '');
  document.getElementById('goal-theme').value = goalOverlay.theme || 'glass';
  document.getElementById('goal-font').value = goalOverlay.fontFamily || 'Inter';
  document.getElementById('goal-fontsize').value = goalOverlay.fontSize || 16;
  document.getElementById('goal-width').value = goalOverlay.width || 520;
  document.getElementById('goal-barheight').value = goalOverlay.barHeight || 18;
  document.getElementById('goal-radius').value = goalOverlay.borderRadius ?? 16;
  document.getElementById('goal-bgcolor').value = goalOverlay.backgroundColor || '#0d1119';
  document.getElementById('goal-bgopacity').value = goalOverlay.backgroundOpacity ?? 80;
  document.getElementById('goal-textcolor').value = goalOverlay.textColor || '#ffffff';
  document.getElementById('goal-show-title').checked = goalOverlay.showTitle !== false;
  document.getElementById('goal-show-count').checked = goalOverlay.showCount !== false;
  document.getElementById('goal-show-pct').checked = goalOverlay.showPercentage !== false;
  document.getElementById('goal-css').value = goalOverlay.customCss || '';
  loadSelectedGoalIntoForm();
}

function loadSelectedGoalIntoForm() {
  const goalOverlay = appState?.goalOverlay;
  if (!goalOverlay) return;
  const selectedId = document.getElementById('goal-active-select').value;
  const g = (goalOverlay.goals || []).find((item) => item.id === selectedId) || goalOverlay.goals?.[0];
  if (!g) return;
  document.getElementById('goal-title').value = g.title || '';
  document.getElementById('goal-type').value = g.type || 'follower';
  document.getElementById('goal-color').value = g.accentColor || '#53fc18';
  document.getElementById('goal-current').value = g.current ?? 0;
  document.getElementById('goal-target').value = g.target ?? 100;
  document.getElementById('goal-auto-inc').checked = Boolean(g.autoIncrement);
}

async function saveGoals() {
  const goalOverlay = appState?.goalOverlay || { activeGoalId: '', theme: 'glass', showPercentage: true, goals: [] };
  const selectedId = document.getElementById('goal-active-select').value;
  const updatedGoals = (goalOverlay.goals || []).map((g) => {
    if (g.id !== selectedId) return g;
    return {
      ...g,
      title: document.getElementById('goal-title').value.trim() || g.title,
      type: document.getElementById('goal-type').value,
      accentColor: document.getElementById('goal-color').value,
      current: Math.max(0, Number(document.getElementById('goal-current').value || 0)),
      target: Math.max(1, Number(document.getElementById('goal-target').value || 100)),
      autoIncrement: document.getElementById('goal-auto-inc').checked
    };
  });

  const payload = {
    activeGoalId: selectedId,
    theme: document.getElementById('goal-theme').value,
    fontFamily: document.getElementById('goal-font').value,
    fontSize: Number(document.getElementById('goal-fontsize').value || 16),
    width: Math.max(200, Number(document.getElementById('goal-width').value || 520)),
    barHeight: Math.max(6, Number(document.getElementById('goal-barheight').value || 18)),
    borderRadius: Math.max(0, Number(document.getElementById('goal-radius').value ?? 16)),
    backgroundColor: document.getElementById('goal-bgcolor').value || '#0d1119',
    backgroundOpacity: Math.max(0, Math.min(100, Number(document.getElementById('goal-bgopacity').value ?? 80))),
    textColor: document.getElementById('goal-textcolor').value || '#ffffff',
    showTitle: document.getElementById('goal-show-title').checked,
    showCount: document.getElementById('goal-show-count').checked,
    showPercentage: document.getElementById('goal-show-pct').checked,
    customCss: document.getElementById('goal-css').value,
    goals: updatedGoals
  };

  const res = await fetch('/api/overlays/goals', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    appState.goalOverlay = data.goalOverlay;
    populateGoalsForm(data.goalOverlay);
    showToast('🎯 Hedef çubuğu ayarları kaydedildi ve OBS güncellendi!');
  }
}

async function adjustActiveGoal(delta, absoluteVal) {
  const selectedId = document.getElementById('goal-active-select').value;
  if (!selectedId) return;
  const body = typeof absoluteVal === 'number' ? { current: absoluteVal } : { delta };
  const res = await fetch(`/api/goals/${encodeURIComponent(selectedId)}/adjust`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (data.ok) {
    appState.goalOverlay = data.goalOverlay;
    populateGoalsForm(data.goalOverlay);
  }
}

async function createNewGoal() {
  const title = window.prompt('Yeni hedef başlığı:', 'Özel Hedef');
  if (!title) return;
  const res = await fetch('/api/goals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, type: 'custom', current: 0, target: 100, accentColor: '#00e5ff' })
  });
  const data = await res.json();
  if (data.ok) {
    appState.goalOverlay = data.goalOverlay;
    populateGoalsForm(data.goalOverlay);
    showToast(`🎯 "${title}" hedefi oluşturuldu!`);
  }
}

async function deleteSelectedGoal() {
  const selectedId = document.getElementById('goal-active-select').value;
  if (!selectedId) return;
  const res = await fetch(`/api/goals/${encodeURIComponent(selectedId)}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.ok) {
    appState.goalOverlay = data.goalOverlay;
    populateGoalsForm(data.goalOverlay);
    showToast('Hedef silindi.');
  } else {
    showToast(data.error || 'Hedef silinemedi.');
  }
}

function copySelectedGoalUrl() {
  const selectedId = document.getElementById('goal-active-select').value;
  if (!selectedId) return;
  const url = `${window.location.origin}/overlay/goals?id=${encodeURIComponent(selectedId)}`;
  navigator.clipboard.writeText(url);
  showToast('🔗 Bu hedefe özel OBS linki kopyalandı!');
}

// ==================== GIVEAWAY ====================
function renderGiveaway(gw) {
  if (!gw) return;
  const pill = document.getElementById('gw-status-pill');
  if (pill) {
    pill.textContent = gw.active ? 'Aktif (Açık)' : 'Pasif';
    pill.className = `status-pill ${gw.active ? 'status-online' : 'status-offline'}`;
  }
  const countEl = document.getElementById('gw-count');
  if (countEl) countEl.textContent = String((gw.participants || []).length);

  const listEl = document.getElementById('gw-participants');
  if (listEl) {
    listEl.innerHTML = (gw.participants || []).length
      ? gw.participants
          .map(
            (p) =>
              `<div class="feed-msg"><span class="tag">${escapeHtml(p.platform.toUpperCase())}</span> <strong>${escapeHtml(p.displayName)}</strong> ${
                p.isSubscriber ? '<span class="tag" style="color:#53fc18;">SUB x' + Number(gw.subscriberMultiplier || 2) + '</span>' : ''
              }</div>`
          )
          .join('')
      : '<div style="color:var(--text-muted); font-size:12px;">Henüz katılımcı yok.</div>';
  }

  const winEl = document.getElementById('gw-winners');
  if (winEl) {
    winEl.innerHTML = (gw.winners || []).length
      ? gw.winners
          .map(
            (w) =>
              `<div class="feed-msg">🏆 <strong style="color:#53fc18;">${escapeHtml(w.displayName)}</strong> <span class="tag">${escapeHtml(w.platform.toUpperCase())}</span></div>`
          )
          .join('')
      : '<div style="color:var(--text-muted); font-size:12px;">Henüz kazanan çekilmedi.</div>';
  }
}

async function startGiveaway() {
  const res = await fetch('/api/giveaway/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: document.getElementById('gw-title').value,
      keyword: document.getElementById('gw-keyword').value,
      subscriberMultiplier: Number(document.getElementById('gw-sub-mult').value || 2)
    })
  });
  const data = await res.json();
  if (data.ok) {
    renderGiveaway(data.giveaway);
    showToast('🎁 Çekiliş başlatıldı ve sohbete duyuruldu!');
  }
}

async function stopGiveaway() {
  const res = await fetch('/api/giveaway/stop', { method: 'POST' });
  const data = await res.json();
  if (data.ok) {
    renderGiveaway(data.giveaway);
    showToast('Çekiliş katılımı kapatıldı.');
  }
}

async function drawGiveawayWinner() {
  const res = await fetch('/api/giveaway/draw', { method: 'POST' });
  const data = await res.json();
  if (data.ok) {
    renderGiveaway(data.giveaway);
    showToast(`🏆 Kazanan: ${data.winner.displayName}!`);
  } else {
    showToast(data.error || 'Katılımcı yok.');
  }
}

async function resetGiveaway() {
  const res = await fetch('/api/giveaway/reset', { method: 'POST' });
  const data = await res.json();
  if (data.ok) {
    renderGiveaway(data.giveaway);
    showToast('Çekiliş sıfırlandı.');
  }
}

async function simulateGiveawayJoin() {
  const kw = document.getElementById('gw-keyword').value.trim() || '!katil';
  const randName = 'Izleyici_' + Math.floor(100 + Math.random() * 900);
  await sendSimMessage('kick', randName, kw);
}

// ==================== LIVE POLL ====================
function renderPollStatus(poll) {
  const pill = document.getElementById('poll-status-pill');
  if (!pill || !poll) return;
  pill.textContent = poll.active ? `Aktif (${poll.totalVotes} oy)` : 'Pasif';
  pill.className = `status-pill ${poll.active ? 'status-online' : 'status-offline'}`;
}

async function startPoll() {
  const question = document.getElementById('poll-question').value.trim();
  const options = document
    .getElementById('poll-options')
    .value.split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const durationSeconds = Number(document.getElementById('poll-duration').value || 0);

  const res = await fetch('/api/poll/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, options, durationSeconds })
  });
  const data = await res.json();
  if (data.ok) {
    renderPollStatus(data.poll);
    showToast('📊 Canlı anket başlatıldı!');
  } else {
    showToast(data.error || 'Anket başlatılamadı.');
  }
}

async function stopPoll() {
  const res = await fetch('/api/poll/stop', { method: 'POST' });
  const data = await res.json();
  if (data.ok) {
    renderPollStatus(data.poll);
    showToast('Anket oylaması bitirildi.');
  }
}

async function resetPoll() {
  const res = await fetch('/api/poll/reset', { method: 'POST' });
  const data = await res.json();
  if (data.ok) {
    renderPollStatus(data.poll);
    showToast('Anket OBS ekranından kaldırıldı.');
  }
}

async function simulatePollVote() {
  const choice = Math.floor(1 + Math.random() * 3);
  const randName = 'OyVeren_' + Math.floor(100 + Math.random() * 900);
  await sendSimMessage('kick', randName, `!${choice}`);
}

function populatePollOverlayForm(cfg) {
  if (!cfg || !document.getElementById('poll-theme')) return;
  document.getElementById('poll-theme').value = cfg.theme || 'glass';
  document.getElementById('poll-font').value = cfg.fontFamily || 'Inter';
  document.getElementById('poll-width').value = cfg.width || 460;
  document.getElementById('poll-fontsize').value = cfg.fontSize || 15;
  document.getElementById('poll-radius').value = cfg.borderRadius ?? 18;
  document.getElementById('poll-bgopacity').value = cfg.backgroundOpacity ?? 86;
  document.getElementById('poll-accent').value = cfg.accentColor || '#53fc18';
  document.getElementById('poll-bgcolor').value = cfg.backgroundColor || '#0d1119';
  document.getElementById('poll-textcolor').value = cfg.textColor || '#ffffff';
  document.getElementById('poll-show-pct').checked = cfg.showPercentage !== false;
  document.getElementById('poll-show-votes').checked = cfg.showVoteCount !== false;
  document.getElementById('poll-show-hint').checked = cfg.showHint !== false;
  document.getElementById('poll-css').value = cfg.customCss || '';
}

async function savePollOverlay() {
  const payload = {
    theme: document.getElementById('poll-theme').value,
    fontFamily: document.getElementById('poll-font').value,
    width: Math.max(240, Number(document.getElementById('poll-width').value || 460)),
    fontSize: Number(document.getElementById('poll-fontsize').value || 15),
    borderRadius: Math.max(0, Number(document.getElementById('poll-radius').value ?? 18)),
    backgroundOpacity: Math.max(0, Math.min(100, Number(document.getElementById('poll-bgopacity').value ?? 86))),
    accentColor: document.getElementById('poll-accent').value || '#53fc18',
    backgroundColor: document.getElementById('poll-bgcolor').value || '#0d1119',
    textColor: document.getElementById('poll-textcolor').value || '#ffffff',
    showPercentage: document.getElementById('poll-show-pct').checked,
    showVoteCount: document.getElementById('poll-show-votes').checked,
    showHint: document.getElementById('poll-show-hint').checked,
    customCss: document.getElementById('poll-css').value
  };
  const res = await fetch('/api/overlays/poll', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.pollOverlay = data.pollOverlay;
    showToast('📊 Anket overlay görünümü güncellendi!');
  }
}

// ==================== TTS ====================
async function saveTts() {
  const payload = {
    enabled: document.getElementById('tts-enabled').checked,
    readAlerts: document.getElementById('tts-read-alerts').checked,
    commandTrigger: document.getElementById('tts-trigger').value.trim() || '!tts',
    minRole: document.getElementById('tts-role').value,
    lang: document.getElementById('tts-lang').value,
    rate: Number(document.getElementById('tts-rate').value || 1.0),
    volume: Number(document.getElementById('tts-volume').value ?? 85),
    cooldownSeconds: Number(document.getElementById('tts-cooldown').value ?? 15),
    maxLength: Number(document.getElementById('tts-maxlen').value || 200)
  };
  const res = await fetch('/api/tts', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    appState.tts = data.tts;
    showToast('🔊 TTS ayarları kaydedildi!');
  }
}

async function testTts() {
  await fetch('/api/test/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'OpenRix',
      text: 'Merhaba! OpenRix yerel sesli okuma testi başarıyla çalışıyor.'
    })
  });
  showToast('🔊 Test TTS sesi OBS Alert Overlay üzerinden gönderildi!');
}

// ==================== SECURITY & BACKUP ====================
async function saveSecurity() {
  const enabled = document.getElementById('sec-enabled').checked;
  const password = document.getElementById('sec-password').value.trim();
  const res = await fetch('/api/security', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled, password })
  });
  const data = await res.json();
  if (data.ok) {
    document.getElementById('sec-password').value = '';
    showToast(enabled ? '🔒 Panel şifre koruması aktif edildi!' : '🔓 Panel şifre koruması kapatıldı.');
  } else {
    showToast(data.error || 'Güvenlik ayarı kaydedilemedi.');
  }
}

async function logoutPanel() {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.reload();
}

async function submitPanelLogin() {
  const password = document.getElementById('auth-login-password').value;
  const errEl = document.getElementById('auth-login-error');
  errEl.textContent = '';

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  const data = await res.json();
  if (data.ok) {
    document.getElementById('auth-lock-modal').classList.remove('open');
    document.getElementById('auth-login-password').value = '';
    await initDashboard();
  } else {
    errEl.textContent = data.error || 'Hatalı şifre!';
  }
}

async function restoreBackupFile(input) {
  const file = input.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const res = await fetch('/api/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed)
    });
    const data = await res.json();
    if (data.ok) {
      appState = data.db;
      populateForms(appState);
      renderStatusCards(data.statuses);
      showToast('💾 Yedek başarıyla geri yüklendi!');
    } else {
      showToast(data.error || 'Yedek geri yüklenemedi.');
    }
  } catch (err) {
    showToast('Geçersiz JSON yedek dosyası.');
  } finally {
    input.value = '';
  }
}

// ==================== LOYALTY & COUNTERS ====================
function renderLeaderboard(list) {
  const el = document.getElementById('loyalty-leaderboard');
  if (!el) return;
  const cur = appState?.loyalty?.currencyName || 'RixPuan';
  if (!Array.isArray(list) || list.length === 0) {
    el.innerHTML = '<div style="color:var(--text-muted); font-size:12px;">Henüz puan kazanan izleyici yok.</div>';
    return;
  }
  el.innerHTML = list
    .map(
      (u, idx) =>
        `<div class="feed-msg"><strong>#${idx + 1}</strong> <span class="tag">${escapeHtml((u.platform || 'kick').toUpperCase())}</span> <strong>${escapeHtml(u.displayName || u.username)}</strong> — <span style="color:#53fc18; font-weight:800;">${Number(u.points || 0)} ${escapeHtml(cur)}</span></div>`
    )
    .join('');
}

async function saveLoyaltyConfig() {
  const payload = {
    enabled: document.getElementById('loy-enabled').checked,
    gambleEnabled: document.getElementById('loy-gamble').checked,
    currencyName: document.getElementById('loy-currency').value.trim() || 'RixPuan',
    pointsPerMessage: Math.max(1, Number(document.getElementById('loy-ppm').value || 10)),
    cooldownSeconds: Math.max(0, Number(document.getElementById('loy-cd').value ?? 30)),
    subscriberMultiplier: Math.max(1, Number(document.getElementById('loy-submult').value || 2)),
    maxGambleBet: Math.max(10, Number(document.getElementById('loy-maxbet').value || 5000))
  };
  const res = await fetch('/api/loyalty/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.loyalty = data.loyalty;
    showToast('🪙 Sadakat puanı ayarları kaydedildi!');
  }
}

async function adjustLoyaltyUser() {
  const username = document.getElementById('loy-adj-user').value.trim();
  const delta = Number(document.getElementById('loy-adj-delta').value || 0);
  if (!username || !delta) {
    showToast('Kullanıcı adı ve puan miktarı girin.');
    return;
  }
  const res = await fetch('/api/loyalty/adjust', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, delta })
  });
  const data = await res.json();
  if (data.ok) {
    renderLeaderboard(data.leaderboard);
    document.getElementById('loy-adj-delta').value = '';
    showToast(`🪙 ${username} puanı güncellendi!`);
  }
}

async function resetLoyalty() {
  if (!window.confirm('Tüm izleyici puanları sıfırlansın mı?')) return;
  const res = await fetch('/api/loyalty/reset', { method: 'POST' });
  const data = await res.json();
  if (data.ok) {
    renderLeaderboard([]);
    showToast('Tüm puanlar sıfırlandı.');
  }
}

function renderCountersList(counters, counterOverlay) {
  const listEl = document.getElementById('counters-list');
  const selEl = document.getElementById('cnt-active-select');
  if (listEl) {
    listEl.innerHTML = (counters || []).length
      ? counters
          .map(
            (c) => `
        <div class="item-row">
          <div>
            <div style="font-weight:800; color:var(--text-main);">${escapeHtml(c.name)} <span class="tag">${escapeHtml(c.command)}</span></div>
            <div style="font-size:18px; font-weight:900; color:${escapeHtml(c.accentColor || '#53fc18')};">${Number(c.value || 0)}</div>
          </div>
          <div style="display:flex; gap:6px;">
            <button class="btn btn-primary btn-sm" onclick="adjustCounter('${c.id}', 1)">+1</button>
            <button class="btn btn-secondary btn-sm" onclick="adjustCounter('${c.id}', -1)">-1</button>
            <button class="btn btn-secondary btn-sm" onclick="adjustCounter('${c.id}', 0, 0)">0</button>
            <button class="btn btn-danger btn-sm" onclick="deleteCounter('${c.id}')">Sil</button>
          </div>
        </div>`
          )
          .join('')
      : '<div style="color:var(--text-muted); font-size:12px;">Henüz sayaç yok.</div>';
  }
  if (selEl) {
    selEl.innerHTML = (counters || [])
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.command)})</option>`)
      .join('');
    if (counterOverlay) {
      selEl.value = counterOverlay.activeCounterId || counters?.[0]?.id || '';
      document.getElementById('cnt-theme').value = counterOverlay.theme || 'glass';
      document.getElementById('cnt-fontsize').value = counterOverlay.fontSize || 22;
    }
  }
}

async function createCounter() {
  const name = document.getElementById('cnt-new-name').value.trim();
  const command = document.getElementById('cnt-new-cmd').value.trim();
  if (!name || !command) {
    showToast('Sayaç adı ve komut girin.');
    return;
  }
  const res = await fetch('/api/counters', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, command, value: 0, accentColor: '#53fc18' })
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.counters = data.counters;
    renderCountersList(data.counters, appState?.counterOverlay);
    document.getElementById('cnt-new-name').value = '';
    document.getElementById('cnt-new-cmd').value = '';
    showToast('🔢 Yeni sayaç eklendi!');
  }
}

async function adjustCounter(id, delta, absoluteVal) {
  const body = typeof absoluteVal === 'number' ? { value: absoluteVal } : { delta };
  const res = await fetch(`/api/counters/${encodeURIComponent(id)}/adjust`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.counters = data.counters;
    renderCountersList(data.counters, appState?.counterOverlay);
  }
}

async function deleteCounter(id) {
  const res = await fetch(`/api/counters/${encodeURIComponent(id)}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.counters = data.counters;
    renderCountersList(data.counters, appState?.counterOverlay);
    showToast('Sayaç silindi.');
  }
}

async function saveCounterOverlay() {
  const existing = appState?.counterOverlay || {};
  const payload = {
    ...existing,
    activeCounterId: document.getElementById('cnt-active-select').value,
    theme: document.getElementById('cnt-theme').value,
    fontSize: Number(document.getElementById('cnt-fontsize').value || 22)
  };
  const res = await fetch('/api/overlays/counters', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok && appState) {
    appState.counterOverlay = data.counterOverlay;
    showToast('🔢 Sayaç overlay güncellendi!');
  }
}

// ==================== REWARDS, MUSIC, ACTIVITY, OBS ====================
function renderRewardsList(rewards) {
  const el = document.getElementById('rewards-list');
  if (!el) return;
  if (!Array.isArray(rewards) || rewards.length === 0) {
    el.innerHTML = '<div style="color:var(--text-muted); font-size:12px;">Henüz ödül tanımlanmadı.</div>';
    return;
  }
  el.innerHTML = rewards
    .map(
      (r) => `
    <div class="item-row">
      <div>
        <div style="font-weight:800;">🎬 ${escapeHtml(r.name)} <span class="tag">!odul ${escapeHtml(r.command)}</span></div>
        <div class="item-meta">
          <span class="tag" style="color:${r.enabled !== false ? '#53fc18' : '#f87171'};">${r.enabled !== false ? 'Aktif' : 'Pasif'}</span>
          <span class="tag" style="color:#53fc18;">${Number(r.cost || 0)} puan</span>
          ${r.obsScene ? `<span class="tag">OBS: ${escapeHtml(r.obsScene)}</span>` : ''}
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" onclick="toggleReward('${r.id}')">${r.enabled !== false ? '⏸️ Kapat' : '▶️ Aç'}</button>
        <button class="btn btn-primary btn-sm" onclick="testReward('${r.id}')">🧪 Test</button>
        <button class="btn btn-danger btn-sm" onclick="deleteReward('${r.id}')">Sil</button>
      </div>
    </div>`
    )
    .join('');
}

async function toggleReward(id) {
  const rew = (appState?.rewards || []).find((r) => r.id === id);
  if (!rew) return;
  const res = await fetch('/api/rewards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...rew, enabled: rew.enabled === false })
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.rewards = data.rewards;
    renderRewardsList(data.rewards);
    showToast(rew.enabled === false ? `"${rew.name}" aktif edildi!` : `"${rew.name}" kapatıldı.`);
  }
}

async function createReward() {
  const payload = {
    name: document.getElementById('rew-name').value.trim(),
    command: document.getElementById('rew-cmd').value.trim(),
    cost: Number(document.getElementById('rew-cost').value || 50),
    durationSeconds: Number(document.getElementById('rew-dur').value || 5),
    obsScene: document.getElementById('rew-scene').value.trim(),
    imageUrl: document.getElementById('rew-img').value.trim(),
    soundUrl: document.getElementById('rew-snd').value.trim(),
    enabled: true
  };
  const res = await fetch('/api/rewards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.rewards = data.rewards;
    renderRewardsList(data.rewards);
    document.getElementById('rew-name').value = '';
    document.getElementById('rew-cmd').value = '';
    showToast('🎬 Yeni puan ödülü eklendi!');
  } else {
    showToast(data.error || 'Ödül eklenemedi.');
  }
}

async function deleteReward(id) {
  const res = await fetch(`/api/rewards/${encodeURIComponent(id)}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.rewards = data.rewards;
    renderRewardsList(data.rewards);
    showToast('Ödül silindi.');
  }
}

async function testReward(id) {
  await fetch(`/api/rewards/${encodeURIComponent(id)}/test`, { method: 'POST' });
  showToast('🎬 Ödül testi OBS Alert Overlay ekranına gönderildi!');
}

let lastEmbedVideoId = '';
function renderMusicQueue(q) {
  const wrap = document.getElementById('music-player-wrap');
  const iframe = document.getElementById('music-yt-embed');
  const list = document.getElementById('music-queue-list');
  if (!list) return;

  if (q && q.current) {
    if (wrap) wrap.style.display = 'block';
    if (iframe && lastEmbedVideoId !== q.current.videoId) {
      lastEmbedVideoId = q.current.videoId;
      iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(q.current.videoId)}?autoplay=1`;
    }
  } else {
    if (wrap) wrap.style.display = 'none';
    if (iframe) iframe.src = '';
    lastEmbedVideoId = '';
  }

  const rows = [];
  if (q?.current) {
    rows.push(`<div class="feed-msg"><span class="tag" style="color:#53fc18;">ÇALIYOR</span> <strong>${escapeHtml(q.current.title)}</strong> <span style="opacity:0.7;">(${escapeHtml(q.current.requestedBy)})</span></div>`);
  }
  (q?.queue || []).forEach((t, idx) => {
    rows.push(`<div class="feed-msg"><span class="tag">#${idx + 1}</span> ${escapeHtml(t.title)} <span style="opacity:0.7;">(${escapeHtml(t.requestedBy)})</span></div>`);
  });
  list.innerHTML = rows.length ? rows.join('') : '<div style="color:var(--text-muted); font-size:12px;">Şarkı sırası boş. !sr &lt;YouTube linki&gt; ile eklenebilir.</div>';
}

async function saveMusicConfig() {
  const existing = appState?.musicConfig || {};
  const payload = { ...existing, enabled: document.getElementById('mus-enabled').checked };
  await fetch('/api/music/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  showToast('🎵 Şarkı isteği ayarı güncellendi!');
}

async function addMusicTrack() {
  const url = document.getElementById('mus-add-url').value.trim();
  if (!url) return;
  const res = await fetch('/api/music/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, requestedBy: 'Yayıncı' })
  });
  const data = await res.json();
  if (data.ok) {
    renderMusicQueue(data.music);
    document.getElementById('mus-add-url').value = '';
    showToast(`🎵 Eklendi: ${data.track.title}`);
  } else {
    showToast(data.error || 'Şarkı eklenemedi.');
  }
}

async function skipMusicTrack() {
  const res = await fetch('/api/music/skip', { method: 'POST' });
  const data = await res.json();
  if (data.ok) renderMusicQueue(data.music);
}

async function clearMusicQueue() {
  const res = await fetch('/api/music/clear', { method: 'POST' });
  const data = await res.json();
  if (data.ok) renderMusicQueue(data.music);
}

function renderActivityFeed(feed) {
  const el = document.getElementById('activity-feed-list');
  if (!el) return;
  if (!Array.isArray(feed) || feed.length === 0) {
    el.innerHTML = '<div style="color:var(--text-muted); font-size:12px;">Henüz etkinlik kaydı yok.</div>';
    return;
  }
  const icons = { follower: '💚', subscriber: '⭐', gift: '🎁', raid: '🚀', tip: '💎', redemption: '🎬' };
  el.innerHTML = feed
    .map((item) => {
      const t = new Date(item.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `<div class="feed-msg"><span style="color:var(--text-muted); font-size:11px;">[${t}]</span> ${icons[item.type] || '🔔'} <span class="tag">${escapeHtml((item.platform || 'kick').toUpperCase())}</span> <strong>${escapeHtml(item.username)}</strong> — ${escapeHtml(item.message || item.type)} ${item.amount ? `(${Number(item.amount)})` : ''}</div>`;
    })
    .join('');
}

async function clearActivityFeed() {
  await fetch('/api/activity', { method: 'DELETE' });
  renderActivityFeed([]);
  showToast('Etkinlik geçmişi temizlendi.');
}

async function saveLabelsOverlay() {
  const existing = appState?.labelsOverlay || {};
  const payload = {
    ...existing,
    theme: document.getElementById('lbl-theme').value,
    fontSize: Number(document.getElementById('lbl-fontsize').value || 14),
    accentColor: document.getElementById('lbl-accent').value || '#53fc18',
    showFollower: document.getElementById('lbl-show-fol').checked,
    showSubscriber: document.getElementById('lbl-show-sub').checked,
    showTip: document.getElementById('lbl-show-tip').checked,
    showRaid: document.getElementById('lbl-show-raid').checked
  };
  const res = await fetch('/api/overlays/labels', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok && appState) {
    appState.labelsOverlay = data.labelsOverlay;
    showToast('🏷️ Yayın etiketleri güncellendi!');
  }
}

let latestObsScenes = [];
function renderObsStatus(st) {
  if (!st) return;
  const pill = document.getElementById('obs-status-pill');
  if (pill) {
    pill.textContent = st.connected ? 'Bağlı (Canlı)' : (st.enabled ? 'Bekleniyor' : 'Pasif');
    pill.className = `status-pill ${st.connected ? 'status-online' : 'status-offline'}`;
  }
  const errEl = document.getElementById('obs-error-msg');
  if (errEl) errEl.textContent = st.lastError ? `⚠️ ${st.lastError}` : '';

  const listEl = document.getElementById('obs-scenes-list');
  latestObsScenes = Array.isArray(st.scenes) ? st.scenes : [];
  if (listEl) {
    listEl.innerHTML = latestObsScenes.length
      ? latestObsScenes
          .map(
            (s, idx) =>
              `<button class="btn ${s === st.currentScene ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="switchObsSceneByIdx(${idx})">${escapeHtml(s)}</button>`
          )
          .join('')
      : '<div style="color:var(--text-muted); font-size:12px;">OBS bağlandığında sahneleriniz burada listelenir.</div>';
  }
}

function switchObsSceneByIdx(idx) {
  const name = latestObsScenes[idx];
  if (name) switchObsScene(name);
}

async function saveObsConfig() {
  const payload = {
    enabled: document.getElementById('obs-enabled').checked,
    host: document.getElementById('obs-host').value.trim() || '127.0.0.1',
    port: Number(document.getElementById('obs-port').value || 4455),
    password: document.getElementById('obs-pass').value,
    sceneCommandTrigger: document.getElementById('obs-scene-cmd').value.trim() || '!sahne'
  };
  const res = await fetch('/api/obs/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    renderObsStatus(data.status);
    showToast('🎛️ OBS WebSocket ayarları kaydedildi!');
  }
}

async function switchObsScene(sceneName) {
  const res = await fetch('/api/obs/scene', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sceneName })
  });
  const data = await res.json();
  if (data.ok) {
    renderObsStatus(data.status);
    showToast(`🎛️ OBS sahnesi değişti: ${sceneName}`);
  } else {
    showToast('OBS sahnesi değiştirilemedi.');
  }
}

// ==================== MEDIA / JUMPSCARE RULES & UPLOAD ====================
function renderMediaRulesList(rules) {
  const el = document.getElementById('media-rules-list');
  if (!el) return;
  if (!Array.isArray(rules) || rules.length === 0) {
    el.innerHTML = '<div style="color:var(--text-muted); font-size:12px;">Henüz video/GIF/jumpscare kuralı eklenmedi.</div>';
    return;
  }
  const typeNames = { tip: 'Bağış/Bits', gift: 'Hediye Sub', subscriber: 'Abone', raid: 'Raid', follower: 'Takipçi', any: 'Hepsi' };
  el.innerHTML = rules
    .map(
      (r) => `
    <div class="item-row">
      <div>
        <div style="font-weight:800;">${escapeHtml(r.name)}</div>
        <div class="item-meta">
          <span class="tag" style="color:${r.enabled !== false ? '#53fc18' : '#f87171'};">${r.enabled !== false ? 'Aktif' : 'Pasif'}</span>
          <span class="tag">${typeNames[r.eventType] || r.eventType}: ${r.matchMode === 'exact' ? 'Tam ' : 'Min. '}${Number(r.amount || 0)}</span>
          <span class="tag">${escapeHtml(r.mediaType)}</span>
          ${r.fullscreen ? '<span class="tag" style="color:#ff4081;">TAM EKRAN</span>' : ''}
          ${r.shake ? '<span class="tag" style="color:#ffd740;">SHAKE</span>' : ''}
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" onclick="toggleMediaRule('${r.id}')">${r.enabled !== false ? '⏸️ Kapat' : '▶️ Aç'}</button>
        <button class="btn btn-primary btn-sm" onclick="testMediaRule('${r.id}')">🧪 Test</button>
        <button class="btn btn-danger btn-sm" onclick="deleteMediaRule('${r.id}')">Sil</button>
      </div>
    </div>`
    )
    .join('');
}

async function uploadLocalMedia(input, targetInputId) {
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 25 * 1024 * 1024) {
    showToast('Dosya boyutu en fazla 25 MB olabilir.');
    input.value = '';
    return;
  }
  showToast('📁 Dosya sunucuya yükleniyor...');
  try {
    const dataBase64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const res = await fetch('/api/media/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name, dataBase64 })
    });
    const data = await res.json();
    if (data.ok) {
      document.getElementById(targetInputId).value = data.url;
      loadMediaLibrary();
      showToast(`✅ Yüklendi: ${data.filename}`);
    } else {
      showToast(data.error || 'Dosya yüklenemedi.');
    }
  } catch {
    showToast('Dosya yükleme hatası.');
  } finally {
    input.value = '';
  }
}

async function saveMediaRule() {
  const payload = {
    name: document.getElementById('mr-name').value.trim(),
    eventType: document.getElementById('mr-event').value,
    matchMode: document.getElementById('mr-mode').value,
    amount: Number(document.getElementById('mr-amount').value || 0),
    mediaType: document.getElementById('mr-mediatype').value,
    mediaUrl: document.getElementById('mr-mediaurl').value.trim(),
    soundUrl: document.getElementById('mr-soundurl').value.trim(),
    volume: Number(document.getElementById('mr-volume').value ?? 90),
    durationSeconds: Number(document.getElementById('mr-duration').value || 5),
    obsScene: document.getElementById('mr-obs-scene').value.trim(),
    fullscreen: document.getElementById('mr-fullscreen').checked,
    shake: document.getElementById('mr-shake').checked,
    hideText: document.getElementById('mr-hidetext').checked,
    enabled: true
  };
  if (!payload.name) {
    showToast('Lütfen kural adı yazın.');
    return;
  }
  const res = await fetch('/api/media-rules', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.mediaRules = data.mediaRules;
    renderMediaRulesList(data.mediaRules);
    document.getElementById('mr-name').value = '';
    showToast('👻 Video/GIF/Jumpscare kuralı kaydedildi!');
  } else {
    showToast(data.error || 'Kural kaydedilemedi.');
  }
}

async function toggleMediaRule(id) {
  const rule = (appState?.mediaRules || []).find((r) => r.id === id);
  if (!rule) return;
  const res = await fetch('/api/media-rules', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...rule, enabled: rule.enabled === false })
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.mediaRules = data.mediaRules;
    renderMediaRulesList(data.mediaRules);
    showToast(rule.enabled === false ? `"${rule.name}" aktif edildi!` : `"${rule.name}" kapatıldı.`);
  }
}

async function testMediaRule(id) {
  await fetch(`/api/media-rules/${encodeURIComponent(id)}/test`, { method: 'POST' });
  showToast('👻 Medya/Jumpscare kuralı OBS Alert Overlay ekranında tetiklendi!');
}

async function deleteMediaRule(id) {
  const res = await fetch(`/api/media-rules/${encodeURIComponent(id)}`, { method: 'DELETE' });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.mediaRules = data.mediaRules;
    renderMediaRulesList(data.mediaRules);
    showToast('Medya kuralı silindi.');
  }
}

async function saveDonationWebhook() {
  const payload = {
    enabled: document.getElementById('don-wh-enabled').checked,
    secret: document.getElementById('don-wh-secret').value.trim()
  };
  const res = await fetch('/api/webhooks/donation/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.donationWebhook = data.donationWebhook;
    document.getElementById('don-wh-secret').value = data.donationWebhook.secret;
    showToast('💰 Bağış Webhook ayarları kaydedildi!');
  }
}

// ==================== SUBATHON, WHEEL, DISCORD, VIEWERS ====================
async function saveSubathonConfig() {
  const existing = appState?.subathon || {};
  const payload = {
    ...existing,
    enabled: document.getElementById('sub-enabled').checked,
    title: document.getElementById('sub-title').value.trim() || 'SUBATHON SAYACI',
    theme: document.getElementById('sub-theme').value,
    secondsPerSub: Math.max(0, Number(document.getElementById('sub-per-sub').value || 0)),
    secondsPerGift: Math.max(0, Number(document.getElementById('sub-per-gift').value || 0)),
    secondsPerTipUnit: Math.max(0, Number(document.getElementById('sub-per-tip').value || 0))
  };
  const res = await fetch('/api/subathon/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok && appState) {
    appState.subathon = data.subathon;
    showToast('⏳ Subathon ayarları kaydedildi!');
  }
}

async function controlSubathon(action) {
  const res = await fetch(`/api/subathon/${action}`, { method: 'POST' });
  const data = await res.json();
  if (data.ok) {
    showToast(action === 'start' ? '⏳ Subathon sayacı başlatıldı!' : '⏸️ Subathon sayacı duraklatıldı.');
  }
}

async function addSubathonTime(seconds) {
  await fetch('/api/subathon/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seconds, reason: 'Manuel' })
  });
  showToast(`⏳ Sayaca +${seconds} saniye eklendi!`);
}

async function resetSubathon() {
  await fetch('/api/subathon/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seconds: 3600 })
  });
  showToast('🔄 Subathon sayacı 1 saate sıfırlandı.');
}

const WHEEL_PALETTE = ['#53fc18', '#9146FF', '#00e5ff', '#ff4081', '#ffd740', '#ff6e40', '#69f0ae', '#b388ff'];
async function saveWheelConfig() {
  const lines = document
    .getElementById('whl-segments')
    .value.split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    showToast('En az 2 çark dilimi yazmalısınız.');
    return;
  }
  const payload = {
    enabled: document.getElementById('whl-enabled').checked,
    title: 'Şans Çarkı',
    triggerOnSub: document.getElementById('whl-on-sub').checked,
    triggerOnMinTip: Math.max(0, Number(document.getElementById('whl-min-tip').value || 0)),
    spinDurationSeconds: Math.max(2, Number(document.getElementById('whl-dur').value || 5)),
    segments: lines.map((label, idx) => ({
      label,
      color: WHEEL_PALETTE[idx % WHEEL_PALETTE.length]
    }))
  };
  const res = await fetch('/api/wheel/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.wheel = data.wheel;
    showToast('🎡 Çarkıfelek ayarları kaydedildi!');
  }
}

async function spinWheelNow() {
  const res = await fetch('/api/wheel/spin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ triggeredBy: 'Yayıncı' })
  });
  const data = await res.json();
  if (data.ok) {
    showToast(`🎡 Çark dönüyor! Kazanan dilim geliyor...`);
  } else {
    showToast(data.error || 'Çark çevrilemedi.');
  }
}

async function saveDiscordConfig() {
  const existing = appState?.discord || {};
  const payload = {
    ...existing,
    enabled: document.getElementById('dc-enabled').checked,
    webhookUrl: document.getElementById('dc-url').value.trim(),
    streamTitle: document.getElementById('dc-title').value.trim(),
    streamUrl: document.getElementById('dc-stream-url').value.trim(),
    messageTemplate: document.getElementById('dc-msg').value.trim()
  };
  const res = await fetch('/api/discord/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.ok) {
    if (appState) appState.discord = data.discord;
    showToast('📢 Discord Webhook ayarları kaydedildi!');
  }
}

async function sendDiscordAnnounce() {
  await saveDiscordConfig();
  const res = await fetch('/api/discord/announce', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: document.getElementById('dc-title').value.trim() })
  });
  const data = await res.json();
  if (data.ok) {
    showToast('📢 Discord kanalına "Yayın Başladı" duyurusu gönderildi!');
  } else {
    showToast(data.error || 'Discord duyurusu gönderilemedi.');
  }
}

async function saveViewerOverlay() {
  const payload = {
    theme: document.getElementById('vw-theme').value,
    fontSize: Number(document.getElementById('vw-fontsize').value || 16),
    accentColor: document.getElementById('vw-accent').value || '#53fc18',
    showTotal: document.getElementById('vw-show-total').checked,
    showBreakdown: document.getElementById('vw-show-break').checked
  };
  await fetch('/api/overlays/viewers', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  showToast('👁️ İzleyici sayacı overlay güncellendi!');
}

async function testViewerCounts() {
  await fetch('/api/test/viewers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kick: 120, twitch: 85, youtube: 45 })
  });
  showToast('👁️ Test izleyici sayıları (Toplam 250) OBS ekranına gönderildi!');
}

// ==================== UX & QOL: PREFLIGHT, PRESETS, MEDIA LIB, WIZARD ====================
function renderPreFlightCheck(db, statuses, obsStatus) {
  const el = document.getElementById('preflight-list');
  if (!el || !db) return;
  const anyConnected = (statuses || []).some((s) => s.connected);
  const items = [
    { ok: anyConnected, label: anyConnected ? 'En az bir yayın platformu bağlı' : 'Platform bağlantısı bekleniyor (Platform sekmesinden OAuth yapın)' },
    { ok: Boolean(db.moderation?.enabled), label: db.moderation?.enabled ? 'AutoMod (Küfür/Link/CAPS/Emote) aktif' : 'AutoMod şu an kapalı' },
    { ok: Boolean(db.discord?.enabled && db.discord?.webhookUrl), label: db.discord?.enabled && db.discord?.webhookUrl ? 'Discord "Yayın Başladı" Webhook hazır' : 'Discord duyuru webhook ayarlanmadı (İsteğe bağlı)' },
    { ok: Boolean(obsStatus?.connected), label: obsStatus?.connected ? `OBS WebSocket bağlı (${obsStatus.scenes?.length || 0} sahne)` : 'OBS WebSocket bağlı değil (İsteğe bağlı)' },
    { ok: Boolean(db.security?.enabled), label: db.security?.enabled ? 'Panel Şifre Kilidi aktif (Güvenli)' : 'Panel Şifre Kilidi kapalı (Yerel ağda normal, VPS için açın)' }
  ];
  el.innerHTML = items
    .map((it) => `<div>${it.ok ? '🟢' : '🟡'} <span>${escapeHtml(it.label)}</span></div>`)
    .join('');
}

async function goLiveOneClick() {
  const actions = [];
  if (appState?.discord?.enabled && appState?.discord?.webhookUrl) {
    const r = await fetch('/api/discord/announce', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    if (r.ok) actions.push('Discord duyurusu atıldı');
  }
  if (appState?.subathon?.enabled) {
    await fetch('/api/subathon/start', { method: 'POST' });
    actions.push('Subathon sayacı başlatıldı');
  }
  showToast(actions.length ? `🔴 Yayın Başlatıldı: ${actions.join(' + ')}!` : '🔴 Yayın Modu hazır! (İstersen Discord & Subathon ayarlayabilirsin)');
}

async function applyThemePreset(preset) {
  const res = await fetch('/api/presets/theme', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ preset })
  });
  const data = await res.json();
  if (data.ok) {
    appState = data.db;
    populateForms(appState);
    showToast('🎨 Tüm 10 OBS Overlay yeni tema paketine anında güncellendi!');
  }
}

async function triggerPanicMute() {
  await fetch('/api/panic/mute', { method: 'POST' });
  showToast('🔇 Acil Sustur gönderildi! Tüm TTS ve Jumpscare sesleri durduruldu.');
}

let latestMediaFiles = [];
async function loadMediaLibrary() {
  const el = document.getElementById('media-library-list');
  if (!el) return;
  try {
    const res = await fetch('/api/media');
    const data = await res.json();
    const files = data.files || [];
    latestMediaFiles = files;
    if (files.length === 0) {
      el.innerHTML = '<div style="color:var(--text-muted); font-size:12px;">Henüz sunucuya yüklenmiş medya yok.</div>';
      return;
    }
    el.innerHTML = files
      .map((f, idx) => {
        const isAudio = /\.(mp3|wav|ogg)$/i.test(f.filename);
        const ico = isAudio ? '🔊' : (/\.(mp4|webm)$/i.test(f.filename) ? '🎬' : '🖼️');
        return `<div class="feed-msg" style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${ico} ${escapeHtml(f.filename)}</span>
          <span style="display:flex; gap:4px; flex-shrink:0;">
            ${isAudio
              ? `<button class="btn btn-secondary btn-sm" onclick="pickMediaByIdx(${idx}, 'mr-soundurl')">Ses Seç</button>`
              : `<button class="btn btn-secondary btn-sm" onclick="pickMediaByIdx(${idx}, 'mr-mediaurl')">Medya Seç</button>`}
            <button class="btn btn-danger btn-sm" onclick="deleteMediaByIdx(${idx})">Sil</button>
          </span>
        </div>`;
      })
      .join('');
  } catch {}
}

function pickMediaByIdx(idx, targetId) {
  const f = latestMediaFiles[idx];
  if (f) pickMediaFile(f.url, targetId);
}

function deleteMediaByIdx(idx) {
  const f = latestMediaFiles[idx];
  if (f) deleteMediaFile(f.filename);
}

function pickMediaFile(url, targetId) {
  const inp = document.getElementById(targetId);
  if (inp) {
    inp.value = url;
    showToast('✅ Medya dosyası kural formuna seçildi!');
  }
}

async function deleteMediaFile(filename) {
  await fetch(`/api/media/${encodeURIComponent(filename)}`, { method: 'DELETE' });
  loadMediaLibrary();
  showToast('Medya dosyası silindi.');
}

function openSetupWizard() {
  const modal = document.getElementById('setup-wizard-modal');
  if (modal) {
    document.getElementById('wiz-kick-ch').value = appState?.platforms?.kick?.channel || '';
    document.getElementById('wiz-twitch-ch').value = appState?.platforms?.twitch?.channel || '';
    modal.classList.add('open');
  }
}

function closeSetupWizard() {
  const modal = document.getElementById('setup-wizard-modal');
  if (modal) modal.classList.remove('open');
  try { localStorage.setItem('openrix_wizard_seen', '1'); } catch {}
}

async function wizardSaveChannels() {
  const kickCh = document.getElementById('wiz-kick-ch').value.trim();
  const twitchCh = document.getElementById('wiz-twitch-ch').value.trim();
  if (kickCh) {
    document.getElementById('kick-enabled').checked = true;
    document.getElementById('kick-channel').value = kickCh;
  }
  if (twitchCh) {
    document.getElementById('twitch-enabled').checked = true;
    document.getElementById('twitch-channel').value = twitchCh;
  }
  await savePlatforms();
  showToast('✅ Kanallar kaydedildi! Şimdi 2. adımdan temanı seçebilirsin.');
}

let dashboardWs = null;
function connectDashboardWs() {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  dashboardWs = new WebSocket(`${proto}//${window.location.host}/ws`);
  dashboardWs.onmessage = (ev) => {
    try {
      const { event, data: payload } = JSON.parse(ev.data);
      if (event === 'chat_message' || event === 'dashboard_message') {
        appendFeedMessage(payload);
      } else if (event === 'platform_statuses') {
        renderStatusCards(payload);
      } else if (event === 'moderation_blocked') {
        appendAutoModLog(payload);
        showToast(`🛡️ AutoMod bir mesajı engelledi (${payload.reason})`);
      } else if (event === 'goal_config') {
        if (appState) appState.goalOverlay = payload;
        populateGoalsForm(payload);
      } else if (event === 'giveaway_update') {
        renderGiveaway(payload);
      } else if (event === 'poll_update') {
        renderPollStatus(payload);
      } else if (event === 'counter_update') {
        if (appState) {
          appState.counters = payload.counters;
          appState.counterOverlay = payload.counterOverlay;
        }
        renderCountersList(payload.counters, payload.counterOverlay);
      } else if (event === 'loyalty_update') {
        renderLeaderboard(payload);
      } else if (event === 'activity_update') {
        renderActivityFeed(payload);
      } else if (event === 'music_update') {
        renderMusicQueue(payload.queueState);
      } else if (event === 'obs_status') {
        renderObsStatus(payload);
      }
    } catch (e) {
      console.error(e);
    }
  };
  dashboardWs.onclose = () => {
    setTimeout(connectDashboardWs, 3000);
  };
}

// Initial Load & WebSocket
async function initDashboard() {
  populateObsUrls();

  const authRes = await fetch('/api/auth/status');
  const authData = await authRes.json();
  if (authData.enabled && !authData.authenticated) {
    document.getElementById('auth-lock-modal').classList.add('open');
    return;
  }

  const res = await fetch('/api/state');
  if (res.status === 401) {
    document.getElementById('auth-lock-modal').classList.add('open');
    return;
  }
  const data = await res.json();
  appState = data.db;

  applyLanguage(appState.language || 'tr');
  populateForms(appState);
  renderStatusCards(data.statuses);
  renderGiveaway(data.giveaway);
  renderPollStatus(data.poll);
  renderLeaderboard(data.leaderboard || []);
  renderMusicQueue(data.music);
  renderObsStatus(data.obsStatus);
  renderPreFlightCheck(appState, data.statuses, data.obsStatus);
  loadMediaLibrary();

  const hasAnyChannel = Boolean(
    appState?.platforms?.kick?.channel ||
    appState?.platforms?.twitch?.channel ||
    appState?.platforms?.youtube?.channelHandleOrVideoId
  );
  if (!hasAnyChannel && !localStorage.getItem('openrix_wizard_seen')) {
    openSetupWizard();
  }

  const feed = document.getElementById('dashboard-chat-feed');
  feed.innerHTML = '';
  (data.recentMessages || []).forEach(appendFeedMessage);

  connectDashboardWs();
  const params = new URLSearchParams(window.location.search);
  const oauthStatus = params.get('oauth');
  if (oauthStatus === 'kick_success') {
    showToast('✅ Kick OAuth 2.1 bağlantısı başarıyla tamamlandı!');
    window.history.replaceState({}, '', '/');
  } else if (oauthStatus === 'twitch_success') {
    showToast('✅ Twitch OAuth 2.0 bağlantısı başarıyla tamamlandı!');
    window.history.replaceState({}, '', '/');
  } else if (oauthStatus === 'youtube_success') {
    showToast('✅ YouTube OAuth 2.0 bağlantısı başarıyla tamamlandı!');
    window.history.replaceState({}, '', '/');
  }
}

initDashboard();
