# 🔌 02 — Platform Bağlantıları (Kick, Twitch, YouTube)

OpenRix **%100 yasal ve TOS uyumludur**. Hiçbir platformda cookie (çerez) çalma veya sahte tarayıcı taklidi yapmaz; tamamen resmi geliştirici OAuth 2.0/2.1 sistemlerini kullanır.

Panele gir → Sol menüden **"🔌 Platform & Bot Bağlantısı"** sekmesine tıkla.

---

## 💚 1. Kick Bağlantısı (Resmi OAuth 2.1 PKCE)

### Adım Adım:
1. [kick.com/settings/developer](https://kick.com/settings/developer) sayfasına gir ve **"Create Application"** butonuna bas.
2. **Redirect URI** kısmına OpenRix panelindeki Callback adresini yapıştır:
   `http://SUNUCU-ADRESIN:3000/auth/kick/callback`
3. İzinlerden (Scopes) şunları işaretle:
   - `user:read`
   - `channel:read`
   - `chat:write`
   - `events:subscribe`
   - `moderation:ban` *(AutoMod timeout kullanacaksan)*
4. Oluşan **Client ID** ve **Client Secret** bilgilerini OpenRix Kick kartına yapıştır.
5. Kanal adını yaz (ör. `kullaniciadin`) ve **"🔗 Kick ile Resmi Giriş Yap (OAuth 2.1)"** butonuna bas.
6. Açılan Kick ekranında **İzin Ver (Approve)** de → OpenRix'e geri dönecek ve token otomatik kaydedilecek!

> 💡 **Token süresi bitince ne olur?** Hiçbir şey yapmana gerek yok! OpenRix `refresh_token` kullanarak token'ı otomatik yeniler ve diske kaydeder.

---

## 💜 2. Twitch Bağlantısı (Resmi OAuth 2.0 + IRC/Helix)

### Adım Adım:
1. [dev.twitch.tv/console/apps](https://dev.twitch.tv/console/apps) adresine gir → **"Register Your Application"** tıkla.
2. **OAuth Redirect URLs** kısmına şunu ekle:
   `http://SUNUCU-ADRESIN:3000/auth/twitch/callback`
3. Kategori olarak **Chat Bot** seçip kaydet.
4. **Client ID** ve **Client Secret** bilgilerini OpenRix Twitch kartına yapıştır.
5. Twitch kanal adını yaz ve **"🔗 Twitch ile Resmi Giriş Yap (OAuth 2.0)"** butonuna bas.
6. Onayladıktan sonra bot kullanıcı adın ve token'ın otomatik dolacak ve IRC sohbetine bağlanacaktır.

---

## ❤️ 3. YouTube Live Bağlantısı (Resmi Data API v3 + OAuth 2.0)

### Adım Adım:
1. [console.cloud.google.com](https://console.cloud.google.com) üzerinde bir proje oluştur ve **YouTube Data API v3** kütüphanesini etkinleştir.
2. **Credentials (Kimlik Bilgileri)** menüsünden:
   - Sohbeti **okumak** için bir **API Key** oluştur → OpenRix'te `API Key` kutusuna yapıştır.
   - Sohbete **mesaj yazmak** için bir **OAuth 2.0 Client ID (Web Application)** oluştur ve **Authorized redirect URIs** kısmına `http://SUNUCU-ADRESIN:3000/auth/youtube/callback` ekle.
3. **Client ID** ve **Client Secret** bilgilerini OpenRix YouTube kartına girip **"🔗 YouTube ile Resmi Giriş Yap (OAuth 2.0)"** butonuna bas.
4. Yayını açtığında canlı yayın **Video ID** veya linkini `Canlı Yayın Video ID` kutusuna yapıştırıp **"Kaydet ve Bağlan"** butonuna bas.

---

## 🧪 Yayın Açık Değilken Nasıl Test Ederim?
Her platform kartının altında **"🧪 Overlay Simülasyon Testi"** butonu vardır. Yayın kapalıyken bile bu butonlarla sahte mesaj ve bildirim gönderip OBS ekranında her şeyi anında görebilirsin!
