# 🎨 03 — OBS Overlay'leri ve Görsel / Boyut Tasarımı

OpenRix'te **7 ayrı şeffaf OBS ekranı (overlay)** bulunur. Hepsinin rengini, yazı tipini, boyutunu, opaklığını ve ekranda görünecek öğelerini **tek satır kod yazmadan** panelden canlı olarak değiştirebilirsin.

---

## 🎥 OBS Studio'ya Overlay Nasıl Eklenir? (Tüm Overlay'ler İçin Aynı)

1. **OBS Studio**'yu aç.
2. **Kaynaklar (Sources)** kutusunun altındaki **`+`** butonuna bas.
3. **"Tarayıcı (Browser)"** seçeneğine tıkla, bir isim ver (ör. `OpenRix Sohbet`).
4. **URL** kısmına panelin **Genel Bakış** sekmesinden kopyaladığın linki yapıştır.
5. **Genişlik (Width)** ve **Yükseklik (Height)** değerlerini aşağıdaki tabloya göre yazıp **Tamam**'a bas.
6. *Bildirim + TTS ekranı (`/overlay/alerts`) için* **"OBS üzerinden sesi kontrol et"** kutucuğunu işaretlersen OBS mikserinden ses seviyesini de ayarlayabilirsin.

---

## 💬 1. OBS Chat Overlay (`/overlay/chat`)
Panelde: **💬 OBS Chat Overlay** sekmesi.

### Neleri Değiştirebilirsin?
- **Tema:** `Glass` (buzlu cam), `Neon` (parlayan çerçeve), `Minimal` (sadece yazı, arka plansız), `Boxed` (koyu kutu).
- **Boyutlar:** Kutu genişliği (`px`, `0` = tam genişlik), Yazı boyutu (`11–36px`), Köşe yuvarlaklığı (`px`), Mesaj aralığı (`px`), Sola/Sağa hizalama.
- **Renk & Font:** 6 farklı Google Font (`Inter`, `Poppins`, `Montserrat`, `Rubik`, `Space Grotesk`, `JetBrains Mono`), arka plan rengi, opaklık (`0–100%`), yazı rengi.
- **Davranış:** Mesajların kaç saniye sonra silineceği (`0` = hiç silinmesin), ekranda maksimum kaç mesaj duracağı, giriş animasyonu (`Slide Up`, `Slide Left`, `Pop`, `Fade`).
- **Göster / Gizle:** Platform ikonu (Kick/Twitch/YT), rol rozetleri (MOD/SUB/VIP), saat, bot yanıtları, `!` ile başlayan komutlar.
- **Kick Emote:** Kick sohbetindeki `[emote:...]` ifadeleri otomatik gerçek görsel olarak çıkar.

---

## 🔔 2. OBS Bildirim & TTS Overlay (`/overlay/alerts`)
Panelde: **🔔 OBS Bildirim (Alert)** sekmesi.

### Neleri Değiştirebilirsin?
- **Boyut & Tema:** Genişlik (`px`), Yazı boyutu (`px`), Köşe yuvarlaklığı, Tema (`Glass`, `Neon`, `Boxed`, `Minimal`), Giriş animasyonu (`Pop`, `Alttan Kayma`, `Üstten Kayma`, `Fade`), Font, Arka plan rengi & opaklığı, Yazı & Vurgu rengi.
- **Ses:** 4 hazır ses efekti (`Chime`, `Fanfare`, `Retro`, `Bell`) veya kendi `.mp3 / .wav` ses linkin + Ses seviyesi (`%`).
- **Özel Görsel / GIF:** İkon yerine kendi GIF veya PNG linkini yapıştırabilirsin.
- **Göster / Gizle:** Bildirim ikonu ve platform etiketi (`KICK / TWITCH`).
- **Mesaj Şablonları:** Takipçi, Abone, Hediye ve Raid yazılarını `{user}` ve `{amount}` değişkenleriyle istediğin gibi yaz.
- **👻 Bağış / Tutara Göre Video, GIF & Jumpscare Kuralları:**
  - Aynı sekmenin alt kısmında **Tam Tutar** (ör. `tam 66` = Tam Ekran Jumpscare + Ekran Sarsıntısı) veya **Minimum Tutar** (`100+` = Konfetili `.mp4` Video) kuralları oluşturabilirsin.
  - Bilgisayarındaki `.mp4`, `.webm`, `.gif`, `.png`, `.mp3`, `.wav` dosyalarını **📁 Yükle / 🔊 Yükle** butonlarıyla doğrudan kendi OpenRix sunucuna (`data/media/`) yükleyebilirsin.
  - Harici bağış sitelerini (ByNoGame, Ko-fi, özel köprüler) **`POST /api/webhooks/donation`** ucu ve `x-webhook-secret` anahtarıyla bağlayabilirsin. Twitch Bits/Cheer bağışları otomatik olarak `tip` olayı sayılır!

---

## 🎯 3. OBS Hedef Çubuğu (`/overlay/goals`)
Panelde: **🎯 OBS Hedef Çubuğu** sekmesi.

### Neleri Yapabilirsin?
- **Birden Fazla Hedef:** **"➕ Yeni Hedef"** ile sınırsız hedef oluştur (Takipçi, Abone, Bağış veya Özel).
- **Aynı Anda Birden Fazla Bar:** Her hedefin kendi OBS linkini **"🔗 Bu Hedefin Linki"** butonuyla kopyalayıp (`/overlay/goals?id=...`) OBS'e ayrı ayrı koyabilirsin!
- **Otomatik Artış:** *"Yeni takipçi/abone bildirimi gelince otomatik artır"* açıkken her yeni takipçide bar kendiliğinden ilerler ve parlar.
- **Boyut & Görünüm:** Bar genişliği (`px`), bar kalınlığı/yüksekliği (`px`), yazı boyutu, font, köşe yuvarlaklığı, renk/opaklık ve Başlık / Sayı / Yüzde (`%`) aç-kapa.

---

## 📊 4. OBS Canlı Anket (`/overlay/poll`)
Panelde: **🎁 Çekiliş & Canlı Anket** sekmesi → **"🎨 Anket Overlay Görünüm & Boyut Ayarları"**.
- Genişlik, yazı boyutu, font, tema, köşe yuvarlaklığı, vurgu/arka plan/yazı renkleri, opaklık ve Yüzde / Oy Sayısı / Alt Bilgi (`!1, !2`) aç-kapa.

---

## 🔢 5. Canlı Sayaç (`/overlay/counters`) — 🏷️ Etiketler (`/overlay/labels`) — 🎵 Müzik (`/overlay/music`)
- Her birinin kendi sekmesinde tema, yazı boyutu, renk ve görünür öğe ayarları bulunur.
- İleri seviye kullanıcılar için tüm overlay'lerde **Özel CSS** kutusu mevcuttur.
