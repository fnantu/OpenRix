# 🚀 OpenRix

> **Open-Source, Self-Hosted Streaming Chatbot & OBS Overlay Suite**  
> *A lightweight, privacy-first alternative to BotRix, Streamlabs, and Nightbot for **Kick**, **Twitch**, and **YouTube**.*

🌍 **[Türkçe Dokümantasyon için tıklayın (README.tr.md)](./README.tr.md)**  
🌐 **[Same Network (LAN) & Remote Access Setup Guide (GUIDE-NETWORK.md)](./GUIDE-NETWORK.md)**

---

## ✨ Key Features

- **🔒 100% TOS-Compliant Official Developer APIs & OAuth 2.0/2.1:**
  - **Kick:** Uses Kick Official Public API v1 (`https://api.kick.com/public/v1`), Official OAuth 2.1 with PKCE (`https://id.kick.com/oauth/authorize`), and Official Event Subscriptions (`chat.message.sent`, `channel.followed`, `channel.subscription.*`).
  - **Twitch:** Uses Official Twitch Developer OAuth 2.0 (`https://id.twitch.tv/oauth2`), Helix API, and authenticated IRC WebSocket.
  - **YouTube:** Uses Official Google Cloud YouTube Data API v3 & OAuth 2.0.
- **💬 Multi-Platform Transparent OBS Chat Overlay (`/overlay/chat`):**
  - Real-time chat aggregation from **Kick** (with Kick emote image rendering), **Twitch**, and **YouTube Live**.
  - Full visual & dimension customizer: 4 themes (`Glass`, `Neon`, `Minimal`, `Boxed`), 6 Google Fonts, custom width, font size, border radius, gap, alignment, colors, opacity, fade-out timers, badges, and custom CSS.
- **🔔 OBS Stream Alerts & Local TTS Overlay (`/overlay/alerts`):**
  - Animated alerts with 4 built-in sound presets (`Chime`, `Fanfare`, `Retro`, `Bell`), custom `.mp3/.wav` URL, custom GIF/image URL, full size/theme controls, and free local **Web Speech API TTS** (`!tts` + alert readouts).
- **🎯 OBS Goal Bar Overlay (`/overlay/goals` & `/overlay/goals?id=...`):**
  - Customizable follower, subscriber, tip, and custom progress bars that auto-increment on live alerts.
- **🎁 Live Giveaways & 📊 OBS Chat Polls (`/overlay/poll`):**
  - Keyword giveaways (`!katil`) with subscriber luck multipliers and live chat polls (`!1`, `!2`, ...) rendered in real time.
- **🪙 Loyalty Points & 🔢 Live Counters (`/overlay/counters`):**
  - Built-in viewer points economy (`!puan`/`!points`, `!top`, `!kumar`/`!gamble`, `!hediye`/`!give`) and live stream counters (`!olum +`, `!win +`).
- **⚡ Custom Chat Commands (`!command`) & ⏱️ Smart Scheduled Timers:**
  - Unlimited commands with cooldowns, role permissions, dynamic variables, and spam-protected periodic timers.
- **🛡️ AutoMod (Chat Moderation):**
  - Filter banned words, unauthorized URLs, excessive CAPS, and excessive emotes — with overlay hide, chat warning, or official Kick/Twitch platform timeout.
- **🔒 Self-Hosted Security & 💾 Backup/Restore:**
  - Optional panel PIN/password lock (OBS overlays and Kick webhooks remain accessible) + one-click JSON backup & restore.
- **🖥️ 100% Web-Based Bilingual Dashboard (`TR` / `EN`):**
  - Configure everything via the web UI (`http://your-server-ip:3000`) with live side-by-side OBS previews. All data persists automatically in `./data/openrix-db.json`.

---

## 🚀 Quick Start (Docker — Recommended for Pop!_OS & Linux)

```bash
git clone https://github.com/fnantu/OpenRix.git
cd OpenRix
docker compose up -d --build
```

Or run the one-command installer script on **Pop!_OS / Ubuntu / Debian**:

```bash
chmod +x install-popos.sh
./install-popos.sh
```

Then open your browser:
- **Web Dashboard:** `http://localhost:3000` (or `http://YOUR-SERVER-IP:3000`)
- **OBS Chat Browser Source:** `http://YOUR-SERVER-IP:3000/overlay/chat`
- **OBS Alert & TTS Browser Source:** `http://YOUR-SERVER-IP:3000/overlay/alerts`
- **OBS Goal Bar Browser Source:** `http://YOUR-SERVER-IP:3000/overlay/goals`
- **OBS Live Poll Browser Source:** `http://YOUR-SERVER-IP:3000/overlay/poll`
- **OBS Live Counter Browser Source:** `http://YOUR-SERVER-IP:3000/overlay/counters`

---

## 🛠️ Manual Development Setup (Node.js 20+)

```bash
npm install
npm run dev
```

---

## 📄 License

Licensed under the [MIT License](./LICENSE).
