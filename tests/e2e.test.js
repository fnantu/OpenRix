const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const WebSocket = require('ws');

const PORT = 3457;
const BASE = `http://127.0.0.1:${PORT}`;
const dbPath = path.join(process.cwd(), 'data', 'openrix-db.json');
const hadDb = fs.existsSync(dbPath);
const backupDb = hadDb ? fs.readFileSync(dbPath, 'utf8') : null;

const srv = spawn(process.execPath, ['dist/server.js'], {
  env: { ...process.env, PORT: String(PORT), KICK_WEBHOOK_ALLOW_UNSIGNED: 'true' },
  stdio: ['ignore', 'pipe', 'pipe'],
});

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERT FAILED: ${msg}`);
}

async function waitForServer() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${BASE}/health`);
      if (r.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Server did not start in time');
}

async function runTests() {
  await waitForServer();
  const results = [];
  const wsEvents = [];

  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
  await new Promise((resolve, reject) => {
    ws.on('open', resolve);
    ws.on('error', reject);
  });
  ws.on('message', (raw) => {
    try {
      wsEvents.push(JSON.parse(raw.toString()));
    } catch {
      // ignore
    }
  });
  await new Promise((r) => setTimeout(r, 200));

  // 1. Health endpoint
  const health = await (await fetch(`${BASE}/health`)).json();
  assert(health.ok && health.version === '1.4.0', 'Health check failed');
  results.push('1. GET /health (v1.4.0) OK');

  // 2. All 11 HTML pages (Dashboard + 10 OBS Overlays)
  const pages = [
    '/',
    '/dock',
    '/overlay/chat',
    '/overlay/alerts',
    '/overlay/goals',
    '/overlay/poll',
    '/overlay/counters',
    '/overlay/labels',
    '/overlay/music',
    '/overlay/timer',
    '/overlay/wheel',
    '/overlay/viewers',
  ];
  for (const p of pages) {
    const r = await fetch(BASE + p);
    assert(r.status === 200, `Page ${p} returned ${r.status}`);
  }
  results.push('2. Dashboard + Live Dock (/dock) + 10 OBS Overlay HTML sayfalari HTTP 200 OK');

  // 3. WebSocket init payload
  const initEv = wsEvents.find((e) => e.event === 'init');
  assert(
    initEv &&
      initEv.data.goalOverlay &&
      initEv.data.pollOverlay &&
      initEv.data.counters &&
      initEv.data.labelsOverlay &&
      initEv.data.musicOverlay &&
      initEv.data.tts,
    'WS init payload incomplete'
  );
  results.push('3. WebSocket /ws init paketi tum overlay ve motor verileriyle geldi');

  // 4. Chat + Kick Emote render + XSS escape + !dc command
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'TestUser',
      message: 'Selam <script> [emote:12345:KEKW]',
      roles: ['everyone'],
    }),
  });
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'TestUser',
      message: '!dc',
      roles: ['everyone'],
    }),
  });
  await new Promise((r) => setTimeout(r, 200));
  const emoteMsg = wsEvents.find(
    (e) => e.event === 'chat_message' && e.data.message.includes('[emote:12345:KEKW]')
  );
  assert(
    emoteMsg &&
      emoteMsg.data.htmlMessage.includes('https://files.kick.com/emotes/12345/fullsize') &&
      emoteMsg.data.htmlMessage.includes('&lt;script&gt;'),
    'Kick emote or XSS escape failed'
  );
  assert(
    wsEvents.some((e) => e.event === 'command_triggered' && e.data.command.trigger === '!dc'),
    'Command !dc failed'
  );
  results.push('4. Chat + Kick Emote <img> + XSS escape + !dc komutu OK');

  // 5. AutoMod maxEmotes
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'Spammer',
      message: '🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥',
      roles: ['everyone'],
    }),
  });
  await new Promise((r) => setTimeout(r, 150));
  assert(
    wsEvents.some((e) => e.event === 'moderation_blocked' && e.data.reason === 'emotes'),
    'AutoMod maxEmotes failed'
  );
  results.push('5. AutoMod maxEmotes filtresi OK');

  // 6. Activity Feed + Stream Labels + Goals auto-increment
  const stateBefore = await (await fetch(`${BASE}/api/state`)).json();
  const folBefore = stateBefore.db.goalOverlay.goals.find((g) => g.id === 'goal-followers').current;
  await fetch(`${BASE}/api/test/alert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform: 'kick', type: 'follower', username: 'YeniTakip99', amount: 1 }),
  });
  const actRes = await (await fetch(`${BASE}/api/activity`)).json();
  assert(
    actRes.streamLabels.latestFollower === 'YeniTakip99' &&
      actRes.activityFeed.some((a) => a.username === 'YeniTakip99'),
    'Activity feed or streamLabels did not update'
  );
  const newGoal = await (
    await fetch(`${BASE}/api/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Hedef', type: 'custom', current: 5, target: 50 }),
    })
  ).json();
  const delGoal = await (
    await fetch(`${BASE}/api/goals/${newGoal.goal.id}`, { method: 'DELETE' })
  ).json();
  assert(
    delGoal.goalOverlay.goals.find((g) => g.id === 'goal-followers').current === folBefore + 1,
    'Goal auto-increment failed'
  );
  results.push('6. Activity Feed + Stream Labels + Goal Bar otomatik artis & CRUD OK');

  // 7. Giveaway
  await fetch(`${BASE}/api/giveaway/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Test Odul', keyword: '!katil', subscriberMultiplier: 2 }),
  });
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'SansliUye',
      message: '!katil',
      roles: ['everyone', 'subscriber'],
    }),
  });
  const drawRes = await (await fetch(`${BASE}/api/giveaway/draw`, { method: 'POST' })).json();
  assert(drawRes.ok && drawRes.winner.username === 'sansliuye', 'Giveaway draw failed');
  await fetch(`${BASE}/api/giveaway/reset`, { method: 'POST' });
  results.push('7. Cekilis (!katil + kazanan cekme) OK');

  // 8. Live Poll + Poll Overlay visual config
  await fetch(`${BASE}/api/poll/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'Oyun?', options: ['Valorant', 'CS2'], durationSeconds: 0 }),
  });
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform: 'twitch', username: 'Oycu1', message: '!2', roles: ['everyone'] }),
  });
  const pollState = await (await fetch(`${BASE}/api/poll`)).json();
  assert(pollState.poll.totalVotes === 1 && pollState.poll.options[1].votes === 1, 'Poll vote failed');
  await fetch(`${BASE}/api/poll/reset`, { method: 'POST' });
  results.push('8. Canli Anket (!2 oy verme) OK');

  // 9. TTS
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'SesliUye',
      message: '!tts Merhaba OpenRix!',
      roles: ['everyone'],
    }),
  });
  await new Promise((r) => setTimeout(r, 150));
  assert(
    wsEvents.some((e) => e.event === 'tts_speak' && e.data.text === 'Merhaba OpenRix!'),
    'TTS speak failed'
  );
  results.push('9. Yerel TTS (!tts -> tts_speak) OK');

  // 10. Counters
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform: 'kick', username: 'ModAli', message: '!olum +', roles: ['moderator'] }),
  });
  const cntState = await (await fetch(`${BASE}/api/counters`)).json();
  assert(cntState.counters.find((c) => c.command === '!olum').value === 1, 'Counter !olum + failed');
  results.push('10. Canli Sayaclar (!olum +) OK');

  // 11. Loyalty Points + Point Redemption (!odul alkis)
  await fetch(`${BASE}/api/loyalty/adjust`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'ZenginUye', delta: 100 }),
  });
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'ZenginUye',
      message: '!odul alkis',
      roles: ['everyone'],
    }),
  });
  await new Promise((r) => setTimeout(r, 200));
  assert(
    wsEvents.some((e) => e.event === 'reward_redeemed' && e.data.rewardName === 'Alkış Efekti'),
    'Reward redemption failed'
  );
  results.push('11. Sadakat Puani + Puan Odul Magazasi (!odul alkis -> reward_redeemed) OK');

  // 12. Song Request (!sr) + Skip
  await fetch(`${BASE}/api/test/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      platform: 'kick',
      username: 'MuzikSever',
      message: '!sr https://youtu.be/dQw4w9WgXcQ',
      roles: ['everyone'],
    }),
  });
  await new Promise((r) => setTimeout(r, 350));
  const musState = await (await fetch(`${BASE}/api/music`)).json();
  assert(
    musState.music.current && musState.music.current.videoId === 'dQw4w9WgXcQ',
    'Song request !sr failed'
  );
  await fetch(`${BASE}/api/music/skip`, { method: 'POST' });
  results.push('12. Sarki Istegi (!sr -> YouTube videoId + skip) OK');

  // 13. OBS WebSocket config & status endpoint
  const obsRes = await (
    await fetch(`${BASE}/api/obs/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enabled: false,
        host: '127.0.0.1',
        port: 4455,
        password: '',
        sceneCommandTrigger: '!sahne',
      }),
    })
  ).json();
  assert(obsRes.ok && obsRes.status.enabled === false, 'OBS config endpoint failed');
  results.push('13. OBS Studio WebSocket v5 yapilandirma & durum ucu OK');

  // 14. Kick Webhook signature rejection (401) + moderator role mapping
  const badSig = await fetch(`${BASE}/api/webhooks/kick`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'kick-event-type': 'chat.message.sent',
      'kick-event-signature': 'INVALID_SIG',
      'kick-event-message-id': 'msg1',
      'kick-event-message-timestamp': '2026-11-29T00:00:00Z',
    },
    body: JSON.stringify({ content: 'fake' }),
  });
  assert(badSig.status === 401, 'Invalid Kick signature should return 401');
  const whOk = await fetch(`${BASE}/api/webhooks/kick`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'kick-event-type': 'chat.message.sent' },
    body: JSON.stringify({
      message_id: 'wh-e2e',
      content: 'Webhook test',
      broadcaster: { username: 'streamer' },
      sender: { username: 'KickMod', identity: { badges: [{ type: 'moderator', text: 'MOD' }] } },
    }),
  });
  assert(whOk.status === 200, 'Kick webhook valid payload failed');
  await new Promise((r) => setTimeout(r, 150));
  assert(
    wsEvents.some(
      (e) => e.event === 'chat_message' && e.data.id === 'wh-e2e' && e.data.roles.includes('moderator')
    ),
    'Kick webhook moderator role mapping failed'
  );
  results.push('14. Kick Webhook imza reddi (401) + moderator rol eslemesi OK');

  // 15. Local Media Upload + Donation Webhook + Exact Jumpscare Rule Match (66)
  const upRes = await (
    await fetch(`${BASE}/api/media/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: 'test-jumpscare.gif',
        dataBase64: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      }),
    })
  ).json();
  assert(upRes.ok && upRes.url.startsWith('/media/'), 'Media upload failed');
  const mediaFetch = await fetch(BASE + upRes.url);
  assert(mediaFetch.status === 200, 'Uploaded media not served');
  await fetch(`${BASE}/api/media/${encodeURIComponent(upRes.filename)}`, { method: 'DELETE' });

  await fetch(`${BASE}/api/webhooks/donation/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled: true, secret: 'e2e-test-donation-secret' }),
  });

  const badDon = await fetch(`${BASE}/api/webhooks/donation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-secret': 'wrong-secret' },
    body: JSON.stringify({ username: 'Fake', amount: 66 }),
  });
  assert(badDon.status === 401, 'Invalid donation webhook secret must return 401');

  const okDon = await fetch(`${BASE}/api/webhooks/donation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-webhook-secret': 'e2e-test-donation-secret' },
    body: JSON.stringify({ username: 'KorkutucuIzleyici', amount: 66, message: 'BOO!' }),
  });
  assert(okDon.status === 200, 'Valid donation webhook failed');
  await new Promise((r) => setTimeout(r, 150));
  const jsAlert = wsEvents.find(
    (e) =>
      e.event === 'stream_alert' &&
      e.data.username === 'KorkutucuIzleyici' &&
      e.data.mediaRule &&
      e.data.mediaRule.fullscreen === true &&
      e.data.mediaRule.shake === true
  );
  assert(jsAlert, 'Jumpscare media rule did not match amount 66');
  results.push('15. Yerel Medya Yukleme + Bagis Webhook (401/200) + Tam 66 Jumpscare Kurali OK');

  // 16. Subathon auto-extend + Wheel spin + Discord config + Total Viewers
  const subBefore = (await (await fetch(`${BASE}/api/subathon`)).json()).subathon.remainingSeconds;
  await fetch(`${BASE}/api/test/alert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform: 'kick', type: 'subscriber', username: 'SubathonKahramani', amount: 1 }),
  });
  const subAfter = (await (await fetch(`${BASE}/api/subathon`)).json()).subathon.remainingSeconds;
  assert(subAfter > subBefore, 'Subathon timer did not auto-extend on subscriber alert');

  const spinRes = await (
    await fetch(`${BASE}/api/wheel/spin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ triggeredBy: 'TestMod' }),
    })
  ).json();
  assert(spinRes.ok && typeof spinRes.winnerLabel === 'string', 'Wheel spin failed');

  const dcCfg = await (
    await fetch(`${BASE}/api/discord/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true, webhookUrl: '', botName: 'OpenRix', messageTemplate: 'Live!', streamTitle: 'Test', streamUrl: 'https://kick.com/test', accentColor: '#53fc18' }),
    })
  ).json();
  assert(dcCfg.ok && dcCfg.discord.enabled === true, 'Discord config save failed');

  const vwRes = await (
    await fetch(`${BASE}/api/test/viewers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kick: 100, twitch: 50, youtube: 25 }),
    })
  ).json();
  assert(vwRes.ok && vwRes.counts.total === 175, 'Viewer count total calculation failed');
  results.push('16. Subathon otomatik sure artisi + Carkifelek + Discord ayari + Toplam Izleyici (175) OK');

  // 17. Theme Presets + Panic Mute + OBS Scene Collection JSON Export
  const presetRes = await (
    await fetch(`${BASE}/api/presets/theme`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preset: 'kick_neon' }),
    })
  ).json();
  assert(presetRes.ok && presetRes.db.chatOverlay.theme === 'neon', 'Theme preset failed');

  const panicRes = await (await fetch(`${BASE}/api/panic/mute`, { method: 'POST' })).json();
  assert(panicRes.ok, 'Panic mute failed');
  await new Promise((r) => setTimeout(r, 100));
  assert(wsEvents.some((e) => e.event === 'panic_mute'), 'WS panic_mute not received');

  const obsExport = await (await fetch(`${BASE}/api/obs/export-collection`)).json();
  assert(obsExport.name === 'OpenRix Overlays' && Array.isArray(obsExport.sources) && obsExport.sources.length === 11, 'OBS collection export invalid');
  results.push('17. Tek Tik Tema Paketi (kick_neon) + Acil Sustur + OBS Sahne Koleksiyonu Export OK');

  // 18. Security Lock + Brute-Force Rate-Limit (429) + OBS bypass + Backup
  await fetch(`${BASE}/api/security`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled: true, password: 'secret1234' }),
  });
  assert((await fetch(`${BASE}/api/state`)).status === 401, 'Locked /api/state must return 401');
  assert((await fetch(`${BASE}/overlay/labels`)).status === 200, 'OBS overlay must stay 200');
  assert((await fetch(`${BASE}/health`)).status === 200, '/health must stay 200');

  // Trigger 5 failed logins -> 6th must be 429 Too Many Requests
  for (let i = 0; i < 5; i++) {
    const fail = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'wrong' }),
    });
    assert(fail.status === 401, `Expected 401 on attempt ${i + 1}`);
  }
  const rateLimited = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'secret1234' }),
  });
  assert(rateLimited.status === 429, `Expected 429 rate-limit, got ${rateLimited.status}`);
  results.push('18. Panel Sifre Kilidi + OBS/Health muafiyeti + Login Rate-Limit (429) OK');

  // 19. Frontend Integrity Check (10 overlay + dock inline JS syntax + DOM IDs + HTML handlers)
  const pubDir = path.join(process.cwd(), 'src', 'public');
  const html = fs.readFileSync(path.join(pubDir, 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(pubDir, 'js', 'dashboard.js'), 'utf8');
  new vm.Script(js, { filename: 'dashboard.js' });

  const dockHtml = fs.readFileSync(path.join(pubDir, 'dock.html'), 'utf8');
  const dockScript = dockHtml.match(/<script>([\s\S]*?)<\/script>/);
  assert(dockScript, 'No inline script in dock.html');
  new vm.Script(dockScript[1], { filename: 'dock.html' });

  const overlays = fs
    .readdirSync(pubDir)
    .filter((f) => f.startsWith('overlay-') && f.endsWith('.html'));
  assert(overlays.length === 10, `Expected 10 overlays, found ${overlays.length}`);
  for (const f of overlays) {
    const content = fs.readFileSync(path.join(pubDir, f), 'utf8');
    const m = content.match(/<script>([\s\S]*?)<\/script>/);
    assert(m, `No inline <script> in ${f}`);
    new vm.Script(m[1], { filename: f });
  }

  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const jsIds = [...js.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);
  const missingIds = [...new Set(jsIds.filter((id) => !htmlIds.has(id)))];
  assert(missingIds.length === 0, `Missing HTML IDs referenced in dashboard.js: ${missingIds.join(', ')}`);

  const fnDefs = new Set([...js.matchAll(/(?:async\s+)?function\s+([a-zA-Z0-9_]+)\s*\(/g)].map((m) => m[1]));
  const calls = [...html.matchAll(/on(?:click|change|keydown)="([^"]+)"/g)].map((m) => m[1]);
  const missingFns = [];
  for (const expr of calls) {
    const cleaned = expr.replace(/^if\s*\([^)]+\)\s*/, '').trim();
    const m = cleaned.match(/^([a-zA-Z0-9_]+)\s*\(/);
    if (m && !fnDefs.has(m[1])) missingFns.push(m[1]);
  }
  assert(missingFns.length === 0, `Missing JS handlers referenced in index.html: ${[...new Set(missingFns)].join(', ')}`);
  results.push(`19. Frontend Butunluk (dock + ${overlays.length} overlay JS + ${new Set(jsIds).size} DOM ID + tum buton handlerlari) OK`);

  ws.close();
  console.log('\n' + results.join('\n'));
  console.log('\n✅ ALL 19 E2E TESTS PASSED!');
}

runTests()
  .catch((err) => {
    console.error('❌ E2E TEST FAILED:', err);
    process.exitCode = 1;
  })
  .finally(() => {
    srv.kill();
    if (hadDb) fs.writeFileSync(dbPath, backupDb, 'utf8');
    else if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
  });
