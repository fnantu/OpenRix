# 🎛️ 08 — OBS WebSocket, Etkinlik Geçmişi, Güvenlik ve Yedekleme

---

## 🎛️ 1. OBS Studio WebSocket v5 Kontrolü (`!sahne`)
Panelde: **🎛️ Etkinlik, Etiket & OBS** sekmesi (Sağ kart).

OBS Studio 28 ve üzeri sürümlerde yerleşik gelen **WebSocket v5** ile OpenRix doğrudan OBS'e bağlanır!

### Nasıl Bağlanır?
1. **OBS Studio**'yu aç → Üst menüden **Araçlar (Tools) → WebSocket Sunucu Ayarları**'na tıkla.
2. **"WebSocket sunucusunu etkinleştir"** kutusunu işaretle.
3. **Bağlantı Bilgilerini Göster** butonuna basıp **Port (`4455`)** ve **Şifre** bilgilerini kopyala.
4. OpenRix panelinde **OBS WebSocket Bağlantısı Aktif** kutusunu işaretle, Host (`127.0.0.1` veya OBS'in çalıştığı PC'nin IP'si), Port ve Şifreyi yapıştırıp **"💾 Kaydet & OBS'e Bağlan"** butonuna bas.

### Bağlandıktan Sonra Neler Yapabilirsin?
- **Panelden Tek Tıkla Sahne Değiştir:** Tüm OBS sahnelerin buton olarak listelenir, tıkladığın sahneye anında geçer.
- **Sohbetten Sahne Değiştir (Moderatör & Yayıncı):** Sohbete `!sahne Oyun` veya `!sahne Sohbet` yazarak sahne değiştirilebilir.
- **Puan Ödülü ile Sahne Değiştir:** Ödül Mağazasında bir ödüle OBS sahne adı yazarsan izleyiciler puanla sahne tetikleyebilir!

---

## 📈 2. Canlı Etkinlik Geçmişi (Activity Feed) & OBS Yayın Etiketleri
Panelde: **🎛️ Etkinlik, Etiket & OBS** sekmesi (Sol kart).  
OBS URL: `http://SUNUCU-IP:3000/overlay/labels`

- Gelen tüm takipçi, abone, hediye, raid, bağış ve puan ödülleri **Canlı Etkinlik Geçmişi** listesinde saatleriyle saklanır.
- `/overlay/labels` ekranı ise köşede şık bir şerit halinde **Son Takipçi**, **Son Abone**, **En Yüksek Destek** ve **Son Raid** isimlerini canlı günceller.

---

## 🔒 3. Kişisel Sunucu Güvenliği (Panel Şifre / PIN Kilidi)
Panelde: **🔒 TTS, Güvenlik & Yedek** sekmesi (Sağ kart).

OpenRix'i bir VPS'te veya dışarıya açık bir ağda çalıştırıyorsan yönetim panelini şifreyle kilitleyebilirsin:
1. **Panel Giriş Kilidi Aktif** kutusunu işaretle.
2. En az 4 karakterli bir **Şifre veya PIN** belirle ve **"Güvenlik Ayarını Kaydet"** butonuna bas.
3. Artık yönetim paneline ve ayar API'lerine sadece bu şifreyle girilebilir!

### Güvenlik Detayları:
- **OBS Overlay'leri Bozulmaz:** `/overlay/*`, WebSocket, `/health` ve Kick Webhook (`/api/webhooks/kick`) kilitten muaf tutulur, yani OBS Studio şifresiz çalışmaya devam eder.
- **Kaba Kuvvet (Brute-Force) Koruması:** Aynı IP'den 5 kez yanlış şifre girilirse sistem 15 dakika boyunca o IP'yi `429 Too Many Requests` ile engeller.

---

## 💾 4. Tek Tıkla Yedekleme ve Başka Sunucuya Taşıma
Panelde: **🔒 TTS, Güvenlik & Yedek** sekmesi (Sağ alt kart).

- **⬇️ Yedeği İndir (JSON):** Tüm komutlarını, zamanlayıcılarını, overlay tasarımlarını, puanlarını ve ayarlarını tek bir `.json` dosyası olarak bilgisayarına indirir.
- **⬆️ Yedekten Geri Yükle:** Yeni bir sunucuya geçtiğinde veya format attığında o `.json` dosyasını seçmen yeterlidir — her şey saniyeler içinde eski haline döner!
