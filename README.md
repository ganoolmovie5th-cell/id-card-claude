# ID Card

Aplikasi mobile untuk menyimpan dan mengelola kartu identitas digital. Scan, simpan, dan akses kartu identitas (KTP, SIM, BPJS, dll) langsung dari smartphone.

**Tech Stack:** React Native · Expo SDK 58 · TypeScript · React Navigation

## Features
- Foto kartu dari kamera atau galeri, lalu OCR otomatis mengisi nama, nomor, dan field KTP
- 7 jenis kartu: KTP, SIM, NPWP, BPJS Kesehatan, BPJS TK, KRL, KK
- Tampilan visual kartu yang mirip aslinya
- Kunci PIN saat membuka aplikasi
- Data tersimpan terenkripsi di perangkat (expo-secure-store)
- Crop dan kompres gambar

> **Privasi:** OCR mengirim foto kartu ke `api.ocr.space`. Aplikasi meminta persetujuan sekali sebelum foto pertama dikirim; jika ditolak, data diisi manual. Tanpa key sendiri, aplikasi memakai key demo publik (`helloworld`, kuota dipakai bersama). Salin `.env.example` ke `.env` dan isi `EXPO_PUBLIC_OCR_SPACE_API_KEY` dengan key sendiri. Variabel `EXPO_PUBLIC_*` ikut masuk bundle, jadi bukan rahasia.

## Getting Started

```bash
npm install
npx expo start
```

Scan QR code dengan Expo Go di device, atau jalankan di simulator.

## Project Structure
```
src/
  App.tsx             → Root app + navigasi (Lock, Home, AddCard, Detail)
  screens/
    LockScreen.tsx    → Buat atau masukkan PIN
    HomeScreen.tsx    → Daftar kartu tersimpan
    AddCardScreen.tsx → Foto, OCR, form kartu
    DetailScreen.tsx  → Detail kartu (field KTP lengkap)
  components/
    CardVisual.tsx    → Komponen visual kartu
  lib/
    storage.ts        → PIN dan CRUD kartu (secure store)
    ocr.ts            → OCR via api.ocr.space
  types/
    card.ts           → CardType, KTPData, IDCard
```
## Dependencies
- `expo-image-picker` — ambil foto (kamera) atau pilih dari galeri
- `expo-image-manipulator` — crop dan kompres
- `expo-secure-store` — penyimpanan terenkripsi (PIN dan kartu)
- `@react-navigation/native` — navigasi antar layar
## Expo Go & EAS Update
Proyek ini memakai Expo SDK 58. Expo Go di iPhone hanya mendukung SDK terbaru (saat ini 58), jadi proyek dengan SDK lain tidak terbuka di sana.
- Buka lewat QR dari `npx expo start`, atau lewat entri proyek di tab Projects Expo Go setelah update diterbitkan.
- Terbitkan update JavaScript tanpa build ulang:
  ```bash
  eas update --branch preview --message "pesan" --environment preview
  ```
  `--environment` wajib sejak SDK 55. `runtimeVersion` memakai kebijakan `appVersion`, jadi update hanya sampai ke build dengan `version` yang sama di `app.json`.
## License

MIT

## QA

```bash
npm test
./node_modules/.bin/tsc --noEmit
```

Tes: `parseKTP` (OCR) dan storage (mock `expo-secure-store`). `parseKTP` sengaja menerima angka 13-15 digit sebagai kandidat NIK.
