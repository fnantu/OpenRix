# 🚀 01 — Kurulum ve İlk Başlangıç

OpenRix'i çalıştırmak için **sadece 2 dakika** yeterlidir. Kullandığın sisteme göre aşağıdaki yöntemlerden birini seç:

---

## 🐧 Yöntem 1: Pop!_OS / Ubuntu / Linux Sunucuda (En Kolay — Tek Komut)

1. Terminali aç ve OpenRix klasörüne gir:
   ```bash
   cd OpenRix
   ```
2. Otomatik kurulum dosyasını çalıştır:
   ```bash
   chmod +x install-popos.sh
   ./install-popos.sh
   ```
3. İşlem bitince terminal sana tarayıcıdan gireceğin adresi (ör. `http://192.168.1.50:3000`) yazacaktır. O adresi tarayıcıda aç!

---

## 🐳 Yöntem 2: Docker ile Çalıştırma (Önerilen)

Bilgisayarında veya VPS'inde Docker kuruluysa tek komut yeter:

```bash
docker compose up -d --build
```

- Sunucu arka planda sürekli çalışır, bilgisayar yeniden başlasa bile otomatik açılır.
- Tüm ayarların `./data/openrix-db.json` dosyasında güvenle saklanır.
- Sunucunun sağlıklı çalışıp çalışmadığını tarayıcıdan `http://localhost:3000/health` adresine girerek görebilirsin.

### 🌐 Kick Webhook için HTTPS Gerekiyorsa (Cloudflare Tunnel)
Kick'in resmi webhook'ları dışarıdan erişilebilir bir **HTTPS** adres ister. Port açmakla uğraşmadan Cloudflare Tunnel ile 1 komutta açabilirsin:

```bash
CLOUDFLARE_TUNNEL_TOKEN="buraya_cloudflare_tokenin" docker compose --profile tunnel up -d
```

---

## 🪟 Yöntem 3: Windows Bilgisayarda Doğrudan Çalıştırma

1. Bilgisayarında **Node.js 20+** kurulu değilse [nodejs.org](https://nodejs.org) adresinden indirip kur.
2. OpenRix klasöründe **PowerShell** veya **Komut İstemi (CMD)** aç.
3. Sırasıyla şu 3 komutu çalıştır:
   ```bash
   npm install
   npm run build
   npm start
   ```
4. Tarayıcıdan `http://localhost:3000` adresine gir!

---

## 🧪 Her Şeyin Çalıştığını Tek Komutla Test Etme

İstediğin zaman proje klasöründe şu komutu çalıştırarak tüm 15 sistem testini otomatik koşturabilirsin:

```bash
npm test
```

Ekranda `✅ ALL 15 E2E TESTS PASSED!` görüyorsan sistemin %100 sorunsuz çalışıyor demektir.
