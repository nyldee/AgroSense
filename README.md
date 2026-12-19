# AgroSense

**Irigasi Adaptif Berbasis IoT untuk Tanaman**

Pot tanaman yang menyiram sendiri: ESP32 membaca kelembapan tanah, suhu udara dan level air tangki, lalu menyalakan pompa lewat relay hanya saat dibutuhkan.

Produk IoT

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
| `poster/` | `AgroSense-Poster.pdf` (poster A2, isinya sama dengan PPT) |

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
- **Wi-Fi · MQTT:** ESP32 → MQTT broker (Mosquitto) → server (Node.js) → dashboard.

## Estimasi Biaya

| Kelompok | Isi | Biaya |
|---|---|---|
| Sensor | sensor tanah, DHT22, float switch | Rp45–80 rb |
| Sistem penyiraman | pompa diafragma, selang, tangki | Rp60–100 rb |
| Elektronik | ESP32, modul relay, adaptor, kabel | Rp90–150 rb |
| Media tanam | pot, media tanam, bibit tanaman | Rp99–122 rb |
| **Total estimasi** | untuk satu prototype AgroSense, bergantung pada toko dan merek komponen | **Rp294–452 rb** |

Driver pompa memakai modul relay 5V 1 channel, masuk di kelompok Elektronik.
