# 🎵 07 — Şarkı İsteği (!sr) ve Yerel Sesli Okuma (TTS)

---

## 🎵 1. Şarkı İsteği (`!sr`) ve "Şu An Çalan" Barı
Panelde: **🎵 Ödül Mağazası & Müzik** sekmesi (Sağ kart).  
OBS URL: `http://SUNUCU-IP:3000/overlay/music`

İzleyicilerin YouTube şarkı linki atarak canlı yayın müzik sırası oluşturmasını sağlar. **Hiçbir YouTube API anahtarına gerek yoktur** (şarkı başlıkları ve kapak görselleri otomatik çekilir).

### Sohbet Komutları
| Komut | Kim Kullanabilir? | Ne Yapar? |
|---|---|---|
| `!sr https://youtu.be/...` | Herkes *(veya seçilen rol)* | Şarkıyı sıraya ekler, sıra boşsa hemen başlatır |
| `!sarki` veya `!song` | Herkes | Şu an çalan şarkıyı ve sıradaki şarkı sayısını yazar |
| `!skip` veya `!geç` | Moderatör / Yayıncı | Çalan şarkıyı atlayıp sıradakine geçer |

### Panelden Kontrol
- **Gömülü YouTube Oynatıcı:** Sıradaki şarkı doğrudan panel içinde otomatik oynar.
- **Sıraya Ekle / Sıradakine Geç / Sırayı Temizle** butonlarıyla tam kontrol sende.
- OBS'e `/overlay/music` eklediğinde izleyiciler şarkının kapağını, adını ve kimin istediğini şeffaf bir kartta görür.

---

## 🔊 2. Yerel Sesli Okuma (TTS — Tamamen Ücretsiz!)
Panelde: **🔒 TTS, Güvenlik & Yedek** sekmesi (Sol kart).

Ücretli TTS servislerine para ödemene gerek yok! OpenRix, tarayıcının/OBS'in kendi **Web Speech API** ses motorunu kullanarak metinleri yerel olarak sesli okur.

### Nasıl Çalışır?
1. OBS Studio'da **`/overlay/alerts`** tarayıcı kaynağının ekli olduğundan emin ol *(TTS sesleri bu kaynaktan çalar)*.
2. Panelde **TTS, Güvenlik & Yedek** sekmesinden:
   - **Sohbet TTS Komutu Aktif (`!tts`)** kutusunu işaretle → İzleyiciler `!tts Selam abi yayın çok iyi` yazdığında sesli okunur!
   - **Takip / Abone Bildirimlerini Sesli Oku** kutusunu işaretlersen yeni takipçi/abone bildirimleri de sesli okunur.
   - **Dil (`tr-TR`, `en-US`, `de-DE`)**, **Hız (`0.5–2.0`)**, **Ses Seviyesi (%)**, **Cooldown (sn)** ve **Minimum Yetki** ayarlarını seçip kaydet.
3. **"🔊 Test Sesi Çal"** butonuna basarak anında dene!

> 🛡️ **Güvenlik:** TTS motoru, mesajlardaki linkleri (`https://...`) ve Kick emote etiketlerini otomatik temizler; ayrıca belirlediğin karakter limitinden fazlasını okumaz.
