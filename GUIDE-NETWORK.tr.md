# 🌐 OpenRix — Sunucu Kurulum & Uzaktan Erişim Rehberi (Aynı Ağ & Farklı Ağ)

Bu rehber, **hiç sunucu veya ağ tecrübesi olmayan** yayıncılar için hazırlanmıştır.  
OpenRix'i kendi bilgisayarınızda (Pop!_OS, Ubuntu, Debian, Raspberry Pi veya eski bir laptop) çalıştırdıktan sonra, ona **aynı ev ağından** veya **farklı bir ağdan (internetten)** nasıl güvenli şekilde bağlanacağınızı adım adım anlatır.

---

## 📌 Hangi Senaryo Bana Uygun?

| Senaryo | Ne Zaman Seçmelisiniz? | Zorluk |
| :--- | :--- | :--- |
| **🏠 Bölüm 1: Aynı Ağ (Ev İçi / LAN)** | Sunucu (örn. Pop!_OS) ve yayın yaptığınız bilgisayar **aynı modeme/Wi-Fi'a bağlıysa** | ⭐ Çok Kolay (2 dk) |
| **🌍 Bölüm 2A: Farklı Ağ — Cloudflare Tunnel** | Dışarıdan erişmek, **Kick Webhook** kullanmak veya modemde **port açmadan** HTTPS linki almak istiyorsanız | ⭐⭐ Kolay & Ücretsiz (Önerilen) |
| **🔒 Bölüm 2B: Farklı Ağ — Tailscale (Özel VPN)** | Sadece **kendi telefonunuz ve bilgisayarınız** dışarıdan bağlansın, internete hiç açılmasın istiyorsanız | ⭐ Çok Kolay & Ücretsiz |
| **☁️ Bölüm 2C: Farklı Ağ — VPS / Domain + Caddy** | Kiralık bir sunucunuz (VPS) ve kendi alan adınız (`bot.siteniz.com`) varsa | ⭐⭐⭐ Orta |

---

## 0. Başlangıç: Sunucuda OpenRix'i Çalıştırma (Pop!_OS / Ubuntu / Debian)

Sunucunuzda terminali açın ve şu 3 komutu sırayla çalıştırın:

```bash
git clone https://github.com/fnantu/OpenRix.git
cd OpenRix
chmod +x install-popos.sh && ./install-popos.sh
```

> **Bilgi:** Script sisteminizde Docker varsa Docker ile (bilgisayar kapansa/açılsa bile otomatik başlar), yoksa Node.js 20 kurarak OpenRix'i **3000** portunda başlatır.

---

## 🏠 BÖLÜM 1: Aynı Ağda (Ev İçi / LAN) Bağlanma

Yayın bilgisayarınız (Windows/Mac) ve OpenRix sunucunuz (Pop!_OS / Linux) **aynı ev internetine** bağlıysa hiçbir ekstra programa gerek yoktur.

### Adım 1: Sunucunun Yerel IP Adresini Öğrenin
OpenRix kurulu sunucunun terminaline şu komutu yazın:

```bash
hostname -I | awk '{print $1}'
```

Ekranda `192.168.1.42` veya `192.168.0.15` gibi bir numara göreceksiniz. *(Ayrıca OpenRix panelinde sağ üstteki **🌐 Uzaktan Erişim Rehberi** butonuna basarak bu adresi otomatik görebilirsiniz).*

### Adım 2: Sunucu Güvenlik Duvarında (Firewall) 3000 Portuna İzin Verin
Pop!_OS veya Ubuntu'da güvenlik duvarı (UFW) açıksa diğer bilgisayarların bağlanabilmesi için sadece 3000 portunu yerel ağa açın:

```bash
sudo ufw allow 3000/tcp
```

### Adım 3: Yayın Bilgisayarınızdan veya Telefonunuzdan Bağlanın
Artık aynı Wi-Fi/kablolu ağdaki herhangi bir cihazdan tarayıcıyı açıp şunu yazabilirsiniz:
* **Yönetim Paneli:** `http://192.168.1.42:3000`
* **Telefon/Tablet Canlı Kumanda (Stream Deck):** `http://192.168.1.42:3000/dock`
* **OBS Chat Tarayıcı Kaynağı:** `http://192.168.1.42:3000/overlay/chat`
* **OBS Bildirim Tarayıcı Kaynağı:** `http://192.168.1.42:3000/overlay/alerts`

> **💡 Önemli İpucu (IP Değişmesin Diye):** Modeminiz elektrik gidip geldiğinde sunucunuza farklı bir `192.168.1.X` numarası verebilir. Bunun olmaması için modem arayüzünüzde **DHCP Rezervasyonu (Statik Yerel IP)** bölümünden sunucunuzun IP adresini sabitleyin.

---

## 🌍 BÖLÜM 2: Farklı Ağdan (İnternetten Uzaktan) Bağlanma

Ev dışındayken paneli yönetmek, başka bir evdeki moderatörünüze erişim vermek veya **Kick Resmi Webhook** (`https://.../api/webhooks/kick`) kullanmak için OpenRix'in güvenli bir **HTTPS** adresine sahip olması gerekir.

> [!CAUTION]
> **Dışarıya Açmadan Önce Şart:** OpenRix'i internete açmadan önce mutlaka Yönetim Paneli -> **🔒 Güvenlik & Yedekleme** sekmesinden güçlü bir **Panel Şifresi / PIN** belirleyin!

---

### Yöntem 2A: Cloudflare Tunnel (Modemde Port Açmadan, Ücretsiz & En Güvenli — Önerilen)

Modem ayarlarıyla uğraşmadan, sabit IP satın almadan ve ev IP adresinizi gizleyerek ücretsiz **HTTPS** adresi alabilirsiniz.

#### 1. Sunucuya `cloudflared` Kurun (Pop!_OS / Ubuntu / Debian)
```bash
curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb -o cloudflared.deb
sudo dpkg -i cloudflared.deb
```

#### 2A-1) Hızlı Test (Alan Adı Olmadan — Tek Komutla Geçici HTTPS Linki)
Sadece denemek veya tek yayınlık kullanmak için:
```bash
cloudflared tunnel --url http://localhost:3000
```
Terminal size `https://rastgele-isim.trycloudflare.com` şeklinde gerçek bir HTTPS linki verir. Bu linke dünyanın her yerinden girebilirsiniz!

#### 2A-2) Kalıcı Kendi Alan Adınızla (Örn: `https://bot.siteniz.com`)
1. Ücretsiz bir [Cloudflare](https://dash.cloudflare.com) hesabı açın ve domaininizi ekleyin.
2. **Zero Trust -> Networks -> Tunnels -> Create a Tunnel** yolunu izleyin.
3. Cloudflare'in verdiği `sudo cloudflared service install <TOKEN>` komutunu Pop!_OS sunucunuzda çalıştırın.
4. **Public Hostname** sekmesinden:
   * **Subdomain:** `bot` (örn: `bot.siteniz.com`)
   * **Service Type:** `HTTP`
   * **URL:** `localhost:3000`
5. `docker-compose.yml` içindeki `environment:` altına şu satırı ekleyin (gerçek IP tespiti ve rate-limit için):
   ```yaml
   environment:
     - PORT=3000
     - NODE_ENV=production
     - TRUST_PROXY=true
   ```
6. `docker compose up -d` ile yeniden başlatın. Artık `https://bot.siteniz.com` adresiniz 7/24 şifreli HTTPS olarak hazırdır!

---

### Yöntem 2B: Tailscale (Sadece Senin Erişeceğin Sıfır Ayar Özel VPN)

*"Sunucum internete açık olmasın, kimse bulamasın ama ben telefonumdan (4G/5G) veya başka bir evdeki bilgisayarımdan bağlanabileyim"* diyorsanız en kolay çözüm **Tailscale**'dir (kişisel kullanım ücretsizdir).

1. **Pop!_OS Sunucunuza Kurun:**
   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo tailscale up
   ```
   *(Çıkan linke tıklayıp Google/GitHub hesabınızla giriş yapın).*
2. **Sunucunun Tailscale IP'sini Görün:**
   ```bash
   tailscale ip -4
   ```
   *(Örn: `100.85.12.34` gibi sadece size özel bir IP verir).*
3. **Telefonunuza veya Uzak Bilgisayarınıza** Tailscale uygulamasını kurup aynı hesapla giriş yapın.
4. Artık dünyanın neresinde olursanız olun tarayıcıdan `http://100.85.12.34:3000` yazarak sanki aynı evin içindeymiş gibi bağlanabilirsiniz!

> **Not:** Tailscale sadece sizin cihazlarınız içindir; Kick Webhook'ları (Kick sunucularından gelen istekler) için Yöntem 2A (Cloudflare Tunnel) veya 2C (VPS + Caddy) gerekir.

---

### Yöntem 2C: Kiralık Sunucu (VPS) + Kendi Alan Adınız (Otomatik HTTPS ile Caddy)

Bir VPS sunucunuz (Hetzner, DigitalOcean, Contabo vb.) ve alan adınız varsa **Caddy** ile 3 satırda otomatik SSL (HTTPS) kurabilirsiniz:

1. Alan adınızın DNS ayarlarında `bot.siteniz.com` için `A` kaydını VPS IP adresinize yönlendirin.
2. Sunucuda Caddy kurun:
   ```bash
   sudo apt install -y caddy
   ```
3. `/etc/caddy/Caddyfile` dosyasını açıp sadece şu 3 satırı yazın:
   ```caddy
   bot.siteniz.com {
       reverse_proxy localhost:3000
   }
   ```
4. Caddy'yi yeniden başlatın:
   ```bash
   sudo systemctl reload caddy
   ```
5. `docker-compose.yml` içine `- TRUST_PROXY=true` ekleyip `docker compose up -d` çalıştırın.
6. Güvenlik duvarında sadece 80 ve 443 portlarına izin verin (3000 portunu dışarıya kapatın):
   ```bash
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw deny 3000/tcp
   ```

---

## ✅ Hızlı Güvenlik Kontrol Listesi

- [ ] **Panel Şifresi / PIN** aktif edildi (`Güvenlik & Yedekleme` sekmesi).
- [ ] İnternete **Cloudflare Tunnel** veya **Caddy** arkasından çıkıldıysa `TRUST_PROXY=true` ayarlandı.
- [ ] Ev ağında doğrudan modemden **3000 portu dışarıya (Port Forwarding) açılmadı** (bunun yerine Cloudflare Tunnel veya Tailscale kullanıldı).
- [ ] OBS Studio'da Tarayıcı Kaynakları (Browser Source) eklendi ve canlı test butonlarıyla doğrulandı.
