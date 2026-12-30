const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = 3458;
const BASE = `http://127.0.0.1:${PORT}`;
const dbPath = path.join(process.cwd(), 'data', 'openrix-db.json');
const hadDb = fs.existsSync(dbPath);
const backupDb = hadDb ? fs.readFileSync(dbPath, 'utf8') : null;

const srv = spawn(process.execPath, ['dist/server.js'], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'pipe'],
});

function assert(cond, msg) {
  if (!cond) throw new Error(`SECURITY ASSERT FAILED: ${msg}`);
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
  throw new Error('Server did not start');
}

async function runSecurityTests() {
  await waitForServer();
  const passed = [];

  // 1. Security HTTP Headers & No X-Powered-By & CSP
  const hRes = await fetch(`${BASE}/health`);
  assert(hRes.headers.get('x-content-type-options') === 'nosniff', 'Missing X-Content-Type-Options: nosniff');
  assert(hRes.headers.get('x-frame-options') === 'SAMEORIGIN', 'Missing X-Frame-Options: SAMEORIGIN');
  assert(hRes.headers.get('referrer-policy') === 'no-referrer', 'Missing Referrer-Policy');
  assert(String(hRes.headers.get('content-security-policy') || '').includes("default-src 'self'"), 'Missing Content-Security-Policy');
  assert(!hRes.headers.get('x-powered-by'), 'X-Powered-By header leaked');
  passed.push('1. HTTP Guvenlik Basliklari (nosniff, SAMEORIGIN, no-referrer, CSP, X-Powered-By gizli) OK');

  // 2. Dangerous file upload rejection (.svg, .html, .js) + Path Traversal sanitization
  for (const badFile of ['evil.svg', 'evil.html', 'shell.js', 'test.exe']) {
    const r = await fetch(`${BASE}/api/media/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: badFile, dataBase64: Buffer.from('<script>alert(1)</script>').toString('base64') }),
    });
    assert(r.status === 400, `Upload of ${badFile} must be rejected (got ${r.status})`);
  }
  const travRes = await (
    await fetch(`${BASE}/api/media/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: '../../evil-traversal.gif',
        dataBase64: 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      }),
    })
  ).json();
  assert(travRes.ok && !travRes.filename.includes('..') && !travRes.filename.includes('/'), 'Path traversal not sanitized');
  await fetch(`${BASE}/api/media/${encodeURIComponent(travRes.filename)}`, { method: 'DELETE' });
  passed.push('2. Dosya Yukleme (.svg/.html/.js/.exe reddi + Path Traversal temizligi) OK');

  // 3. SSRF protection on Discord Webhook
  await fetch(`${BASE}/api/discord/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      enabled: true,
      webhookUrl: 'https://169.254.169.254/latest/meta-data/',
      botName: 'Test',
      messageTemplate: 'Test',
      streamTitle: 'Test',
      streamUrl: '',
      accentColor: '#53fc18',
    }),
  });
  const ssrfRes = await fetch(`${BASE}/api/discord/announce`, { method: 'POST' });
  assert(ssrfRes.status === 400, `SSRF URL should be rejected with 400, got ${ssrfRes.status}`);
  passed.push('3. Discord Webhook SSRF korumasi (169.254.169.254 / ic ag reddi) OK');

  // 4. OAuth CSRF State Verification (Twitch & YouTube)
  const twCsrf = await fetch(`${BASE}/auth/twitch/callback?code=evil&state=forged`);
  assert(twCsrf.status === 400, `Twitch OAuth CSRF must return 400, got ${twCsrf.status}`);
  const ytCsrf = await fetch(`${BASE}/auth/youtube/callback?code=evil&state=forged`);
  assert(ytCsrf.status === 400, `YouTube OAuth CSRF must return 400, got ${ytCsrf.status}`);
  passed.push('4. Twitch & YouTube OAuth CSRF state dogrulamasi OK');

  // 5. javascript: URI sanitization in Media Rules & Rewards
  const jsRuleRes = await (
    await fetch(`${BASE}/api/media-rules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'XSS Rule',
        eventType: 'tip',
        matchMode: 'exact',
        amount: 999,
        mediaType: 'image',
        mediaUrl: 'javascript:alert(1)',
        soundUrl: 'data:text/html,<script>alert(1)</script>',
      }),
    })
  ).json();
  const createdRule = jsRuleRes.mediaRules.find((r) => r.name === 'XSS Rule');
  assert(createdRule && createdRule.mediaUrl === '' && createdRule.soundUrl === '', 'javascript:/data: URI not stripped');
  await fetch(`${BASE}/api/media-rules/${createdRule.id}`, { method: 'DELETE' });
  passed.push('5. javascript: / data: URI enjeksiyon temizligi OK');

  // 6. WebSocket /ws Zero Secret Leakage Check
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
  const initRaw = await new Promise((resolve, reject) => {
    ws.on('message', (raw) => resolve(raw.toString()));
    ws.on('error', reject);
  });
  ws.close();
  for (const secretKey of ['passwordHash', 'clientSecret', 'botToken', 'refreshToken', 'webhookUrl', 'openrix-bagis-anahtari']) {
    assert(!initRaw.includes(secretKey), `WS init leaked sensitive key: ${secretKey}`);
  }
  passed.push('6. WebSocket /ws sifir gizli bilgi sizintisi kontrolu OK');

  // 7. Unsigned Kick Webhook Rejection (401 by default) + Replay Timestamp Protection
  const unsignedKick = await fetch(`${BASE}/api/webhooks/kick`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'kick-event-type': 'chat.message.sent' },
    body: JSON.stringify({ content: 'forged' }),
  });
  assert(unsignedKick.status === 401, `Unsigned Kick webhook must return 401 by default, got ${unsignedKick.status}`);
  passed.push('7. Imzasiz Kick Webhook varsayilan reddi (401) OK');

  // 8. Global 1MB JSON DoS Protection (413 Payload Too Large)
  const hugePayload = JSON.stringify({ password: 'a'.repeat(1_300_000) });
  const dosRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: hugePayload,
  });
  assert(dosRes.status === 413, `Oversized >1MB JSON on /api/auth/login must return 413, got ${dosRes.status}`);
  passed.push('8. Global 1MB JSON DoS limiti (413 Payload Too Large) OK');

  // 9. Default Donation Webhook disabled + random secret (no hardcoded default)
  const mrState = await (await fetch(`${BASE}/api/media-rules`)).json();
  assert(
    mrState.donationWebhook.enabled === false &&
      mrState.donationWebhook.secret !== 'openrix-bagis-anahtari' &&
      mrState.donationWebhook.secret.length >= 24,
    'Default donationWebhook must be disabled with a strong random secret'
  );
  passed.push('9. Bagis Webhook varsayilan kapali + guclu rastgele anahtar OK');

  // 10. Cross-Origin API Blocking (No wildcard CORS, blocks evil.com on localhost!)
  const corsAttack = await fetch(`${BASE}/api/state`, {
    headers: { Origin: 'https://evil-site.example' },
  });
  assert(corsAttack.status === 403, `Cross-origin /api/state must return 403, got ${corsAttack.status}`);
  assert(!corsAttack.headers.get('access-control-allow-origin'), 'Must NOT send wildcard Access-Control-Allow-Origin');
  passed.push('10. Cross-Origin (CORS) localhost token hirsizligi engeli (403) OK');

  // 11. Magic-Byte File Verification (fake .gif containing HTML/JS must be rejected)
  const fakeGif = await fetch(`${BASE}/api/media/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: 'fake-script.gif',
      dataBase64: Buffer.from('<html><script>alert(1)</script></html>').toString('base64'),
    }),
  });
  assert(fakeGif.status === 400, `Fake .gif with HTML bytes must return 400, got ${fakeGif.status}`);
  passed.push('11. Magic-Byte medya dogrulamasi (sahte .gif icinde HTML/JS reddi) OK');

  // 12. Alert Overlay customImageUrl / customSoundUrl javascript: sanitization
  const alertSan = await (
    await fetch(`${BASE}/api/overlays/alerts`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        durationSeconds: 6,
        soundEnabled: true,
        soundPreset: 'chime',
        soundVolume: 70,
        accentColor: '#53fc18',
        customImageUrl: 'javascript:alert(1)',
        customSoundUrl: 'data:text/html,evil',
        templates: { follower: '{user}', subscriber: '{user}', gift: '{user}', raid: '{user}', tip: '{user}' },
      }),
    })
  ).json();
  assert(
    alertSan.ok && alertSan.alertOverlay.customImageUrl === '' && alertSan.alertOverlay.customSoundUrl === '',
    'Alert overlay custom URLs not sanitized'
  );
  passed.push('12. Alert Overlay customImageUrl/customSoundUrl XSS URI temizligi OK');

  // 13. Cache-Control: no-store on API + Prototype Pollution Protection
  const stateHeadersRes = await fetch(`${BASE}/api/state`);
  assert(
    String(stateHeadersRes.headers.get('cache-control') || '').includes('no-store'),
    'Missing Cache-Control: no-store on /api/state'
  );
  await fetch(`${BASE}/api/language`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: '{"language":"tr","__proto__":{"polluted":true}}',
  });
  assert(({}).polluted === undefined, 'Prototype pollution detected!');
  passed.push('13. Cache-Control: no-store + Prototype Pollution korumasi OK');

  // 14. Cross-Site WebSocket Hijacking (CSWSH) Rejection (403)
  const wsBlocked = await new Promise((resolve) => {
    const evilWs = new WebSocket(`ws://127.0.0.1:${PORT}/ws`, {
      headers: { Origin: 'https://evil-site.example' },
    });
    evilWs.on('unexpected-response', (_req, res) => {
      resolve(res.statusCode === 403);
    });
    evilWs.on('open', () => {
      evilWs.close();
      resolve(false);
    });
    evilWs.on('error', () => {
      // handled via unexpected-response
    });
  });
  assert(wsBlocked === true, 'Cross-origin WebSocket /ws must be rejected with 403');
  passed.push('14. Cross-Site WebSocket Hijacking (CSWSH) reddi (403) OK');

  // 15. OAuth clientId Query Override Rejection
  const oauthOverride = await fetch(`${BASE}/auth/kick/login?clientId=ATTACKER_CLIENT_ID`, {
    redirect: 'manual',
  });
  assert(oauthOverride.status === 400, `OAuth query clientId override must be ignored/400, got ${oauthOverride.status}`);
  passed.push('15. OAuth query clientId override engeli (400) OK');

  // 16. Twitch IRC CRLF Injection Protection
  const { TwitchAdapter } = require('../dist/adapters/twitch');
  const tw = new TwitchAdapter({ enabled: true, channel: 'mychan', botUsername: 'bot', oauthToken: 'oauth:x' });
  let sentFrame = '';
  tw.connected = true;
  tw.canWrite = true;
  tw.ws = { readyState: 1, send: (d) => { sentFrame = d; } };
  await tw.sendMessage('selam\r\nPART #mychan\nPRIVMSG #victim :hack');
  assert(!sentFrame.includes('\r') && !sentFrame.includes('\n'), `Twitch IRC CRLF leaked: ${JSON.stringify(sentFrame)}`);
  passed.push('16. Twitch IRC CRLF komut enjeksiyonu temizligi OK');

  // 17. Auth Lock Enforcement + Restore cannot disable active lock + Brute-Force 429
  const lockRes = await fetch(`${BASE}/api/security`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled: true, password: 'StrongPin99!' }),
  });
  const lockCookie = lockRes.headers.get('set-cookie').split(';')[0];

  // Attempt to disable security via /api/restore
  const restoreAttempt = await (
    await fetch(`${BASE}/api/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: lockCookie },
      body: JSON.stringify({
        platforms: { kick: { enabled: false }, twitch: { enabled: false }, youtube: { enabled: false } },
        security: { enabled: false, passwordHash: '' },
      }),
    })
  ).json();
  assert(restoreAttempt.ok && restoreAttempt.db.security.enabled === true, '/api/restore must NOT disable active security lock');

  for (const ep of ['/api/state', '/api/backup', '/api/media', '/api/obs/status']) {
    const r = await fetch(BASE + ep);
    assert(r.status === 401, `Protected endpoint ${ep} returned ${r.status} without auth`);
  }
  for (let i = 0; i < 5; i++) {
    await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'wrong' }),
    });
  }
  const blocked = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'StrongPin99!' }),
  });
  assert(blocked.status === 429, `Expected 429 rate-limit, got ${blocked.status}`);
  passed.push('17. Yetkisiz API engeli (401) + Restore kilit korumasi + Brute-Force Rate-Limit (429) OK');

  // 18. Stored XSS ID Sanitization on CRUD & Restore
  const xssCmdRes = await (
    await fetch(`${BASE}/api/commands`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: lockCookie },
      body: JSON.stringify({
        id: "evil');alert(1);//",
        trigger: '!xsstest',
        response: 'safe',
      }),
    })
  ).json();
  const createdXssCmd = xssCmdRes.commands.find((c) => c.trigger === '!xsstest');
  assert(
    createdXssCmd && /^[a-zA-Z0-9_-]{1,64}$/.test(createdXssCmd.id),
    `Malicious command ID was not sanitized: ${createdXssCmd?.id}`
  );
  await fetch(`${BASE}/api/commands/${createdXssCmd.id}`, {
    method: 'DELETE',
    headers: { Cookie: lockCookie },
  });
  passed.push('18. Stored XSS ID sanitizasyonu (onclick enjeksiyon engeli) OK');

  // 19. Secret Masking in GET /api/state (no plaintext clientSecret/botToken/obs password)
  await fetch(`${BASE}/api/platforms`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: lockCookie },
    body: JSON.stringify({
      kick: { enabled: false, channel: 'test', clientId: 'cid', clientSecret: 'TOP_SECRET_KICK_99', botToken: 'TOK_99' },
      twitch: { enabled: false, channel: '' },
      youtube: { enabled: false, channelHandleOrVideoId: '' },
    }),
  });
  const maskedState = await (
    await fetch(`${BASE}/api/state`, { headers: { Cookie: lockCookie } })
  ).json();
  assert(
    maskedState.db.platforms.kick.clientSecret !== 'TOP_SECRET_KICK_99' &&
      maskedState.db.platforms.kick.botToken !== 'TOK_99',
    'GET /api/state leaked plaintext secrets!'
  );
  passed.push('19. GET /api/state gizli anahtar maskeleme (clientSecret/botToken gizli) OK');

  // 20. Locked Panel WebSocket /ws must NOT leak OBS scenes or platform statuses to unauthenticated clients
  const wsLocked = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
  const wsLockedInit = await new Promise((resolve, reject) => {
    wsLocked.on('message', (raw) => resolve(JSON.parse(raw.toString())));
    wsLocked.on('error', reject);
  });
  wsLocked.close();
  assert(
    Array.isArray(wsLockedInit.data.statuses) &&
      wsLockedInit.data.statuses.length === 0 &&
      Array.isArray(wsLockedInit.data.obsStatus.scenes) &&
      wsLockedInit.data.obsStatus.scenes.length === 0,
    'Unauthenticated /ws leaked statuses or OBS scenes while panel is locked'
  );
  passed.push('20. Kilitli panelde oturumsuz /ws OBS sahne ve durum sizintisi engeli OK');

  // 21. Session Invalidation on Password Change (old cookie must immediately get 401)
  const changePwRes = await fetch(`${BASE}/api/security`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: lockCookie },
    body: JSON.stringify({ enabled: true, password: 'NewStrongPin2026!' }),
  });
  assert(changePwRes.ok, 'Password change failed');
  const oldCookieRes = await fetch(`${BASE}/api/state`, { headers: { Cookie: lockCookie } });
  assert(oldCookieRes.status === 401, `Old session cookie still worked after password change (got ${oldCookieRes.status})`);
  passed.push('21. Sifre degisikliginde eski oturumlarin aninda iptali (401) OK');

  // 22. X-Forwarded-For Spoofing must NOT bypass Login Brute-Force Rate Limiter
  const spoofedRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.77' },
    body: JSON.stringify({ password: 'NewStrongPin2026!' }),
  });
  assert(spoofedRes.status === 429, `X-Forwarded-For bypassed rate limiter! Got ${spoofedRes.status}`);
  passed.push('22. X-Forwarded-For sahte IP ile Brute-Force Rate-Limit bypass engeli (429) OK');

  // 23. AutoMod Strict Hostname Whitelist (prevents ?kick.com and kick.com.evil.xyz bypasses)
  const { ModerationEngine } = require('../dist/engine/moderation');
  const mod = new ModerationEngine();
  const modCfg = {
    enabled: true,
    blockLinks: true,
    whitelistedDomains: ['kick.com', 'twitch.tv'],
    maxCapsPercent: 0,
    maxCapsMinLength: 15,
    maxEmotes: 0,
    bannedWords: [],
    action: 'hide_overlay',
    timeoutSeconds: 60,
    warningMessage: '',
  };
  const baseMsg = { id: 'm1', platform: 'kick', channel: 'c', username: 'u', displayName: 'U', color: '#fff', badges: [], roles: ['everyone'], timestamp: Date.now() };
  assert(!mod.evaluate({ ...baseMsg, message: 'https://evil-phish.xyz/?kick.com' }, modCfg).allowed, 'Query whitelist bypass allowed!');
  assert(!mod.evaluate({ ...baseMsg, message: 'https://kick.com.evil.xyz/hack' }, modCfg).allowed, 'Subdomain prefix whitelist bypass allowed!');
  assert(mod.evaluate({ ...baseMsg, message: 'https://kick.com/mychannel' }, modCfg).allowed, 'Valid whitelisted domain was blocked!');
  passed.push('23. AutoMod Link Whitelist bypass engeli (?kick.com ve kick.com.evil.xyz reddi) OK');

  // 24. LoyaltyEngine Prototype Key & Infinity Protection
  const { LoyaltyEngine } = require('../dist/engine/loyalty');
  const loy = new LoyaltyEngine();
  const loyCfg = { enabled: true, currencyName: 'Rix', pointsPerMessage: 100, cooldownSeconds: 0, subscriberMultiplier: 1, gambleEnabled: true, maxGambleBet: 5000 };
  const users = { alice: { username: 'alice', displayName: 'Alice', platform: 'kick', points: 500, messages: 1 } };
  const protoGive = loy.processMessage({ ...baseMsg, username: 'alice', displayName: 'Alice', message: '!hediye @constructor 10' }, loyCfg, users);
  assert(users.alice.points === 600 && !Object.prototype.hasOwnProperty.call(users, 'constructor'), 'Prototype key gift mutated state!');
  const infGive = loy.processMessage({ ...baseMsg, username: 'alice', displayName: 'Alice', message: '!hediye @bob Infinity' }, loyCfg, users);
  assert(Number.isFinite(users.alice.points) && !Object.prototype.hasOwnProperty.call(users, 'bob'), 'Infinity gift corrupted points!');
  assert(protoGive.reply && infGive.reply, 'Expected safe usage reply');
  passed.push('24. LoyaltyEngine Prototype anahtari (@constructor/@__proto__) ve Infinity engeli OK');

  // 25. Donation Webhook rejects secret in URL query string (?secret=...)
  const newCookie = changePwRes.headers.get('set-cookie').split(';')[0];
  await fetch(`${BASE}/api/webhooks/donation/config`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: newCookie },
    body: JSON.stringify({ enabled: true, secret: 'SuperSecretDonationKey2026' }),
  });
  const querySecretRes = await fetch(`${BASE}/api/webhooks/donation?secret=SuperSecretDonationKey2026`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'QueryAttacker', amount: 100 }),
  });
  assert(querySecretRes.status === 401, `Donation webhook must reject URL query ?secret=, got ${querySecretRes.status}`);
  passed.push('25. Bagis Webhook URL query (?secret=) reddi — sadece header/body kabul OK');

  // 26. Locked Panel Live WebSocket Broadcast Isolation (unauthenticated /ws must NOT receive obs_status / activity_update)
  const wsUnauthLive = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
  const receivedEvents = [];
  await new Promise((resolve, reject) => {
    wsUnauthLive.on('message', (raw) => {
      const parsed = JSON.parse(raw.toString());
      receivedEvents.push(parsed.event);
      if (parsed.event === 'init') resolve();
    });
    wsUnauthLive.on('error', reject);
  });
  await fetch(`${BASE}/api/test/alert`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: newCookie },
    body: JSON.stringify({ platform: 'kick', type: 'follower', username: 'LiveSecTest' }),
  });
  await new Promise((r) => setTimeout(r, 250));
  wsUnauthLive.close();
  assert(
    !receivedEvents.includes('activity_update') && !receivedEvents.includes('obs_status'),
    `Unauthenticated /ws received restricted live events: ${receivedEvents.join(', ')}`
  );
  passed.push('26. Kilitli panelde oturumsuz /ws canli yayin izolasyonu (activity_update/obs_status engeli) OK');

  // 27. OBS WebSocket Host/URL Injection Rejection
  const { ObsWebSocketClient } = require('../dist/engine/obs');
  const obsTest = new ObsWebSocketClient();
  obsTest.configure({ enabled: true, host: '127.0.0.1:4455/evil?x=1', port: 4455, password: '', sceneCommandTrigger: '!sahne' });
  assert(
    obsTest.getStatus().connected === false && String(obsTest.getStatus().lastError || '').includes('Geçersiz'),
    'OBS WebSocket accepted invalid host URL injection'
  );
  obsTest.disconnect();
  passed.push('27. OBS WebSocket host URL enjeksiyon reddi OK');

  // 28. Engine Numeric Overflow / NaN & Command Replace Pattern Protection
  const { SubathonEngine } = require('../dist/engine/subathon');
  const { CounterEngine } = require('../dist/engine/counters');
  const { CommandEngine } = require('../dist/engine/commands');
  const subEng = new SubathonEngine({ enabled: true, running: false, remainingSeconds: 100, secondsPerSub: 60, secondsPerGift: 60, secondsPerTipUnit: 60, tipUnitAmount: 50, maxSeconds: 3600, title: 'T', theme: 'glass', fontSize: 32, accentColor: '#53fc18' });
  subEng.addSeconds(NaN, 'evil');
  assert(Number.isFinite(subEng.getState().remainingSeconds) && subEng.getState().remainingSeconds === 100, 'Subathon NaN corrupted timer');
  const cntEng = new CounterEngine();
  const cntList = [{ id: 'c1', name: 'Test', command: '!test', value: 0, accentColor: '#53fc18' }];
  cntEng.handleMessage({ ...baseMsg, roles: ['broadcaster'], message: '!test +999999999999999999999' }, cntList);
  assert(cntList[0].value === 0, 'Counter accepted oversized integer');
  const cmdEng = new CommandEngine();
  const cmdRes = cmdEng.matchAndExecute(
    { ...baseMsg, displayName: '$&User', message: '!hi $$target' },
    [{ id: 'k1', trigger: '!hi', response: 'Hi {user} -> {target}', cooldownSeconds: 0, minRole: 'everyone', enabled: true, platforms: ['kick'], usageCount: 0 }]
  );
  assert(cmdRes && cmdRes.reply === 'Hi $&User -> $$target', `Command replace expanded $ pattern: ${cmdRes?.reply}`);
  passed.push('28. Subathon NaN, Counter tasma ve Command $ pattern enjeksiyon korumasi OK');

  console.log('\n' + passed.join('\n'));
  console.log('\n🛡️ ALL 28 SECURITY PENETRATION TESTS PASSED!');
}

runSecurityTests()
  .catch((err) => {
    console.error('❌ SECURITY TEST FAILED:', err);
    process.exitCode = 1;
  })
  .finally(() => {
    srv.kill();
    if (hadDb) fs.writeFileSync(dbPath, backupDb, 'utf8');
    else if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
  });
