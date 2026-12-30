# 🎁 05 — Canlı Çekiliş, Sohbet Anketi ve Canlı Sayaçlar

---

## 🎁 1. Canlı Çekiliş (Giveaway)
Panelde: **🎁 Çekiliş & Canlı Anket** sekmesi (Sol kart).

### Nasıl Yapılır?
1. **Çekiliş Başlığı / Ödül** yaz (ör. `1000 VP Çekilişi`).
2. **Katılım Komutu** belirle (varsayılan: `!katil`).
3. **Abone / VIP Şans Çarpanı** seç (ör. `2` yaparsan abonelerin çekilişte 2 bileti olur).
4. **"▶️ Çekilişi Başlat"** butonuna bas → Bot tüm platform sohbetlerine otomatik duyuru atar!
5. İzleyiciler sohbete `!katil` yazdıkça **Katılımcılar** listesinde canlı görünür (aynı kişi birden fazla katılamaz).
6. Hazır olduğunda **"⏸️ Katılımı Kapat"** → **"🏆 Kazanan Çek"** butonuna bas!
7. Kazanan hem panelde görünür hem de bot tarafından sohbete `🏆 TEBRİKLER @kullanici!` şeklinde anons edilir. *(Aynı çekilişten birden fazla yedek/kazanan da çekebilirsin; kazanan kişi havuzdan otomatik çıkar.)*

---

## 📊 2. Canlı Sohbet Anketi (Poll)
Panelde: **🎁 Çekiliş & Canlı Anket** sekmesi (Sağ kart).  
OBS URL: `http://SUNUCU-IP:3000/overlay/poll`

### Nasıl Yapılır?
1. **Anket Sorusu** yaz (ör. `Sıradaki oyun ne olsun?`).
2. **Seçenekler** kutusuna her satıra bir seçenek yaz (en az 2, en fazla 6 seçenek):
   ```text
   Valorant
   CS2
   GTA V
   ```
3. **Süre (Saniye)** belirle (`120` = 2 dakika sonra otomatik kapanır, `0` = sen kapatana kadar açık kalır).
4. **"▶️ Anketi Başlat"** butonuna bas → OBS ekranında anket kartı animasyonla belirir ve bot sohbete seçenekleri yazar!
5. İzleyiciler sohbete **`!1`**, **`!2`**, **`!3`** (veya sadece `1`, `2`) yazarak oy verir (kişi başı 1 oy).
6. Çubuklar OBS ekranında anlık hareket eder. İşin bitince **"⏹️ Oylamayı Bitir"** veya **"🗑️ Ekrandan Kaldır"** butonuna bas.

---

## 🔢 3. Canlı Sayaçlar (Counters)
Panelde: **🪙 Sadakat & Sayaçlar** sekmesi (Sağ kart).  
OBS URL: `http://SUNUCU-IP:3000/overlay/counters`

Oyunlarda *"Kaç kere öldüm?"*, *"Bugün kaç win aldık?"* gibi sayaçlar için idealdir!

### Sohbetten Kullanım (Moderatör & Yayıncı)
| Sohbete Yazılan | Ne Yapar? |
|---|---|
| `!olum` | Mevcut sayıyı sohbete yazar (herkes kullanabilir) |
| `!olum +` | Sayacı **1 artırır** |
| `!olum +5` | Sayacı **5 artırır** |
| `!olum -` | Sayacı **1 azaltır** |
| `!olum =10` | Sayacı doğrudan **10** yapar |
| `!olum sıfırla` | Sayacı **0** yapar |

- Paneldeki **`+1` / `-1` / `0`** butonlarıyla da anında değiştirebilirsin.
- Birden fazla sayacın varsa OBS'te ayrı ayrı göstermek için `http://SUNUCU-IP:3000/overlay/counters?id=SAYAC_ID` kullanabilirsin.
