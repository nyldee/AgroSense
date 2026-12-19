// agrosense.ino - AgroSense, logika penyiraman lokal (tanpa MQTT)
#include <DHT.h>

// ---- Pin, sesuai System Design v1.1 ----
const int PIN_SOIL = 34, PIN_DHT = 27, PIN_FLOAT = 32;
const int PIN_PUMP = 25;
const int PIN_LED = 2;     // LED bawaan board. Ganti 26 kalau LED luar sudah dipasang
const int PIN_BUZZ = 33;   // buzzer opsional, aman walau belum dipasang

// Float switch: pelampung di ATAS = tangki penuh, di BAWAH = tangki rendah.
// true  = kontak TERBUKA (pin HIGH) berarti penuh, tertutup (pin LOW) berarti rendah.
// false = kebalikannya (tertutup = penuh). Kalau true, kabel float lepas terbaca "penuh".
const bool FLOAT_PENUH_SAAT_TERBUKA = true;

// Relay tipe ini biasanya aktif HIGH. Samakan dengan hasil uji Langkah 14 (false kalau aktif LOW).
const bool RELAY_AKTIF_HIGH = true;
const int RELAY_ON  = RELAY_AKTIF_HIGH ? HIGH : LOW;
const int RELAY_OFF = RELAY_AKTIF_HIGH ? LOW : HIGH;

// ---- Isi dari hasil kalibrasi (Langkah 9) ----
const int SOIL_D = 3000;   // median kering (udara)
const int SOIL_W = 1400;   // median basah (air)

// ---- Aturan penyiraman, sesuaikan setelah uji debit ----
const float AMBANG_KERING = 40.0;                    // siram kalau indeks di bawah ini (%)
const int   SAMPEL_KERING_BERTURUT = 3;              // harus kering 3 sampel berturut-turut
const float AMBANG_BASAH = 80.0;                     // tanah dianggap basah (BLOKIR wet) kalau indeks mencapai ini (%)
const float HISTERESIS_BASAH = 5.0;                  // baru lepas dari wet kalau indeks turun di bawah 75%
const int   HITUNG_MUNDUR_DETIK = 3;                 // hitung mundur "Watering in 3, 2, 1" sebelum pompa menyala
const unsigned long DURASI_SIRAM_MS = 5000;          // lama pompa menyala sekali siram (5 detik)
const unsigned long INTERVAL_SAMPEL_MS = 5000;

DHT dht(PIN_DHT, DHT22);
enum State { BOOT, PANTAU, HITUNG, SIRAM, BLOKIR };
// Nama state yang dicetak di Serial Monitor (bahasa Inggris)
const char* NAMA[] = { "BOOT", "MONITOR", "COUNTDOWN", "WATERING", "BLOCKED" };
State state = BOOT;
unsigned long tState = 0, tSampel = 0, tFloatPenuh = 0;
bool floatPenuh = false;
int keringBerturut = 0, sisaTerakhir = 0;
bool tanahBasah = false;                           // hasil sampel terakhir (dengan histeresis)
char alasanBlokir[40] = "";                        // alasan BLOKIR yang sedang aktif

void pompa(bool on) { digitalWrite(PIN_PUMP, on ? RELAY_ON : RELAY_OFF); }   // pompa lewat relay

void pindah(State s, const char* alasan) {
  if (s != SIRAM) pompa(false);
  Serial.printf("[%lu s] %s -> %s : %s\n", millis() / 1000, NAMA[state], NAMA[s], alasan);
  if (s == BLOKIR) {
    snprintf(alasanBlokir, sizeof(alasanBlokir), "%s", alasan);
    Serial.printf("state = BLOCKED (%s)\n", alasanBlokir);
  }
  state = s;
  tState = millis();
}

// Level tangki penuh harus stabil 2 detik baru dianggap aman. Level rendah langsung memblokir.
bool tangkiOk() {
  int v = digitalRead(PIN_FLOAT);
  bool penuh = FLOAT_PENUH_SAAT_TERBUKA ? (v == HIGH) : (v == LOW);
  if (!penuh) { floatPenuh = false; return false; }
  if (!floatPenuh) { floatPenuh = true; tFloatPenuh = millis(); }
  return millis() - tFloatPenuh >= 2000;
}

// Alasan BLOKIR: low tank, wet, atau keduanya
const char* alasanTangkiTanah(bool tangki, bool basah) {
  if (!tangki && basah) return "low tank & wet";
  if (!tangki) return "low tank";
  return "wet";
}

bool tanahValid(int raw) { return raw > 100 && raw < 4000; }  // 0 / 4095 = kabel lepas atau saturasi

float indeksTanah(int raw) {
  if (SOIL_D == SOIL_W) return -1;                 // kalibrasi tidak valid
  float p = 100.0 * (SOIL_D - raw) / (SOIL_D - SOIL_W);
  return constrain(p, 0, 100);
}

void setup() {
  pinMode(PIN_PUMP, OUTPUT);
  pompa(false);                                    // pompa OFF sebelum apa pun
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BUZZ, OUTPUT);
  pinMode(PIN_FLOAT, INPUT_PULLUP);
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_SOIL, ADC_11db);
  Serial.begin(115200);
  dht.begin();
  pindah(BOOT, "device powered on");
}

void loop() {
  unsigned long now = millis();
  bool tangki = tangkiOk();

  // Interlock dicek setiap putaran loop, termasuk saat pompa menyala
  if ((state == HITUNG || state == SIRAM) && !tangki) pindah(BLOKIR, alasanTangkiTanah(false, tanahBasah));

  // Hitung mundur sebelum menyiram: Watering in 3, 2, 1, lalu pompa menyala
  if (state == HITUNG) {
    int sisa = HITUNG_MUNDUR_DETIK - (int)((now - tState) / 1000);
    if (sisa > 0 && sisa != sisaTerakhir) {
      sisaTerakhir = sisa;
      Serial.printf("Watering in %d\n", sisa);
    }
    if (now - tState >= HITUNG_MUNDUR_DETIK * 1000UL) {
      pindah(SIRAM, "start watering");
      pompa(true);
      Serial.printf("Watering now (%lu s)\n", DURASI_SIRAM_MS / 1000);
    }
  }
  if (state == SIRAM && now - tState >= DURASI_SIRAM_MS) pindah(PANTAU, "watering time finished");

  // Indikator lokal: LED berkedip saat BLOKIR, buzzer berbunyi 5 detik tiap 30 detik
  bool kedip = (now / 500) % 2;
  digitalWrite(PIN_LED, (state == BLOKIR && kedip) ? HIGH : LOW);
  digitalWrite(PIN_BUZZ, (state == BLOKIR && kedip && (now / 5000) % 6 == 0) ? HIGH : LOW);

  if (now - tSampel < INTERVAL_SAMPEL_MS) return;
  tSampel = now;

  int raw = analogRead(PIN_SOIL);
  bool valid = tanahValid(raw);
  float pct = valid ? indeksTanah(raw) : -1;
  float suhu = dht.readTemperature(), rh = dht.readHumidity();

  // Tanah basah, dengan histeresis supaya tidak bolak-balik di sekitar batas
  if (valid && pct >= 0) {
    float batas = tanahBasah ? AMBANG_BASAH - HISTERESIS_BASAH : AMBANG_BASAH;
    tanahBasah = pct >= batas;
  }
  bool aman = valid && pct >= 0 && tangki && !tanahBasah;
  const char* alasan = !valid ? "sensor error"
                     : pct < 0 ? "calibration invalid"
                     : alasanTangkiTanah(tangki, tanahBasah);

  if (state == BLOKIR) Serial.printf("raw=%d moisture=%.0f%% temp=%.1fC RH=%.0f%% tank=%s state=BLOCKED (%s)\n",
                                     raw, pct, suhu, rh, tangki ? "OK" : "LOW", alasanBlokir);
  else Serial.printf("raw=%d moisture=%.0f%% temp=%.1fC RH=%.0f%% tank=%s state=%s\n",
                     raw, pct, suhu, rh, tangki ? "OK" : "LOW", NAMA[state]);

  switch (state) {
    case BOOT:
      if (aman) pindah(PANTAU, "all conditions OK");
      else pindah(BLOKIR, alasan);
      break;
    case PANTAU:
      if (!aman) { pindah(BLOKIR, alasan); break; }
      keringBerturut = (pct < AMBANG_KERING) ? keringBerturut + 1 : 0;
      if (keringBerturut >= SAMPEL_KERING_BERTURUT) {
        keringBerturut = 0;
        sisaTerakhir = 0;
        pindah(HITUNG, "soil persistently dry");
      }
      break;
    case BLOKIR:
      if (aman) pindah(PANTAU, "all conditions OK again");
      else if (strcmp(alasan, alasanBlokir) != 0) {      // alasan berubah, misalnya tangki sudah terisi tapi tanah masih basah
        snprintf(alasanBlokir, sizeof(alasanBlokir), "%s", alasan);
        Serial.printf("state = BLOCKED (%s)\n", alasanBlokir);
      }
      break;
    case HITUNG:
    case SIRAM:
      // Tanah sudah basah di tengah proses: batalkan
      if (tanahBasah) pindah(BLOKIR, alasanTangkiTanah(true, true));
      break;
  }
}