# Su Arıtma Takip - React Native

Su arıtma cihazları için müşteri takip, satış, servis ve bakım yönetimi mobil uygulaması.

## Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Expo sunucusunu başlat
npx expo start
```

## Çalıştırma

### iOS (Simulator)
```bash
npx expo run:ios
```

### Android
```bash
npx expo run:android
```

### Telefonda Çalıştırma
1. `npx expo start` komutuyla sunucuyu başlatın
2. Telefonunuzda Expo Go uygulamasını açın
3. QR kodu tarayın veya IP adresiyle bağlanın

## Teknolojiler

- **Expo SDK 54** - React Native framework
- **React Navigation** - Navigasyon
- **React Native Chart Kit** - Grafikler
- **AsyncStorage** - Yerel veri depolama

## Proje Yapısı

```
src/
├── App.tsx                 # Ana uygulama
├── context/
│   └── AppContext.tsx      # Global state yönetimi
├── navigation/
│   └── MainTabs.tsx       # Tab navigasyonu
├── screens/
│   ├── LoginScreen.tsx    # Giriş ekranı
│   ├── DashboardScreen.tsx # Dashboard
│   ├── CustomersScreen.tsx  # Müşteriler
│   ├── SalesScreen.tsx    # Satışlar
│   ├── ServiceScreen.tsx  # Servis
│   ├── MaintenanceScreen.tsx # Bakım
│   ├── ProductsScreen.tsx # Ürünler
│   ├── FinanceScreen.tsx  # Finans
│   └── MainTabs.tsx       # Ana sekmeler
├── store/
│   └── index.ts           # Redux store (TODO)
└── types/
    └── index.ts           # TypeScript tipleri
```

## Ekranlar

1. **Giriş** - Kullanıcı authenticate
2. **Dashboard** - Genel bakış ve istatistikler
3. **Müşteriler** - Müşteri listesi ve detayları
4. **Satışlar** - Satış kayıtları
5. **Servis** - Servis talepleri
6. **Bakım** - Bakım planlaması
7. **Ürünler** - Ürün kataloğu
8. **Finans** - Gelir-gider takibi

## Gereksinimler

- Node.js 18+
- npm veya yarn
- Expo CLI
- iOS Simulator veya Android Emulator

## Build

Native build için:
```bash
# iOS
npx expo prebuild
cd ios && pod install && xcodebuild

# Android
npx expo prebuild
cd android && ./gradlew assembleDebug
```