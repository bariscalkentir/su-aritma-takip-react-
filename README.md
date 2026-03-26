# 💧 Su Arıtma Takibi - React Native Mobil Uygulaması

Su arıtma cihazı satan, kurumsal veya bireysel düzeyde servis ve bakım sağlayan işletmeler için özel olarak geliştirilmiş tam kapsamlı bir **Müşteri İlişkileri, Satış, Servis ve Finans Yönetimi** mobil uygulamasıdır.

React Native ve Expo altyapısı ile hem **iOS** hem de **Android** cihazlarda yüksek performans ve yerel (native) deneyim sunmak üzere tasarlanmıştır.

---

## 🚀 Öne Çıkan Özellikler

Uygulama, bir su arıtma firmasının tüm ihtiyaçlarını uçtan uca yönetebilmesi için 7 ana modülden oluşmaktadır:

1. **📊 Dashboard (Kontrol Paneli)**
   - Gelir, gider, aktif müşteri sayısı ve bekleyen servis taleplerini anlık gösteren istatistiksel özet ekranı.
   - Yaklaşan bakım tarihleri ve acil bildirimler.

2. **👥 Müşteri Yönetimi (CRM)**
   - Bireysel, kurumsal ve bayi segmentasyonuna dayalı müşteri profilleri.
   - Müşterinin sahip olduğu cihazlar, ekstra parçalar, toplam borç ve tahsilat durumlarının tek ekrandan takibi.
   - Harita üzerinden müşteri lokasyonunun (Enlem/Boylam) yönetimi.

3. **📦 Ürün ve Stok Takibi**
   - Cihaz, filtre, yedek parça ve aksesuar kategorilerinde envanter yönetimi.
   - Barkod, SKU, seri numarası bazlı stok tutma ve asgari (minimum) stok uyarıları.
   - Çoklu depo desteği ile ürün maliyet ve satış fiyatlandırması.

4. **💰 Satış ve Tahsilat (Finans)**
   - Yeni satış kaydı oluşturma, ürün çoklu seçimi ve indirim oranları belirleme.
   - Nakit, Kredi Kartı, Havale/EFT ve Taksitli ödeme planları oluşturabilme özelliği.
   - Tahsilat planına göre ödenen ve kalan tutarların takibi, gecikmiş ödeme uyarıları.

5. **🔧 Servis ve Arıza Yönetimi**
   - Müşterilerden gelen arıza (düşük/orta/yüksek/acil) taleplerinin açılması.
   - Teknisyen ataması, servis durum güncellemeleri (Bekliyor, Atandı, Devam Ediyor, Çözüldü).
   - Çözüm açıklaması ve kullanılan teknik malzemenin sisteme işlenmesi.

6. **⚙️ Periyodik Bakım Takvimi**
   - Satılan cihazların veya filtrelerin ömürlerine göre (örn. 6 aylık veya yıllık) bakım planlaması.
   - Kurulum, arıza veya periyodik bakım durumlarına özel teknisyen takibi.
   - Bakım sırasında değiştirilen ürünlerin stoktan düşülerek toplam maliyetin yansıtılması.

7. **📈 Finans ve Ön Muhasebe**
   - Genel gelir-gider (kasa) hareketleri.
   - Kategori bazlı finansal raporlamalar, satış entegrasyonu ile otomatik çalışan gelir kayıtları.

---

## 🏗 Sistem Mimarisi ve Veri Modelleri (TypeScript)

Uygulamanın temel veri mimarisi (Modelleri) `src/types/index.ts` altında sıkı type-check (TypeScript) prensipleriyle tanımlanmıştır. 

- **`User`**: Admin, Teknisyen gibi yetki düzeyleri ve rolleri içeren personel profilleri.
- **`Customer`**: Kapsamlı müşteri kayıtları, bakiyeleri, cihaz takibi ve segmentasyon.
- **`Product`**: Envanter alt yapısı, stok uyarıları, birim, lot numarası ve depo tanımları.
- **`Maintenance`**: Teknisyene atanan, kullanılan yedek parçaların maliyetlerini tutan sistem kalbi.
- **`Sale` & `Payment`**: Sepete atılan ürünlerin detayları, taksitli satışlar, otomatik oluşturulan tahsilat planları.
- **`ServiceRequest`**: Çağrı merkezi / bayi üzerinden düşen ticket (servis talebi) havuzu.

---

## 🛠 Kullanılan Teknolojiler

- **Core Framework:** React Native / Expo (SDK 54)
- **Dil:** TypeScript (Tam kapsamlı Strict Type Desteği)
- **State Yönetimi:** React Context API (Gelecek fazda Redux `store` planlanmıştır)
- **Navigasyon:** React Navigation v6 (Bottom Tabs & Stack)
- **Veri Depolama:** AsyncStorage (Geçici lokal veri)
- **Grafik Çizimleri:** React Native Chart Kit

---

## 📁 Proje Klasör Yapısı

```bash
📦 src
 ┣ 📂 context       # Global state ve provider dosyaları (AppContext vb.)
 ┣ 📂 navigation    # Stack ve Bottom Tab tanımlamaları (MainTabs vb.)
 ┣ 📂 screens       # Uygulamanın tüm sayfaları (Dashboard, Customers, Sales, Service...)
 ┣ 📂 store         # Redux mağaza yapılandırması (Taslak)
 ┣ 📂 types         # TypeScript model tanımlamaları (DTS - index.ts)
 ┗ 📜 App.tsx       # Expo kök (root) bileşeni, navigasyon sarmalayıcısı
```

---

## 💻 Kurulum ve Çalıştırma

Geliştirme ortamını yerel bilgisayarınızda kurmak için aşağıdaki adımları izleyin:

### Gereksinimler
- **Node.js**: v18 veya daha güncel (Önerilen: v20 LTS)
- **Paket Yöneticisi**: npm veya yarn
- **Test ve Build**: Mobil cihazınızda "Expo Go" uygulaması veya bilgisayarınızda iOS Simulator / Android Emulator.

### Adım Adım Kurulum

1. Repoyu bilgisayarınıza çekin:
   ```bash
   git clone https://github.com/bariscalkentir/su-aritma-takip-react-.git
   cd su-aritma-takip-react-
   ```

2. NPM modüllerini kurun:
   ```bash
   npm install
   ```

3. Expo geliştirici sunucusunu başlatın:
   ```bash
   npx expo start
   ```

4. Çıkan QR kodu cihazınızdaki **Expo Go** uygulamasına okutun.

### Native Uygulama Ortamında Çalıştırma (Bare Workflow veya Prebuild)

iOS Simulator için:
```bash
npx expo run:ios
```

Android Emulator için:
```bash
npx expo run:android
```

---

## 📦 Build Süreçleri (Production)

Apple Store ve Google Play için yerel build gereksinimlerinde prebuild yapısı kullanılır.

**iOS İçin:**
```bash
npx expo prebuild --platform ios
cd ios && pod install
xcodebuild
```

**Android İçin:**
```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

---

*Geliştirme Ekibi & Katkıda Bulunanlar: @bariscalkentir ve AI Destekli İş Akışı.*