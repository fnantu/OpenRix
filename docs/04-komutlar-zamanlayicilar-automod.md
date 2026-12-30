# ⚡ 04 — Özel Komutlar, Akıllı Zamanlayıcılar ve AutoMod

---

## ⚡ 1. Özel Sohbet Komutları (`!komut`)
Panelde: **⚡ Komutlar (!komut)** sekmesi.

İzleyiciler sohbete `!dc`, `!insta`, `!sistem` gibi bir kelime yazdığında botun anında cevap vermesini sağlar.

### Nasıl Komut Eklenir?
1. **Komut Tetikleyicisi** kutusuna komutu yaz (ör. `!dc`).
2. **Bot Yanıtı** kutusuna botun yazacağı mesajı gir.
3. **Cooldown (sn)** ile komutun kaç saniyede bir kullanılabileceğini seç (spam'i önler).
4. **Minimum Yetki Seviyesi** ile komutu kimlerin kullanabileceğini seç (`Herkes`, `Abone`, `VIP`, `Moderatör`, `Sadece Yayıncı`).
5. **"Komutu Kaydet"** butonuna bas → Kayıtlı komutun yanındaki **"🧪 Test Et"** butonuyla anında dene!

### Kullanabileceğin Dinamik Değişkenler
| Değişken | Ne Yazar? | Örnek |
|---|---|---|
| `{user}` | Komutu yazan kişi | `Selam @Ahmet!` |
| `{target}` | Komutun yanında etiketlenen kişi (`!saril @Veli`) | `@Ahmet, @Veli'ye sarıldı!` |
| `{channel}` | Kanal adı | `OpenRix kanalına hoş geldin!` |
| `{platform}` | Platform adı | `KICK`, `TWITCH`, `YOUTUBE` |
| `{count}` | Komutun toplam kullanım sayısı | `Bu komut 42 kez kullanıldı.` |

---

## ⏱️ 2. Akıllı Zamanlayıcılar (Timers)
Panelde: **⏱️ Zamanlayıcılar (Timers)** sekmesi.

Belirli dakikalarda sohbete otomatik duyuru (Discord linki, takip hatırlatma vb.) atar.

- **Spam Koruması (Minimum Sohbet Mesajı Şartı):** Örneğin *Her 15 dakikada bir, en az 3 mesaj* ayarlarsan; yayın sessizken bot alt alta kendi kendine spam yapmaz, izleyiciler en az 3 mesaj yazana kadar bekler.
- İstediğin zaman **"Şimdi Gönder"** butonuyla beklemeden manuel duyuru atabilirsin.

---

## 🛡️ 3. Otomatik Moderasyon (AutoMod)
Panelde: **🛡️ Otomatik Moderasyon** sekmesi.

Sohbeti küfürden, reklam linklerinden, bağıran büyük harflerden ve emoji spam'inden otomatik korur. *(Yayıncı ve Moderatörler her zaman muaftır.)*

### Aktif Filtreler
1. **Yasaklı Kelimeler:** Her satıra bir kelime yaz.
2. **İzinsiz Link Engelleme:** Açtığında sadece **İzin Verilen Domainler** (`kick.com`, `twitch.tv`, `youtube.com` vb.) dışındaki tüm linkler engellenir.
3. **Maksimum Büyük Harf (CAPS) Oranı (%):** Örn. `%80` üstü büyük harfli mesajları yakalar.
4. **Maksimum Emote / Emoji Sayısı:** Örn. `15` üstü emoji/Kick emote içeren spam mesajları engeller (`0` = sınırsız).

### Kural İhlalinde Ne Yapılsın?
- **Sadece OBS Ekranında Gizle:** Mesaj ekrana düşmez.
- **Gizle + Sohbete Uyarı Yaz:** Bot, uyarı şablonunu (ör. `@{user}, lütfen sohbet kurallarına uyalım!`) sohbete yazar.
- **Platformda Timeout (Sustur) + Gizle + Uyar:** Kick/Twitch resmi API'si üzerinden kullanıcıyı belirlediğin süre (ör. `60 saniye`) boyunca susturur!

### 🧪 Test Laboratuvarı
Sağ karttaki **Yasaklı Kelime / İzinsiz Link / Aşırı CAPS / Emote Spam / Temiz Mesaj** butonlarıyla filtrelerinin çalıştığını anında test edebilir ve aşağıdaki **AutoMod Log** kutusunda engellenenleri görebilirsin.
