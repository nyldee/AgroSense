# AgroSense

AgroSense adalah pot pintar (smart pot) berbasis IoT dengan ESP32. Alat ini membaca kelembapan tanah, suhu dan kelembapan udara, serta level air di tangki, lalu menyiram tanaman secara otomatis dengan pompa 5V lewat relay. Pompa tidak akan menyala kalau air di tangki rendah atau tanah sudah basah.

## Tim

- Muhammad Edlyn Haryandi
- Muhammad Ikhsan Nurasid
- Brilliant Adam Lucky Ionara Dosi P. D.

## Isi repo

| Folder | Isi |
|---|---|
| `firmware/agrosense/` | Kode ESP32 (`agrosense.ino`), logika penyiraman lokal tanpa MQTT |
| `docs/` | `Panduan_Merakit_AgroSense.docx`, panduan merakit langkah demi langkah (versi relay) |
| `presentation/` | `AgroSense.pptx` (slide pameran) dan `Naskah_Presentasi_AgroSense.docx` |
| `presentation/deck/` | Skrip pembuat slide: `crop.py` (memotong gambar dari poster) dan `build_agrosense.js` (pptxgenjs), plus `dashboard.png` |

Catatan: `dashboard.png` hanya tangkapan layar dashboard dari simulator lokal (datanya simulasi). Kode sumber dashboard belum ada di repo ini.

## Komponen

- ESP32 DevKit
- Sensor kelembapan tanah kapasitif v2
- DHT22 (suhu dan kelembapan udara)
- Float switch (pelampung level air tangki)
- Modul relay 5V 1 channel
- Pompa air diafragma 5V dan adaptor 5V
- Dioda 1N4007, DC jack, breadboard, kabel jumper

## Pin ESP32

| Komponen | Pin ESP32 | Keterangan |
|---|---|---|
| Sensor tanah (AOUT) | GPIO34 | Input analog (ADC1) |
| DHT22 (DATA) | GPIO27 | |
| Float switch | GPIO32 | Kaki lain ke GND, pakai pull-up internal |
| Relay (IN) | GPIO25 | Relay menyalakan pompa 5V |
| LED status | GPIO2 | LED bawaan board (bisa diganti GPIO26 untuk LED luar) |
| Buzzer (opsional) | GPIO33 | |

## Cara merakit (ringkas)

ESP32 mendapat daya dari kabel USB. Pompa mendapat daya terpisah dari adaptor 5V, dan sirkuit pompa tidak berbagi GND dengan ESP32.

1. Sensor tanah dan DHT22: VCC ke 3V3 ESP32, GND ke GND, kabel data ke GPIO34 (tanah) dan GPIO27 (DHT22).
2. Float switch: satu kaki ke GPIO32, kaki lainnya ke GND (pull-up internal, tidak perlu resistor).
3. Relay (SRD-05VDC-SL-C): VCC ke VIN ESP32 (5V dari USB), GND ke GND ESP32, IN ke GPIO25. Relay ini aktif HIGH.
4. Pompa: positif adaptor 5V ke COM relay, NO relay ke positif pompa (titik merah), negatif pompa langsung ke negatif adaptor.
5. Dioda 1N4007 dipasang paralel dengan pompa, sisi bergaris ke positif pompa (dioda flyback).

Detail lengkap, gambar, dan langkah uji ada di [docs/Panduan_Merakit_AgroSense.docx](docs/Panduan_Merakit_AgroSense.docx). Kalau ada beda, ikuti panduan itu.

## Cara upload (flash) firmware

1. Pasang [Arduino IDE](https://www.arduino.cc/en/software).
2. Tambahkan board ESP32: **File > Preferences > Additional Board Manager URLs**, isi `https://espressif.github.io/arduino-esp32/package_esp32_index.json`, lalu pasang **esp32 by Espressif Systems** dari **Boards Manager**.
3. Pasang library **DHT sensor library** (Adafruit) dari **Library Manager**, ikut pasang **Adafruit Unified Sensor** kalau diminta.
4. Buka `firmware/agrosense/agrosense.ino`.
5. Pilih board **ESP32 Dev Module** dan port COM yang sesuai, lalu klik **Upload**. Kalau macet di "Connecting...", tahan tombol **BOOT** di board sampai upload mulai.
6. Buka **Serial Monitor** pada **115200 baud** untuk melihat pembacaan sensor dan state (MONITOR, COUNTDOWN, WATERING, BLOCKED).

## Kalibrasi dan pengaturan

Ubah konstanta di bagian atas `agrosense.ino`:

- `SOIL_D` dan `SOIL_W`: nilai ADC sensor tanah saat kering (di udara) dan basah (di air), dari hasil kalibrasi.
- `AMBANG_KERING` (default 40%) dan `AMBANG_BASAH` (default 80%): batas mulai siram dan batas tanah dianggap basah.
- `DURASI_SIRAM_MS` (default 5 detik): lama pompa menyala sekali siram.
- `RELAY_AKTIF_HIGH`: ganti ke `false` kalau relay ternyata aktif LOW.
- `FLOAT_PENUH_SAAT_TERBUKA`: sesuaikan dengan arah pemasangan float switch.

## Membuat ulang slide

Butuh Node.js (`pptxgenjs`, `sharp`) dan Python (`Pillow`, `numpy`):

```bash
python crop.py poster.png              # memotong ikon/foto dari render poster A2 ke /home/user/assets
node build_agrosense.js <folder_assets> AgroSense.pptx <folder_skill_pptx>
```

Path di `crop.py` masih tertulis `/home/user/assets`, sesuaikan dengan komputer kamu. Render poster dan `apply_theme.js` (folder skill pptx) tidak ada di repo ini.
