# AgroSense

**Irigasi Adaptif Berbasis IoT untuk Tanaman**

Pot tanaman yang menyiram sendiri: ESP32 membaca kelembapan tanah, suhu udara dan level air tangki, lalu menyalakan pompa lewat relay hanya saat dibutuhkan.

Pameran Produk IoT · BINUS University · Desember 2026

## Tim

- 2602183193 - Muhammad Edlyn Haryandi
- 2602208076 - Brilliant Adam Lucky Ionara Dosi P.D
- 2602168053 - MUHAMMAD IKHSAN NURASID

## Isi repo

| Folder | Isi |
|---|---|
| `firmware/agrosense/` | Kode ESP32 (`agrosense.ino`) |
| `docs/` | `Panduan_Merakit_AgroSense.docx` |
| `presentation/` | `AgroSense.pptx` dan `dashboard.png` |

## Latar Belakang

Tanaman butuh air dalam jumlah yang pas. Penyiraman manual sulit menjaga kelembapan tanah tetap stabil, sehingga tanaman mudah kekurangan atau kelebihan air. AgroSense menyiram otomatis berdasarkan data sensor.

- **Siram manual:** disiram berdasarkan perkiraan, bukan kebutuhan sebenarnya.
- **Air tidak pas:** kurang air membuat layu, kelebihan air bisa membusukkan akar.
- **Mudah terlupa:** penyiraman gampang terlewat saat sibuk atau bepergian.
- **Solusi AgroSense:** sensor mengukur kelembapan, pompa menyiram sesuai kebutuhan.

## Fitur Utama & Fungsional

- **Monitoring real-time:** kelembapan tanah, suhu dan kelembapan udara, serta level air tangki dibaca tiap 5 detik dan dikirim ke dashboard.
- **Penyiraman adaptif:** pompa menyala 5 detik saat kelembapan di bawah 40% tiga sampel berturut-turut, lalu menunggu air meresap.
- **Mode Auto & Manual:** mode otomatis dijalankan ESP32. Mode manual menyalakan pompa dari dashboard, tetap dengan pengaman tangki.
- **Notifikasi & riwayat Telegram:** kabar penyiraman selesai, peringatan tangki rendah, dan riwayat kejadian dikirim ke Telegram.

## Antarmuka Pengguna

- **Dashboard web:** data sensor tampil langsung lewat MQTT, saklar mode otomatis / manual, status pompa dan level air tangki.
- **Bot Telegram:** pesan penyiraman selesai, peringatan tangki rendah (pompa diblokir), dan riwayat siram harian.

## Tampilan Dashboard

![Dashboard AgroSense](presentation/dashboard.png)

- Status otomatisasi dan pompa air
- Kelembapan tanah, suhu dan kelembapan udara, serta level tangki air
- Grafik riwayat kelembapan tanah, 120 rekaman terbaru
- Tabel data sensor terakhir, bisa diunduh sebagai CSV

Penyiraman dikendalikan oleh ESP32. Dashboard ini hanya untuk monitoring. Angka di layar adalah data simulasi.

## Arsitektur Keterhubungan Komponen

- **Sensor:** sensor tanah kapasitif (GPIO34, ADC1), DHT22 (GPIO27, suhu & RH), float switch (GPIO32, level tangki).
- **ESP32 DevKit V1:** logika siram lokal + Wi-Fi.
- **Kendali lokal:** modul relay 5V (IN ← GPIO25) → pompa 5V (via kontak COM–NO) → pot tanaman.
- **Wi-Fi · MQTT:** ESP32 → MQTT broker (Mosquitto) → server (Node.js) → dashboard + bot Telegram.

## Peta Pin & Wiring

| Komponen | Sambungan |
|---|---|
| Sensor tanah kapasitif v2.0 | VCC → 3V3, AOUT → GPIO34 (ADC1), GND → GND |
| DHT22 (modul 3 pin) | + → 3V3, OUT → GPIO27, − → GND |
| Float switch (tangki) | kabel 1 → GPIO32, kabel 2 → GND |
| LED bawaan board | GPIO2 |
| Modul relay 5V 1 channel | IN → GPIO25, VCC → VIN ESP32 (5V), GND → GND ESP32, COM ← DC jack +, NO → pompa +, NC tidak dipakai |
| Pompa diafragma 5V | + (merah) → NO relay, − (hitam) → DC jack −, D1 1N4007 melintang, garis ke + |
| Daya ESP32 | USB (laptop / charger HP 5V) |
| Adaptor 5V | khusus pompa, lewat DC jack female (+ ke COM relay, − ke pompa −) |

Sisi pompa terpisah dari ESP32, tanpa GND bersama. Arus pompa lewat terminal relay dan kabel silikon, bukan breadboard.

## Relay sebagai Saklar Pompa

Modul relay 5V 1 channel **SRD-05VDC-SL-C**.

**Sisi kendali** (daya 5V dari USB ESP32)
- VCC → VIN ESP32 (5V)
- GND → GND ESP32
- IN → GPIO25 (aktif HIGH)
- Relay tetap OFF saat ESP32 reset

**Sisi pompa** (daya dari adaptor 5V lewat DC jack)
- DC jack + → COM
- NO → kaki + pompa
- Kaki − pompa → DC jack −
- D1 1N4007 melintang di kaki pompa

| | |
|---|---|
| 10 A | kapasitas kontak relay (30 VDC), jauh di atas arus pompa mini |
| 3,3 V | sinyal GPIO25 sudah cukup memicu pin IN |
| 0 | GND bersama antara sisi ESP32 dan sisi pompa |

## Logika Irigasi

**Mode otomatis**
1. Tangki rendah? Ya: matikan pompa, kirim peringatan.
2. Tidak: tanah kering? (< 40%, 3 sampel). Ya: hitung mundur 3 detik, siram 5 detik. Tidak: pompa tetap mati.
3. Usai menyiram, tunggu air meresap. Ukur ulang sebelum siklus berikutnya.

**Parameter di firmware**
- Sensor dibaca tiap 5 detik
- Ambang kering 40%, harus kering 3 sampel berturut-turut
- Hitung mundur 3 detik, pompa menyala 5 detik
- Diblokir saat tanah basah (≥ 80%), lepas di bawah 75%
- Cek tangki terus berjalan, juga saat pompa menyala
- Sensor error (nilai 0 / 4095) memblokir pompa

## Integrasi AI/ML: Rencana TinyML

Tujuan: memprediksi kebutuhan air tanaman dari riwayat sensor, supaya penyiraman tidak hanya bergantung pada satu ambang tetap.

1. **Kumpulkan data:** riwayat kelembapan tanah, suhu, RH dan waktu siram dari server MQTT.
2. **Latih model ringan:** model regresi kecil dilatih di laptop dari data prototype.
3. **Jalankan di ESP32:** model dikonversi ke TensorFlow Lite Micro dan ditanam di firmware.
4. **Atur penyiraman:** prediksi dipakai menentukan kapan dan berapa lama pompa menyala.

Status saat ini: prototype memakai logika aturan (ambang 40%). Data dari prototype menjadi bahan latih model.

## Estimasi Biaya

| Kelompok | Isi | Biaya |
|---|---|---|
| Sensor | sensor tanah, DHT22, float switch | Rp45–80 rb |
| Sistem penyiraman | pompa diafragma, selang, tangki | Rp60–100 rb |
| Elektronik | ESP32, modul relay, adaptor, kabel | Rp90–150 rb |
| Media tanam | pot, media tanam, bibit tanaman | Rp99–122 rb |
| **Total estimasi** | untuk satu prototype AgroSense, bergantung pada toko dan merek komponen | **Rp294–452 rb** |
