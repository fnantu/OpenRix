# 🚀 OpenRix (Türkçe Rehber)

> **Açık Kaynaklı, Kendi Sunucunuzda Barındırılan Yayıncı Botu ve OBS Overlay Paketi**  
> **Kick**, **Twitch** ve **YouTube** yayıncıları için BotRix, Streamlabs ve Nightbot gibi üçüncü parti sitelere bağımlı kalmadan kendi **Pop!_OS Linux** (veya Windows/VPS) sunucunuzda çalıştırabileceğiniz tam kapsamlı araç.

🌍 **[English Documentation (README.md)](./README.md)**  
🌐 **[Aynı Ağ & Farklı Ağ (Uzaktan Erişim) Kurulum Rehberi (GUIDE-NETWORK.tr.md)](./GUIDE-NETWORK.tr.md)**  
📚 **[Adım Adım Özellik Rehberleri — Sıfırdan İleri Seviyeye (docs/)](./docs/README.md)**

---

## ✨ Neler Yapabilir?

1. **🔒 %100 TOS (Kullanım Koşulları) Uyumlu Resmi Developer API Altyapısı:**
   - Hiçbir çerez (cookie) kopyalama, sahte User-Agent veya resmi olmayan (unofficial) uç kullanılmaz.
   - **Kick:** Resmi **Kick Public API v1** (`api.kick.com/public/v1`), **OAuth 2.1 (PKCE)** (`id.kick.com`) ve resmi **Event Webhooks** altyapısını kullanır.
   - **Twitch:** Resmi **Twitch Developer Console OAuth 2.0** (`id.twitch.tv`) ve resmi IRC/Helix protokolünü kullanır.
   - **YouTube:** Resmi **Google Cloud YouTube Data API v3** ve OAuth 2.0 kullanır.
2. **💬 Tam Özelleştirilebilir OBS Sohbet Ekranı (`/overlay/chat`):**
   - Kick (Kick emote görselleri dahil), Twitch ve YouTube sohbetlerini tek bir şeffaf ekranda birleştirir.
   - Kutu genişliği, yazı tipi, yazı boyutu, köşe yuvarlaklığı, renk/opaklık, hizalama, animasyon ve özel CSS ile tamamen kişiselleştirilebilir.
3. **🔔 OBS Bildirim Ekranı & Yerel Sesli Okuma (TTS) (`/overlay/alerts`):**
   - Yeni takipçi, abone, hediye ve baskınlarda 4 hazır ses efekti (`Chime`, `Fanfare`, `Retro`, `Bell`) veya özel `.mp3/.wav` URL, özel GIF/görsel desteği ve ücretsiz yerel Web Speech API TTS (`!tts`).
4. **🎯 OBS Hedef Çubuğu (`/overlay/goals` & `/overlay/goals?id=...`):**
   - Takipçi, abone, bağış veya özel hedefleri canlı ilerleyen şeffaf bar olarak gösterir; yeni bildirimlerde otomatik artar.
5. **🎁 Canlı Çekiliş & 📊 Sohbet Anketi (`/overlay/poll`):**
   - Anahtar kelimeyle (`!katil`) abone çarpanlı çekilişler ve `!1`, `!2` ile canlı OBS anketleri.
6. **🪙 Sadakat Puanı & 🔢 Canlı Sayaçlar (`/overlay/counters`):**
   - İzleyici puan ekonomisi (`!puan`, `!sıralama`, `!kumar`, `!hediye`) ve `!olum +` / `!win +` canlı sayaç widget'ı.
7. **⚡ Özel Komutlar (`!komut`) & ⏱️ Akıllı Zamanlayıcılar:**
   - Cooldown, yetki seviyesi, dinamik değişkenler ve spam korumalı otomatik duyurular.
8. **🛡️ Otomatik Moderasyon (AutoMod):**
   - Yasaklı kelimeler, izinsiz linkler, aşırı CAPS ve emote spam filtresi; isteğe bağlı Kick/Twitch resmi API üzerinden susturma (timeout).
9. **🔒 Kişisel Sunucu Güvenliği & 💾 Yedekleme:**
   - Panel PIN/şifre kilidi (OBS overlay'leri ve Kick webhook etkilenmez) ve tek tıkla JSON yedek alma / geri yükleme.

---

## 🐧 Pop!_OS Linux Sunucusunda Kurulum

Pop!_OS sunucunuzda terminali açıp proje klasörüne gidin:

### Yöntem 1: Otomatik Kurulum Scripti (Tek Komut)
```bash
chmod +x install-popos.sh
./install-popos.sh
```
*(Bu script sunucunuzda Docker varsa Docker ile, yoksa Node.js 20 kurarak otomatik başlatır ve yerel IP adresinizi ekrana yazar).*

### Yöntem 2: Docker Compose ile Kurulum
```bash
docker compose up -d --build
```

---

## 🎥 OBS Studio'ya Nasıl Eklenir?

1. Tarayıcınızdan `http://POPOS-SUNUCU-IP:3000` adresine girerek **OpenRix Yönetim Paneli**'ni açın.
2. **Platform & Bot Bağlantısı** sekmesinden **Kick** kanal adınızı yazıp **"ID Bul"** ve ardından **"Kaydet ve Bağlan"** butonuna tıklayın.
3. **OBS Studio**'yu açın -> **Kaynaklar (Sources)** -> **`+`** -> **Tarayıcı (Browser)** kaynağını seçin:
   - **URL:** `http://POPOS-SUNUCU-IP:3000/overlay/chat`
   - **Genişlik (Width):** `450`
   - **Yükseklik (Height):** `700`
4. Diğer OBS kaynakları için:
   - **Bildirim + TTS:** `http://POPOS-SUNUCU-IP:3000/overlay/alerts`
   - **Hedef Çubuğu:** `http://POPOS-SUNUCU-IP:3000/overlay/goals`
   - **Canlı Anket:** `http://POPOS-SUNUCU-IP:3000/overlay/poll`
   - **Canlı Sayaç:** `http://POPOS-SUNUCU-IP:3000/overlay/counters`

---

## 📄 Lisans

Bu proje [MIT Lisansı](./LICENSE) altında açık kaynaklı olarak sunulmaktadır.
