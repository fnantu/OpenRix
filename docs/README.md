# 📚 OpenRix Kullanım Kılavuzu (Adım Adım, Sıfırdan İleri Seviyeye)

Hoş geldin! Bu klasördeki rehberler, **hiç kod bilmeyen bir yayıncının bile** 5 dakikada kendi **OpenRix** sunucusunu kurup tüm özellikleri kullanabilmesi için en sade dille hazırlanmıştır.

---

## 🗺️ Hangi Özellik İçin Hangi Rehbere Bakmalısın?

| # | Rehber | İçinde Neler Var? |
|---|---|---|
| 1 | **[01 — Kurulum ve Başlangıç](./01-kurulum-ve-baslangic.md)** | Windows, Pop!_OS/Linux ve Docker kurulumu, ilk açılış, Cloudflare Tunnel |
| 2 | **[02 — Platform Bağlantıları](./02-platform-baglantilari.md)** | Kick, Twitch ve YouTube hesaplarını %100 yasal OAuth ile bağlama |
| 3 | **[03 — OBS Overlay'leri ve Görsel Tasarım](./03-obs-overlay-tasarimi.md)** | 7 farklı OBS ekranını ekleme, boyut, renk, font, tema ve özel görsel ayarlama |
| 4 | **[04 — Komutlar, Zamanlayıcılar ve AutoMod](./04-komutlar-zamanlayicilar-automod.md)** | `!dc` gibi özel komutlar, otomatik duyurular, küfür/link/CAPS/emote filtresi ve susturma |
| 5 | **[05 — Çekiliş, Anket ve Canlı Sayaçlar](./05-cekilis-anket-sayaclar.md)** | `!katil` ile çekiliş, `!1 / !2` ile canlı anket, `!olum +` / `!win +` sayaçları |
| 6 | **[06 — Sadakat Puanı ve Ödül Mağazası](./06-sadakat-puani-odul-magazasi.md)** | `!puan`, `!top`, `!kumar`, `!hediye` ve puanla GIF/ses patlatma (`!odul`) |
| 7 | **[07 — Şarkı İsteği (!sr) ve Sesli Okuma (TTS)](./07-sarki-istegi-ve-tts.md)** | YouTube şarkı sırası (`!sr`), panel oynatıcısı ve ücretsiz Türkçe sesli okuma (`!tts`) |
| 8 | **[08 — OBS Sahne Kontrolü, Etkinlik, Güvenlik & Yedek](./08-obs-websocket-etkinlik-guvenlik.md)** | `!sahne` ile OBS kontrolü, canlı etkinlik listesi, panel şifre kilidi ve JSON yedek alma |

---

## 🎥 Tek Bakışta Tüm OBS Tarayıcı Kaynağı (Browser Source) Adresleri

`SUNUCU-IP` yerine kendi bilgisayarında çalışıyorsan `localhost`, başka bir Linux/VPS sunucuda çalışıyorsan o sunucunun IP adresini yaz (ör. `192.168.1.50`).

| Özellik | OBS URL Adresi | Önerilen OBS Boyutu |
|---|---|---|
| 💬 **Sohbet (Chat)** | `http://SUNUCU-IP:3000/overlay/chat` | `460 × 700` |
| 🔔 **Bildirim + TTS + Ödüller** | `http://SUNUCU-IP:3000/overlay/alerts` | `600 × 350` |
| 🎯 **Hedef Çubuğu (Goal Bar)** | `http://SUNUCU-IP:3000/overlay/goals` | `560 × 140` |
| 📊 **Canlı Anket (Poll)** | `http://SUNUCU-IP:3000/overlay/poll` | `500 × 380` |
| 🔢 **Canlı Sayaç (Counter)** | `http://SUNUCU-IP:3000/overlay/counters` | `320 × 100` |
| 🏷️ **Yayın Etiketleri (Son Takipçi/Abone)** | `http://SUNUCU-IP:3000/overlay/labels` | `900 × 80` |
| 🎵 **Şu An Çalan Müzik** | `http://SUNUCU-IP:3000/overlay/music` | `460 × 110` |
| ⏳ **Subathon Geri Sayım Sayacı** | `http://SUNUCU-IP:3000/overlay/timer` | `380 × 130` |
| 🎡 **Çarkıfelek (Wheel of Fortune)** | `http://SUNUCU-IP:3000/overlay/wheel` | `420 × 450` |
| 👁️ **Toplam İzleyici Sayacı** | `http://SUNUCU-IP:3000/overlay/viewers` | `380 × 80` |

> 💡 **İpucu:** Birden fazla hedef çubuğu veya sayaç göstermek istersen URL'nin sonuna `?id=HEDEF_ID` ekleyebilirsin (panelde **"🔗 Bu Hedefin Linki"** butonuna tıklaman yeterli!).
