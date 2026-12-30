# 🌐 OpenRix — Self-Hosting & Remote Access Guide (Same Network & External Network)

This beginner-friendly guide walks you through running **OpenRix** on your own Linux/Windows server (Pop!_OS, Ubuntu, Debian, Raspberry Pi, or VPS) and connecting to it safely from **the same local network (LAN)** or **from anywhere over the internet (WAN)**.

🌍 **[Türkçe Rehber için tıklayın (GUIDE-NETWORK.tr.md)](./GUIDE-NETWORK.tr.md)**

---

## 📌 Which Setup Fits You Best?

| Scenario | Best When... | Difficulty |
| :--- | :--- | :--- |
| **🏠 Part 1: Same Network (Home LAN)** | Your server and streaming PC are connected to the **same router/Wi-Fi** | ⭐ Easy (2 min) |
| **🌍 Part 2A: External — Cloudflare Tunnel** | You want HTTPS remote access & **Kick Webhooks** **without opening router ports** | ⭐⭐ Easy & Free (Recommended) |
| **🔒 Part 2B: External — Tailscale (Private VPN)** | Only **your own devices** should reach OpenRix remotely (zero public exposure) | ⭐ Very Easy & Free |
| **☁️ Part 2C: External — VPS / Domain + Caddy** | You have a cloud VPS and your own domain (`bot.yourdomain.com`) | ⭐⭐⭐ Intermediate |

---

## 0. Start OpenRix on Your Server (Pop!_OS / Ubuntu / Debian)

```bash
git clone https://github.com/fnantu/OpenRix.git
cd OpenRix
chmod +x install-popos.sh && ./install-popos.sh
```

---

## 🏠 PART 1: Connecting on the Same Network (Home LAN)

### Step 1: Find Your Server's Local IP Address
Run this command on your server (or click **🌐 Remote Access Guide** inside the OpenRix dashboard to see it automatically):

```bash
hostname -I | awk '{print $1}'
```
Example output: `192.168.1.42`

### Step 2: Allow Port 3000 on Your Server Firewall (UFW)
```bash
sudo ufw allow 3000/tcp
```

### Step 3: Open OpenRix from Your Streaming PC / Phone
* **Dashboard:** `http://192.168.1.42:3000`
* **Live Stream Deck Dock:** `http://192.168.1.42:3000/dock`
* **OBS Chat Overlay:** `http://192.168.1.42:3000/overlay/chat`
* **OBS Alerts Overlay:** `http://192.168.1.42:3000/overlay/alerts`

> **💡 Tip:** Set a **DHCP Reservation (Static Local IP)** in your router settings so your server always keeps the same `192.168.1.X` IP after reboots.

---

## 🌍 PART 2: Connecting from a Different Network (Remote Internet Access)

> [!CAUTION]
> **Security First:** Before exposing OpenRix outside your home network, enable a strong **Panel Password / PIN** in Dashboard -> **🔒 Security & Backup**.

### Option 2A: Cloudflare Tunnel (No Port Forwarding, Free HTTPS — Recommended)

1. Install `cloudflared` on your Linux server:
   ```bash
   curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb -o cloudflared.deb
   sudo dpkg -i cloudflared.deb
   ```
2. **Quick temporary test URL (no domain needed):**
   ```bash
   cloudflared tunnel --url http://localhost:3000
   ```
3. **Permanent custom domain (`https://bot.yourdomain.com`):**
   - In Cloudflare Dashboard -> **Zero Trust -> Networks -> Tunnels -> Create a Tunnel**, run the provided `cloudflared service install` command.
   - Map Public Hostname `bot.yourdomain.com` -> `HTTP` -> `localhost:3000`.
   - Enable `TRUST_PROXY=true` in `docker-compose.yml` under `environment:` so rate limiting sees real visitor IPs, then run `docker compose up -d`.

---

### Option 2B: Tailscale (Zero-Config Private VPN for Personal Devices)

1. Install Tailscale on your server:
   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo tailscale up
   ```
2. Check your private Tailscale IP:
   ```bash
   tailscale ip -4
   ```
3. Install Tailscale on your phone or remote laptop with the same account and visit `http://<TAILSCALE_IP>:3000`.

---

### Option 2C: Cloud VPS + Custom Domain with Caddy (Auto HTTPS)

1. Point an `A` DNS record (`bot.yourdomain.com`) to your VPS IP.
2. Install Caddy (`sudo apt install -y caddy`) and edit `/etc/caddy/Caddyfile`:
   ```caddy
   bot.yourdomain.com {
       reverse_proxy localhost:3000
   }
   ```
3. Reload Caddy (`sudo systemctl reload caddy`), set `TRUST_PROXY=true` in `docker-compose.yml`, and block direct public access to port 3000 (`sudo ufw allow 80,443/tcp && sudo ufw deny 3000/tcp`).
