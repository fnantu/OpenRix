# 🎬 OpenRix — Dual-PC Yayın & Camsız Temiz Kayıt Rehberi (Windows Oyun PC ➔ Pop!_OS GTX 1650 Ti)

Bu rehber, **Windows oyun bilgisayarınızda %100 camsız ve overlay'siz temiz kayıt** alırken, görüntüyü yerel ağ üzerinden **Pop!_OS Linux (GTX 1650 Ti)** yayın bilgisayarınıza aktarıp oradan **OpenRix Chat/Alert + Kamera** ekleyerek **Kick / Twitch / YouTube**'a yayın yapmanızı sağlar.

```text
[Windows Oyun PC]                                 [Pop!_OS Laptop — GTX 1650 Ti]
 ├─ Oyun Yakalama (Camsız, Overlay'siz)            ├─ MediaMTX (SRT/RTMP Alıcı)
 │    ├─► Diske Temiz Kayıt (Montajlık)            ├─ OpenRix (localhost:3000)
 │    └─► Yerel Ağ SRT (35 Mbps, 0 Kayıp) ────────►├─ Linux OBS (+ Kamera + OpenRix Chat/Alerts)
                                                   └─► NVENC H.264 ──► Kick / Twitch / YouTube
```

---

## 1. ADIM: Pop!_OS Laptopta OpenRix + Yerel Yayın Alıcısını (MediaMTX) Başlatın

OpenRix klasöründe tek komutla hem **OpenRix**'i hem de yerel ağ görüntü alıcısını (**MediaMTX**) başlatın:

```bash
docker compose --profile ingest up -d --build
```

Güvenlik duvarında yerel ağ portlarına izin verin:

```bash
sudo ufw allow 3000/tcp   # OpenRix Web Panel & Overlays
sudo ufw allow 8890/udp   # SRT (Önerilen - Düşük gecikmeli yerel aktarım)
sudo ufw allow 1935/tcp   # RTMP (Alternatif yerel aktarım)
```

Pop!_OS laptopunuzun yerel IP adresini öğrenin:
```bash
hostname -I | awk '{print $1}'
```
*(Örnek: `192.168.1.50` — aşağıda bunu `POPOS-IP` olarak kullanacağız).*

> **💡 Kablo Önerisi:** İki cihazın da mümkünse **Ethernet kablosuyla** (veya en azından 5 GHz Wi-Fi ile) aynı modeme bağlı olması 30–40 Mbps yerel aktarımda takılmayı tamamen önler.

---

## 2. ADIM: Windows Oyun PC — OBS Ayarları (Camsız Kayıt + Yerel Aktarım)

Windows'taki OBS Studio'da sadece **temiz oyun sahnenizi** oluşturun (kamera ve chat overlay **koymayın**):

### A. Camsız Temiz Kayıt Ayarı
1. **Ayarlar -> Çıkış (Output) -> Kayıt (Recording):**
   * **Kayıt Biçimi:** `Matroska Video (.mkv)` (elektrik kesilse bile dosya bozulmaz, sonra OBS içinden otomatik MP4'e çevrilebilir).
   * **Kodlayıcı:** `NVIDIA NVENC H.264` (veya `HEVC/H.265`)
   * **Oran Kontrolü:** `CQP` — **CQ Düzeyi:** `18–20` (montaj için kristal netlikte temiz kayıt).
   * **Ses Parçaları:** `1` (Oyun Sesi) ve `2` (Mikrofon) olarak ayrı seçerseniz montajda mikrofon ve oyun sesini ayrı ayrı düzenleyebilirsiniz.

### B. Pop!_OS Laptopa Görüntü Gönderme (Yayın Sekmesi)
1. **Ayarlar -> Yayın (Stream):**
   * **Hizmet (Service):** `Özel... (Custom...)`
   * **Sunucu (Server):**
     * **Önerilen (SRT — En düşük gecikme):**
       ```text
       srt://POPOS-IP:8890?streamid=publish:game&pkt_size=1316
       ```
     * **Alternatif (RTMP):**
       ```text
       rtmp://POPOS-IP:1935/game
       ```
   * **Yayın Anahtarı (Stream Key):** Boş bırakın (SRT'de gerekmez).
2. **Ayarlar -> Çıkış -> Yayın (Streaming):**
   * **Kodlayıcı:** `NVIDIA NVENC H.264`
   * **Oran Kontrolü:** `CBR`
   * **Bit Hızı:** `30000` – `40000 Kbps` *(Yerel ağda internet hızınızdan harcamaz; Pop!_OS'a neredeyse kayıpsız görüntü gider).*
   * **Anahtar Kare Aralığı:** `1 s`
3. Artık Windows OBS'te **"Kaydı Başlat"** dediğinizde **camsız temiz kayıt** alır, **"Yayını Başlat"** dediğinizde ise görüntüyü sadece Pop!_OS laptopunuza yollar!

---

## 3. ADIM: Pop!_OS Laptop (GTX 1650 Ti) — OBS Ayarları (Kick / Twitch Yayını)

Pop!_OS'ta OBS Studio'yu kurun (`sudo apt install obs-studio` veya Flatpak) ve sahnenizi şu 3 katmanla oluşturun:

### 1. Katman (En Altta): Windows PC'den Gelen Oyun Görüntüsü
* **Kaynaklar -> `+` -> Ortam Kaynağı (Media Source)**
* **Yerel Dosya (Local File)** kutucuğunun **tikini kaldırın**.
* **Girdi (Input):**
  * SRT kullandıysanız: `srt://127.0.0.1:8890?streamid=read:game`
  * RTMP kullandıysanız: `rtmp://127.0.0.1:1935/game`
* **Ağ Arabellekleme (Network Buffering):** `0 MB` (en düşük gecikme için).
* **Donanım Kod Çözmeyi Kullan (Hardware Decoding):** İşaretli.

### 2. Katman (Ortada): Kamera (Webcam)
* Pop!_OS laptopa bağlı kameranızı (`Video Yakalama Aygıtı (V4L2)`) ekleyin ve köşeye yerleştirin.
* *(Not: Kamera Windows PC'de takılıysa, kamerayı Pop!_OS'a takmanız en temizidir. İsterseniz Windows'ta ayrı bir SRT akışıyla da gönderebilirsiniz).*

### 3. Katman (En Üstte): OpenRix Şeffaf Overlayler
* **Kaynaklar -> `+` -> Tarayıcı (Browser):**
  * **Sohbet:** `http://localhost:3000/overlay/chat`
  * **Bildirimler (Alerts):** `http://localhost:3000/overlay/alerts`
  * *(Veya tek tıkla [http://localhost:3000](http://localhost:3000) üzerinden **"OBS Sahne Paketi İndir"** ile 10 overlay'in hepsini hazır alın).*

### GTX 1650 Ti İçin İdeal Kick / Twitch Yayın Çıkış Ayarları
* **Ayarlar -> Yayın:** Kick veya Twitch yayın anahtarınızı girin.
* **Ayarlar -> Çıkış -> Yayın:**
  * **Kodlayıcı:** `NVIDIA NVENC H.264`
  * **Oran Kontrolü:** `CBR`
  * **Bit Hızı:** `6000` – `8000 Kbps` (Kick 8000 Kbps destekler, upload hızınıza göre seçin)
  * **Anahtar Kare Aralığı:** `2 s`
  * **Ön Ayar (Preset):** `P5: Yavaş (İyi Kalite)` veya `P6`
  * **Ayarlama (Tuning):** `Yüksek Kalite`
  * **Çok Geçişli Mod:** `İki Geçişli (Çeyrek Çözünürlük)`

---

## 4. ADIM: Ana Bilgisayardan (Windows) Her Şeyi Kontrol Etme & Port Tablosu

Oyun oynarken Pop!_OS laptopa dokunmadan her şeyi Windows ana bilgisayarınızdan (veya telefonunuzdan) yönetebilirsiniz:

1. **Pop!_OS OBS'te WebSocket'i Açın:** `Araçlar -> WebSocket Sunucu Ayarları -> WebSocket sunucusunu etkinleştir` (Port: `4455`, bir şifre koyun).
2. **OpenRix Panelinde Bağlayın:** Windows tarayıcınızdan `http://POPOS-IP:3000` -> **🎛️ OBS WebSocket** sekmesine girin:
   * OpenRix'i **Docker** ile çalıştırıyorsanız Host: `host.docker.internal`, Port: `4455`
   * OpenRix'i **doğrudan Node.js** ile çalıştırıyorsanız Host: `127.0.0.1`, Port: `4455`
3. **Canlı Kumandayı Açın:** Windows'taki yan monitörde veya telefonda `http://POPOS-IP:3000/dock` adresini açın. Tek tıkla Pop!_OS OBS sahnelerini değiştirebilir, acil susturabilir, çark çevirebilir ve sayaçları artırabilirsiniz.

### 📋 Gerekli Port Özeti (Pop!_OS Güvenlik Duvarı)

| Port | Protokol | Ne İşe Yarar? | Ağa Açılmalı mı? |
| :--- | :--- | :--- | :--- |
| **`3000`** | TCP | OpenRix Yönetim Paneli + `/dock` + OBS Overlayler | ✅ Evet (Yerel LAN) |
| **`8890`** | UDP | Windows'tan Pop!_OS'a düşük gecikmeli SRT görüntü aktarımı | ✅ Evet (Yerel LAN) |
| **`1935`** | TCP | Alternatif RTMP görüntü aktarımı (SRT kullanıyorsanız gerekmez) | ⚪ İsteğe bağlı (Yerel LAN) |
| **`4455`** | TCP | Pop!_OS OBS WebSocket (OpenRix kendi içinde bağlanır) | ❌ **Hayır (Kapalı kalabilir!)** |

---

## ✅ Sonuç
* **Windows Oyun PC:** Sadece oyun + camsız/overlay'siz tertemiz yerel kayıt.
* **Pop!_OS Laptop (GTX 1650 Ti):** Oyun görüntüsünü alır + Kamera + OpenRix Chat/Alerts ekler + NVENC ile Kick/Twitch'e yayınlar.
