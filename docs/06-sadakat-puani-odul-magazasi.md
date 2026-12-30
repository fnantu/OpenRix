# 🪙 06 — Sadakat Puanı ve Puan Ödül Mağazası

İzleyicilerin yayınında aktif oldukça otomatik puan kazanır ve bu puanları hem mini oyunlarda hem de ekranda GIF/ses patlatan ödüllerde harcayabilir!

---

## 🪙 1. Sadakat Puanı (Loyalty Points)
Panelde: **🪙 Sadakat & Sayaçlar** sekmesi (Sol kart).

### Ayarlar Ne İşe Yarar?
- **Puan Birimi Adı:** Kendi kanalına özel isim ver (ör. `RixPuan`, `Altın`, `Elmas`).
- **Mesaj Başı Puan:** İzleyici sohbete mesaj attığında kaç puan kazansın? (Varsayılan: `10`)
- **Cooldown (sn):** Spam yaparak puan kasılmasını önler (ör. `30` saniyede bir puan kazanılır).
- **Abone Çarpanı:** Abone/VIP izleyiciler kaç kat puan kazansın? (Örn. `2` = 20 puan).
- **Mini Oyunlar (`!kumar`):** İstersen tek tıkla aç/kapa ve maksimum bahis limiti koy.

### İzleyicilerin Kullanabileceği Sohbet Komutları
| Komut | Ne Yapar? |
|---|---|
| `!puan` veya `!points` | Kendi puan bakiyeni gösterir (`!puan @Ahmet` ile başkasınınkini de görebilirsin) |
| `!sıralama` veya `!top` | En çok puana sahip ilk 5 izleyiciyi listeler |
| `!kumar 100` veya `!kumar hepsi` | Puanınla şans oyunu oynarsın (55–94 arası 2x, 95–100 arası **JACKPOT 3x**!) |
| `!hediye @Veli 50` | Başka bir izleyiciye kendi puanından gönderirsin |

- Paneldeki **Puan Ekle/Çıkar** kutusuyla istediğin izleyiciye manuel puan ekleyebilir (`+500`) veya düşebilirsin (`-100`).

---

## 🎬 2. Puan Ödül Mağazası (`!odul`)
Panelde: **🎵 Ödül Mağazası & Müzik** sekmesi (Sol kart).

İzleyiciler biriktirdikleri puanla yayında **özel GIF/meme, ses efekti** veya **OBS sahne değişimi** tetikleyebilir!

### Nasıl Ödül Oluşturulur?
1. **Ödül Adı:** Örn. `Jumpscare` veya `Alkış Efekti`.
2. **Komut (`!odul ...`):** Örn. `jumpscare` (izleyiciler `!odul jumpscare` yazacak).
3. **Puan Bedeli:** Örn. `250`.
4. **Görsel / GIF URL:** Ödül kullanıldığında ekranda çıkacak GIF/PNG linki *(isteğe bağlı)*.
5. **Ses Efekti URL:** Ödül kullanıldığında çalacak `.mp3 / .wav` ses linki *(isteğe bağlı, boşsa varsayılan ses çalar)*.
6. **OBS Sahnesi (Opsiyonel):** Örn. `Yakın Kamera` yazarsan, ödül kullanıldığında OBS sahnen otomatik değişir!
7. **"➕ Ödül Ekle"** butonuna bas → Yanındaki **"🧪 Test"** butonuyla OBS ekranında (`/overlay/alerts`) hemen test et!

### İzleyici Komutları
- **`!oduller`** → Aktif tüm ödülleri ve puan fiyatlarını sohbete listeler.
- **`!odul alkis`** → Yeterli puanı varsa puanı düşer, OBS ekranında görsel + ses patlar ve Etkinlik Geçmişine kaydedilir!
