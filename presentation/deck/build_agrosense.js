// AgroSense deck generator (pptxgenjs). Usage: node build_agrosense.js <assetsDir> <out.pptx> <pptxSkillDir>
const path = require('path');
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const [, , ASSETS, OUT, SKILL] = process.argv;
const { applyTheme } = require(path.join(SKILL, 'scripts/apply_theme.js'));

const THEME = { name: 'AgroSense', headFontFace: 'Arial', bodyFontFace: 'Calibri',
  colors: { dk1: '0B2A33', lt1: 'FFFFFF', dk2: '033C4A', lt2: 'A6CDD3',
    accent1: '5BD6B0', accent2: '93E07C', accent3: '0D5160', accent4: '17697A', accent5: '7A5236', accent6: 'F2B84B',
    hlink: '5BD6B0', folHlink: '93E07C' } };

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = 'AgroSense';
  pres.author = 'Kelompok AgroSense';
  const C = pres.SchemeColor;
  const WHITE = C.background1, MUTED = C.background2, BG = C.text2, CARD = C.accent3, CARD2 = C.accent4,
    MINT = C.accent1, GREEN = C.accent2, BROWN = C.accent5, AMBER = C.accent6;

  // image helpers: keep aspect ratio
  const meta = {};
  const img = async (s, name, x, y, o = {}) => {
    const f = path.join(ASSETS, name + '.png');
    if (!meta[name]) meta[name] = await sharp(f).metadata();
    const r = meta[name].width / meta[name].height;
    let w = o.w, h = o.h;
    if (w && !h) h = w / r; else if (h && !w) w = h * r;
    if (o.center) { x -= w / 2; }
    s.addImage({ path: f, x, y, w, h, altText: o.alt || name, objectName: o.name || name });
    return { w, h };
  };
  const txt = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontSize: 14, color: WHITE, valign: 'top', fontFace: THEME.bodyFontFace }, o));
  const card = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: o.r ?? 0.1,
    fill: { color: o.fill || CARD }, line: o.line ? { color: o.line, width: 1.25 } : { type: 'none' }, objectName: o.name || 'card' });
  const arrow = (s, x1, y1, x2, y2, o = {}) => s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
    flipH: x2 < x1, flipV: y2 < y1, line: { color: o.color || MINT, width: o.width || 1.75, endArrowType: o.noEnd ? undefined : 'triangle', beginArrowType: o.both ? 'triangle' : undefined }, objectName: o.name || 'arrow' });

  // ---------- layouts
  pres.defineSlideMaster({ title: 'JUDUL', background: { color: BG }, objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.7, y: 1.75, w: 8.0, h: 1.4, fontSize: 80, bold: true, color: MINT, fontFace: THEME.headFontFace, valign: 'bottom', align: 'left', margin: 0 }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.7, y: 3.3, w: 8.0, h: 0.6, fontSize: 28, bold: true, color: WHITE, valign: 'top', align: 'left', margin: 0 }, text: '' } },
  ] });
  pres.defineSlideMaster({ title: 'ISI', background: { color: BG }, margin: [0.5, 0.6, 0.7, 0.6], objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 1.6, y: 0.42, w: 11.1, h: 0.66, fontSize: 32, bold: true, color: WHITE, fontFace: THEME.headFontFace, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
    { text: { text: 'AgroSense  ·  Irigasi Adaptif Berbasis IoT untuk Tanaman', options: { x: 0.6, y: 7.0, w: 7, h: 0.3, fontSize: 10, color: MUTED, margin: 0 } } },
  ], slideNumber: { x: 12.2, y: 7.0, w: 0.53, h: 0.3, fontSize: 10, color: MUTED, align: 'right' } });

  // numbered badge motif from the poster
  const content = (num, title, sec) => {
    const s = pres.addSlide({ masterName: 'ISI', sectionTitle: sec });
    card(s, 0.6, 0.42, 0.78, 0.66, { fill: CARD2, r: 0.12, name: 'nomor bagian' });
    txt(s, num, { x: 0.6, y: 0.42, w: 0.78, h: 0.66, fontSize: 24, bold: true, align: 'center', valign: 'middle', fontFace: THEME.headFontFace });
    s.addText(title, { placeholder: 'title' });
    return s;
  };

  // ================= 1. Judul
  pres.addSection({ title: 'Pembuka' });
  let s = pres.addSlide({ masterName: 'JUDUL', sectionTitle: 'Pembuka' });
  s.addText('AgroSense', { placeholder: 'title' });
  s.addText('Irigasi Adaptif Berbasis IoT untuk Tanaman', { placeholder: 'body' });
  txt(s, 'Pot tanaman yang menyiram sendiri: ESP32 membaca kelembapan tanah, suhu udara dan level air tangki, lalu menyalakan pompa lewat relay hanya saat dibutuhkan.',
    { x: 0.7, y: 4.15, w: 7.2, h: 1.0, fontSize: 17, color: MUTED });
  txt(s, 'Muhammad Edlyn Haryandi  ·  Muhammad Ikhsan Nurasid  ·  Brilliant Adam Lucky Ionara Dosi P. D.',
    { x: 0.7, y: 5.75, w: 8.6, h: 0.35, fontSize: 15, bold: true });
  txt(s, 'Pameran Produk IoT  ·  BINUS University  ·  Desember 2026', { x: 0.7, y: 6.2, w: 8, h: 0.3, fontSize: 13, color: MINT });
  await img(s, 'plant_r_t', 10.2, 2.5, { h: 3.9, alt: 'Ilustrasi pot tanaman AgroSense' });
  s.addNotes('Perkenalkan AgroSense: sistem irigasi adaptif berbasis IoT untuk tanaman tanaman, dibuat untuk Pameran Produk IoT.');

  // ================= 2. Anggota tim
  s = content('01', 'Anggota Tim', 'Pembuka');
  const team = [['edlyn', 'Muhammad Edlyn', 'Haryandi'], ['ikhsan', 'Muhammad Ikhsan', 'Nurasid'], ['lucky', 'Brilliant Adam Lucky', 'Ionara Dosi P. D.']];
  for (let i = 0; i < 3; i++) {
    const x = 0.82 + i * 4.05;
    card(s, x, 1.45, 3.6, 5.05, { line: CARD2, name: 'kartu anggota ' + (i + 1) });
    s.addImage({ path: path.join(ASSETS, team[i][0] + '.png'), x: x + 0.22, y: 1.67, w: 3.16, h: 3.3, sizing: { type: 'cover', w: 3.16, h: 3.3 }, altText: 'Foto ' + team[i][1] + ' ' + team[i][2], objectName: 'foto ' + team[i][0] });
    txt(s, [{ text: team[i][1], options: { breakLine: true } }, { text: team[i][2] }], { x: x + 0.15, y: 5.2, w: 3.3, h: 0.8, fontSize: 20, bold: true, align: 'center', valign: 'middle', fontFace: THEME.headFontFace });
  }
  s.addNotes('Anggota kelompok AgroSense: Muhammad Edlyn Haryandi, Muhammad Ikhsan Nurasid, dan Brilliant Adam Lucky Ionara Dosi P. D.');

  // ================= 3. Latar belakang
  pres.addSection({ title: 'Produk' });
  s = content('02', 'Latar Belakang', 'Produk');
  txt(s, 'Mengapa perlu irigasi adaptif', { x: 0.6, y: 1.45, w: 7.6, h: 0.5, fontSize: 24, bold: true, color: MINT, fontFace: THEME.headFontFace });
  txt(s, 'Tanaman butuh air dalam jumlah yang pas. Penyiraman manual sulit menjaga kelembapan tanah tetap stabil, sehingga tanaman mudah kekurangan atau kelebihan air. AgroSense menyiram otomatis berdasarkan data sensor.',
    { x: 0.6, y: 2.05, w: 7.6, h: 1.6, fontSize: 17, color: WHITE, lineSpacingMultiple: 1.1 });
  await img(s, 'plant_r_t', 13.333 - 1.95, 1.35, { h: 2.75, alt: 'Ilustrasi pot tanaman' });
  const why = [['Siram manual', 'Disiram berdasarkan perkiraan, bukan kebutuhan sebenarnya.'],
    ['Air tidak pas', 'Kurang air membuat layu, kelebihan air bisa membusukkan akar.'],
    ['Mudah terlupa', 'Penyiraman gampang terlewat saat sibuk atau bepergian.'],
    ['Solusi AgroSense', 'Sensor mengukur kelembapan, pompa menyiram sesuai kebutuhan.']];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + i * 3.15;
    card(s, x, 4.45, 2.75, 2.0, { fill: i === 3 ? CARD2 : CARD, name: 'latar ' + (i + 1) });
    txt(s, why[i][0], { x: x + 0.2, y: 4.7, w: 2.35, h: 0.4, fontSize: 17, bold: true, align: 'center', color: i === 3 ? MINT : WHITE });
    txt(s, why[i][1], { x: x + 0.2, y: 5.2, w: 2.35, h: 1.1, fontSize: 14, color: MUTED, align: 'center' });
  }
  s.addNotes('Latar belakang: penyiraman manual sering tidak pas dan mudah terlupa, sehingga AgroSense menyiram otomatis berdasarkan sensor.');

  // ================= 4. Fitur utama
  s = content('03', 'Fitur Utama & Fungsional', 'Produk');
  const feats = [['f_monitor_t', 'Monitoring real-time', 'Kelembapan tanah, suhu dan kelembapan udara, serta level air tangki dibaca tiap 5 detik dan dikirim ke dashboard.'],
    ['f_water_t', 'Penyiraman adaptif', 'Pompa menyala 5 detik saat kelembapan di bawah 40% tiga sampel berturut-turut, lalu menunggu air meresap.'],
    ['f_toggle_t', 'Mode Auto & Manual', 'Mode otomatis dijalankan ESP32. Mode manual menyalakan pompa dari dashboard, tetap dengan pengaman tangki.'],
    ['f_tele_t', 'Notifikasi & riwayat Telegram', 'Kabar penyiraman selesai, peringatan tangki rendah, dan riwayat kejadian dikirim ke Telegram.']];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + (i % 2) * 6.2, y = 1.45 + Math.floor(i / 2) * 2.65;
    card(s, x, y, 5.9, 2.4, { name: 'fitur ' + (i + 1) });
    await img(s, feats[i][0], x + 1.15, y + (2.4 - 1.25) / 2, { h: 1.25, center: true, alt: feats[i][1] });
    txt(s, feats[i][1], { x: x + 2.3, y: y + 0.35, w: 3.35, h: 0.4, fontSize: 19, bold: true, color: MINT });
    txt(s, feats[i][2], { x: x + 2.3, y: y + 0.85, w: 3.35, h: 1.35, fontSize: 14, color: WHITE });
  }
  s.addNotes('Empat fitur utama. Pengaman: pompa diblokir kalau tangki rendah atau tanah sudah basah.');

  // ================= 5. Antarmuka pengguna
  s = content('04', 'Antarmuka Pengguna', 'Produk');
  card(s, 0.6, 1.45, 6.0, 5.2, { line: CARD2, name: 'mockup dashboard' });
  txt(s, 'Kebun saya', { x: 0.9, y: 1.65, w: 3, h: 0.45, fontSize: 22, bold: true, fontFace: THEME.headFontFace });
  txt(s, 'CONTOH DATA', { x: 4.3, y: 1.72, w: 2.0, h: 0.3, fontSize: 11, bold: true, color: MINT, align: 'right' });
  card(s, 0.9, 2.25, 5.4, 1.4, { fill: CARD2, name: 'kartu kelembapan' });
  txt(s, 'Kelembapan tanah', { x: 1.15, y: 2.38, w: 3, h: 0.3, fontSize: 14, bold: true });
  txt(s, '48%', { x: 1.15, y: 2.72, w: 1.7, h: 0.8, fontSize: 44, bold: true, color: GREEN, fontFace: THEME.headFontFace, valign: 'middle' });
  txt(s, 'Cukup lembap', { x: 2.95, y: 2.95, w: 2.5, h: 0.4, fontSize: 17, bold: true, valign: 'middle' });
  [['Suhu udara', '27 °C'], ['Air tangki', 'Cukup']].forEach((m, i) => {
    const x = 0.9 + i * 2.75;
    card(s, x, 3.8, 2.65, 1.05, { fill: CARD2, name: 'kartu ' + m[0] });
    txt(s, m[0], { x: x + 0.2, y: 3.9, w: 2.3, h: 0.3, fontSize: 13, color: MUTED });
    txt(s, m[1], { x: x + 0.2, y: 4.2, w: 2.3, h: 0.5, fontSize: 24, bold: true });
  });
  [['Mode otomatis', 'Aktif', GREEN], ['Status pompa', 'Mati', WHITE]].forEach((r, i) => {
    const y = 5.05 + i * 0.5;
    txt(s, r[0], { x: 0.95, y, w: 3, h: 0.4, fontSize: 16, bold: true, valign: 'middle' });
    txt(s, r[1], { x: 4.3, y, w: 2.0, h: 0.4, fontSize: 16, bold: true, color: r[2], align: 'right', valign: 'middle' });
  });
  s.addShape(pres.shapes.LINE, { x: 0.95, y: 5.5, w: 5.3, h: 0, line: { color: CARD2, width: 1 }, objectName: 'pemisah' });
  txt(s, 'Saklar mode dan tombol pompa manual ada di halaman yang sama.', { x: 0.95, y: 6.1, w: 5.3, h: 0.35, fontSize: 12, color: MUTED });

  txt(s, 'Dashboard web', { x: 7.1, y: 1.45, w: 5.6, h: 0.45, fontSize: 22, bold: true, color: MINT, fontFace: THEME.headFontFace });
  txt(s, [
    { text: 'Data sensor tampil langsung lewat MQTT', options: { bullet: true, breakLine: true } },
    { text: 'Saklar mode otomatis / manual', options: { bullet: true, breakLine: true } },
    { text: 'Status pompa dan level air tangki', options: { bullet: true } }],
    { x: 7.1, y: 2.0, w: 5.6, h: 1.25, fontSize: 16, paraSpaceAfter: 5 });
  txt(s, 'Bot Telegram', { x: 7.1, y: 3.55, w: 4, h: 0.45, fontSize: 22, bold: true, color: MINT, fontFace: THEME.headFontFace });
  await img(s, 'f_tele_t', 11.75, 3.45, { h: 0.6, alt: 'Ikon Telegram', name: 'ikon telegram' });
  const bubbles = [['Penyiraman selesai. Tanah cukup lembap.', CARD2], ['Tangki rendah, pompa diblokir. Isi ulang tangki.', BROWN], ['Riwayat: 3 kali siram hari ini.', CARD2]];
  bubbles.forEach((b, i) => {
    const y = 4.15 + i * 0.83;
    card(s, 7.1, y, 5.6, 0.68, { fill: b[1], r: 0.15, name: 'pesan telegram ' + (i + 1) });
    txt(s, b[0], { x: 7.35, y, w: 5.2, h: 0.68, fontSize: 15, valign: 'middle' });
  });
  s.addNotes('Antarmuka: dashboard web untuk memantau dan mengendalikan, bot Telegram untuk notifikasi. Angka di layar adalah contoh data.');

  // ================= 5b. Tampilan dashboard (screenshot)
  s = content('05', 'Tampilan Dashboard', 'Produk');
  await img(s, 'dashboard', 0.6, 1.45, { h: 5.3, alt: 'Screenshot dashboard monitoring Kebun saya', name: 'screenshot dashboard' });
  txt(s, 'Dashboard monitoring', { x: 7.4, y: 1.5, w: 5.3, h: 0.5, fontSize: 24, bold: true, color: MINT, fontFace: THEME.headFontFace });
  txt(s, [
    { text: 'Status otomatisasi dan pompa air', options: { bullet: true, breakLine: true } },
    { text: 'Kelembapan tanah, suhu dan kelembapan udara, serta level tangki air', options: { bullet: true, breakLine: true } },
    { text: 'Grafik riwayat kelembapan tanah, 120 rekaman terbaru', options: { bullet: true, breakLine: true } },
    { text: 'Tabel data sensor terakhir, bisa diunduh sebagai CSV', options: { bullet: true } }],
    { x: 7.4, y: 2.15, w: 5.3, h: 2.8, fontSize: 16, paraSpaceAfter: 8 });
  txt(s, 'Penyiraman dikendalikan oleh ESP32. Dashboard ini hanya untuk monitoring. Angka di layar adalah data simulasi.', { x: 7.4, y: 5.5, w: 5.3, h: 0.9, fontSize: 14, color: MUTED });
  s.addNotes('Tampilan dashboard monitoring. Angka di layar adalah data simulasi; penyiraman dikendalikan oleh ESP32.');

  // ================= 6. Arsitektur sistem
  pres.addSection({ title: 'Arsitektur' });
  s = content('06', 'Arsitektur Keterhubungan Komponen', 'Arsitektur');
  const ins = [['a_soil_t', 'Sensor tanah kapasitif', 'GPIO34 (ADC1)'], ['a_dht_t', 'DHT22', 'GPIO27, suhu & RH'], ['a_float_t', 'Float switch', 'GPIO32, level tangki']];
  for (let i = 0; i < 3; i++) {
    const y = 1.45 + i * 1.75;
    card(s, 0.6, y, 3.0, 1.5, { name: 'masukan ' + (i + 1) });
    await img(s, ins[i][0], 1.15, y + 0.25, { h: 1.0, center: true, alt: ins[i][1] });
    txt(s, ins[i][1], { x: 1.75, y: y + 0.38, w: 1.75, h: 0.5, fontSize: 14, bold: true, valign: 'middle' });
    txt(s, ins[i][2], { x: 1.75, y: y + 0.88, w: 1.75, h: 0.35, fontSize: 12, color: MUTED });
    arrow(s, 3.62, y + 0.75, 4.08, y + 0.75);
  }
  card(s, 4.1, 1.45, 2.1, 5.0, { fill: CARD2, name: 'ESP32' });
  await img(s, 'a_esp_t', 5.15, 2.75, { h: 1.9, center: true, alt: 'ESP32' });
  txt(s, 'ESP32 DevKit V1', { x: 4.2, y: 4.8, w: 1.9, h: 0.35, fontSize: 14, bold: true, align: 'center' });
  txt(s, 'logika siram lokal + Wi-Fi', { x: 4.2, y: 5.15, w: 1.9, h: 0.5, fontSize: 12, color: MUTED, align: 'center' });
  const node = async (x, y, icon, t1, t2, nm) => {
    card(s, x, y, 1.8, 1.9, { name: nm });
    await img(s, icon, x + 0.9, y + 0.15, { h: 0.85, center: true, alt: t1 });
    txt(s, t1, { x: x + 0.05, y: y + 1.08, w: 1.7, h: 0.35, fontSize: 14, bold: true, align: 'center' });
    txt(s, t2, { x: x + 0.05, y: y + 1.43, w: 1.7, h: 0.35, fontSize: 12, color: MUTED, align: 'center' });
  };
  // top lane: network
  await node(6.6, 1.45, 'a_mqtt_t', 'MQTT broker', 'Mosquitto', 'broker');
  await node(8.76, 1.45, 'a_server_t', 'Server', 'Node.js', 'server');
  await node(10.92, 1.45, 'f_monitor_t', 'Dashboard', '+ bot Telegram', 'dashboard');
  arrow(s, 6.22, 2.4, 6.58, 2.4, { both: true });
  arrow(s, 8.42, 2.4, 8.74, 2.4, { both: true });
  arrow(s, 10.58, 2.4, 10.9, 2.4);
  // bottom lane: actuator
  await node(6.6, 4.55, 'a_relay_t', 'Modul relay 5V', 'IN ← GPIO25', 'relay');
  await node(8.76, 4.55, 'a_pump_t', 'Pompa 5V', 'via kontak COM–NO', 'pompa');
  await node(10.92, 4.55, 'f_water_t', 'Pot tanaman', 'tanah tersiram', 'pot');
  arrow(s, 6.22, 5.5, 6.58, 5.5);
  arrow(s, 8.42, 5.5, 8.74, 5.5);
  arrow(s, 10.58, 5.5, 10.9, 5.5);
  txt(s, 'Wi-Fi · MQTT', { x: 6.6, y: 3.55, w: 4.0, h: 0.3, fontSize: 12, color: MINT, bold: true });
  txt(s, 'Kendali lokal', { x: 6.6, y: 4.17, w: 4.0, h: 0.3, fontSize: 12, color: MINT, bold: true });
  s.addNotes('Sensor masuk ke ESP32. Ke atas: ESP32 mengirim data lewat Wi-Fi ke broker MQTT Mosquitto, diteruskan ke server Node.js untuk dashboard dan bot Telegram. Ke bawah: ESP32 memicu relay, relay menyambung adaptor ke pompa.');

  // ================= 7. Peta pin & wiring (dari panduan perakitan)
  s = content('07', 'Peta Pin & Wiring', 'Arsitektur');
  const box = (x, y, w, h, title, lines, nm, o = {}) => {
    card(s, x, y, w, h, { fill: o.fill || CARD, line: o.line, name: nm });
    txt(s, title, { x: x + 0.18, y: y + 0.12, w: w - 0.3, h: 0.32, fontSize: 14, bold: true, color: o.tc || WHITE });
    if (lines) txt(s, lines.map((l, i) => ({ text: l, options: { breakLine: i < lines.length - 1 } })), { x: x + 0.18, y: y + 0.48, w: w - 0.3, h: h - 0.55, fontSize: 13, color: MUTED, paraSpaceAfter: 2 });
  };
  box(0.6, 1.4, 3.3, 1.35, 'Sensor tanah kapasitif v2.0', ['VCC → 3V3', 'AOUT → GPIO34 (ADC1)', 'GND → GND'], 'sensor tanah');
  box(0.6, 2.9, 3.3, 1.35, 'DHT22 (modul 3 pin)', ['+ → 3V3', 'OUT → GPIO27', '− → GND'], 'dht22');
  box(0.6, 4.4, 3.3, 1.05, 'Float switch (tangki)', ['kabel 1 → GPIO32 · kabel 2 → GND'], 'float switch');
  // ESP32
  card(s, 4.45, 1.4, 2.3, 4.05, { fill: CARD2, line: MINT, name: 'ESP32 DevKit' });
  txt(s, 'ESP32 DevKit V1', { x: 4.45, y: 1.48, w: 2.3, h: 0.3, fontSize: 14, bold: true, align: 'center' });
  const pinL = [['GPIO34', 2.075], ['GPIO27', 3.575], ['GPIO32', 4.925]];
  pinL.forEach(p => { txt(s, p[0], { x: 4.58, y: p[1] - 0.15, w: 1, h: 0.3, fontSize: 13, bold: true, color: MINT, valign: 'middle' }); arrow(s, 3.92, p[1], 4.43, p[1]); });
  txt(s, '3V3 → rel + breadboard', { x: 4.5, y: 4.55, w: 2.2, h: 0.28, fontSize: 11, color: MUTED, align: 'center' });
  txt(s, 'port USB', { x: 4.5, y: 5.05, w: 2.2, h: 0.3, fontSize: 13, bold: true, align: 'center' });
  // right side
  box(7.3, 1.4, 5.43, 0.85, 'LED bawaan board (GPIO2)', null, 'LED', {});
  txt(s, 'nanti LED luar GPIO26, buzzer GPIO33', { x: 9.9, y: 1.52, w: 2.7, h: 0.32, fontSize: 12, color: MUTED, align: 'right' });
  txt(s, 'GPIO2', { x: 5.55, y: 1.68, w: 1.05, h: 0.3, fontSize: 13, bold: true, color: MINT, align: 'right', valign: 'middle' });
  arrow(s, 6.77, 1.83, 7.28, 1.83);
  // relay box with aligned rows
  card(s, 7.3, 2.45, 3.0, 3.0, { fill: CARD, line: MINT, name: 'modul relay' });
  txt(s, 'Modul relay 5V 1 channel', { x: 7.45, y: 2.55, w: 2.8, h: 0.3, fontSize: 14, bold: true });
  const rl = [['IN → GPIO25', 3.1], ['VCC → VIN ESP32 (5V)', 3.45], ['GND → GND ESP32', 3.8], ['COM ← DC jack +', 4.3], ['NO → pompa +', 4.65], ['NC tidak dipakai', 5.0]];
  rl.forEach(r => txt(s, r[0], { x: 7.45, y: r[1] - 0.15, w: 2.8, h: 0.3, fontSize: 13, color: r[0].startsWith('NC') ? MUTED : WHITE, valign: 'middle' }));
  [['GPIO25', 3.1], ['VIN (5V)', 3.45], ['GND', 3.8]].forEach(p => { txt(s, p[0], { x: 5.55, y: p[1] - 0.15, w: 1.05, h: 0.3, fontSize: 13, bold: true, color: MINT, align: 'right', valign: 'middle' }); arrow(s, 6.77, p[1], 7.28, p[1]); });
  box(10.6, 2.45, 2.13, 3.0, 'Pompa diafragma 5V', ['+ (merah) → NO relay', '− (hitam) → DC jack −', 'D1 1N4007 melintang, garis ke +'], 'pompa');
  arrow(s, 10.32, 4.65, 10.58, 4.65, { color: AMBER });
  // power row
  box(4.45, 5.75, 2.3, 0.95, 'Daya ESP32: USB', ['laptop / charger HP 5V'], 'daya usb', { fill: CARD2 });
  arrow(s, 5.6, 5.73, 5.6, 5.47);
  box(7.3, 5.75, 2.2, 0.95, 'Adaptor 5V', ['khusus pompa'], 'adaptor', { fill: BROWN });
  arrow(s, 9.52, 6.22, 9.83, 6.22, { color: AMBER });
  box(9.85, 5.75, 2.88, 0.95, 'DC jack female', ['+ ke COM relay · − ke pompa −'], 'dc jack', { fill: BROWN });
  arrow(s, 10.1, 5.73, 10.1, 5.47, { color: AMBER });
  arrow(s, 11.9, 5.73, 11.9, 5.47, { color: AMBER });
  txt(s, 'Sisi pompa (oranye) terpisah dari ESP32, tanpa GND bersama. Arus pompa lewat terminal relay dan kabel silikon, bukan breadboard.',
    { x: 0.6, y: 5.75, w: 3.5, h: 0.95, fontSize: 12, color: MUTED, valign: 'middle' });
  s.addNotes('Diagram ini sama dengan diagram wiring di Panduan Merakit AgroSense. Sensor ke 3V3, relay dipicu GPIO25 dengan koil 5V dari VIN, pompa mendapat daya dari adaptor lewat COM dan NO.');

  // ================= 8. Relay sebagai saklar pompa
  s = content('08', 'Relay sebagai Saklar Pompa', 'Arsitektur');
  card(s, 0.6, 1.45, 4.3, 3.55, { name: 'sisi kendali' });
  txt(s, 'Sisi kendali', { x: 0.85, y: 1.6, w: 3.9, h: 0.4, fontSize: 19, bold: true, color: MINT });
  txt(s, 'Daya 5V dari USB ESP32', { x: 0.85, y: 2.0, w: 3.9, h: 0.3, fontSize: 13, color: MUTED });
  txt(s, [
    { text: 'VCC → VIN ESP32 (5V)', options: { bullet: true, breakLine: true } },
    { text: 'GND → GND ESP32', options: { bullet: true, breakLine: true } },
    { text: 'IN → GPIO25 (aktif HIGH)', options: { bullet: true, breakLine: true } },
    { text: 'Relay tetap OFF saat ESP32 reset', options: { bullet: true } }], { x: 0.85, y: 2.45, w: 3.9, h: 2.4, fontSize: 15, paraSpaceAfter: 6 });
  card(s, 8.43, 1.45, 4.3, 3.55, { fill: CARD, name: 'sisi pompa' });
  txt(s, 'Sisi pompa', { x: 8.68, y: 1.6, w: 3.9, h: 0.4, fontSize: 19, bold: true, color: AMBER });
  txt(s, 'Daya dari adaptor 5V lewat DC jack', { x: 8.68, y: 2.0, w: 3.9, h: 0.3, fontSize: 13, color: MUTED });
  txt(s, [
    { text: 'DC jack + → COM', options: { bullet: true, breakLine: true } },
    { text: 'NO → kaki + pompa', options: { bullet: true, breakLine: true } },
    { text: 'Kaki − pompa → DC jack −', options: { bullet: true, breakLine: true } },
    { text: 'D1 1N4007 melintang di kaki pompa', options: { bullet: true } }], { x: 8.68, y: 2.45, w: 3.9, h: 2.4, fontSize: 15, paraSpaceAfter: 6 });
  await img(s, 'a_relay_t', 6.665, 2.2, { w: 2.9, center: true, alt: 'Modul relay 5V 1 channel' });
  txt(s, 'Modul relay 5V 1 channel', { x: 5.15, y: 3.95, w: 3.03, h: 0.35, fontSize: 15, bold: true, align: 'center' });
  txt(s, 'SRD-05VDC-SL-C', { x: 5.15, y: 4.3, w: 3.03, h: 0.3, fontSize: 12, color: MUTED, align: 'center' });
  arrow(s, 4.95, 2.95, 5.2, 2.95);
  arrow(s, 8.4, 2.95, 8.13, 2.95, { color: AMBER });
  const stats = [['10 A', 'kapasitas kontak relay (30 VDC), jauh di atas arus pompa mini'], ['3,3 V', 'sinyal GPIO25 sudah cukup memicu pin IN'], ['0', 'GND bersama antara sisi ESP32 dan sisi pompa']];
  stats.forEach((st, i) => {
    const x = 0.6 + i * 4.11;
    card(s, x, 5.25, 3.85, 1.4, { fill: CARD2, name: 'angka ' + (i + 1) });
    txt(s, st[0], { x: x + 0.2, y: 5.35, w: 1.45, h: 1.2, fontSize: 36, bold: true, color: GREEN, valign: 'middle', fontFace: THEME.headFontFace });
    txt(s, st[1], { x: x + 1.7, y: 5.35, w: 2.0, h: 1.2, fontSize: 13, valign: 'middle' });
  });
  s.addNotes('Pompa dinyalakan lewat modul relay 5V 1 channel. Sisi kendali dan sisi pompa hanya bertemu di relay, jadi adaptor tidak pernah tersambung ke ESP32. Dioda D1 menyerap lonjakan tegangan saat pompa dimatikan.');

  // ================= 9. Logika irigasi
  pres.addSection({ title: 'Logika & AI' });
  s = content('09', 'Logika Irigasi', 'Logika & AI');
  txt(s, 'MODE OTOMATIS', { x: 0.6, y: 1.45, w: 4, h: 0.3, fontSize: 13, bold: true, color: MINT, charSpacing: 1 });
  const fq = [['Tangki rendah?', 'Matikan pompa, kirim peringatan', BROWN, 1.95], ['Tanah kering? (< 40%, 3 sampel)', 'Hitung mundur 3 detik, siram 5 detik', CARD2, 3.25]];
  fq.forEach((q, i) => {
    card(s, 0.6, q[3], 3.0, 0.8, { name: 'pertanyaan ' + (i + 1) });
    txt(s, q[0], { x: 0.8, y: q[3], w: 2.7, h: 0.8, fontSize: 15, bold: true, valign: 'middle' });
    card(s, 4.3, q[3], 2.9, 0.8, { fill: q[2], name: 'aksi ' + (i + 1) });
    txt(s, q[1], { x: 4.45, y: q[3], w: 2.65, h: 0.8, fontSize: 15, bold: true, valign: 'middle' });
    arrow(s, 3.62, q[3] + 0.4, 4.28, q[3] + 0.4);
    txt(s, 'Ya', { x: 3.7, y: q[3] + 0.06, w: 0.5, h: 0.28, fontSize: 12, bold: true, color: MINT, align: 'center' });
    arrow(s, 1.2, q[3] + 0.82, 1.2, q[3] + 1.28);
    txt(s, 'Tidak', { x: 1.32, y: q[3] + 0.9, w: 0.8, h: 0.28, fontSize: 12, bold: true, color: MINT });
  });
  card(s, 0.6, 4.55, 3.0, 0.8, { name: 'pompa mati' });
  txt(s, 'Pompa tetap mati', { x: 0.8, y: 4.55, w: 2.7, h: 0.8, fontSize: 15, bold: true, valign: 'middle' });
  txt(s, 'Usai menyiram, tunggu air meresap.', { x: 4.3, y: 4.6, w: 2.9, h: 0.7, fontSize: 14, color: MUTED, valign: 'middle' });
  txt(s, 'Ukur ulang sebelum siklus berikutnya.', { x: 0.6, y: 5.7, w: 6.6, h: 0.4, fontSize: 17, bold: true, color: MINT });
  card(s, 7.7, 1.45, 5.03, 5.2, { line: CARD2, name: 'parameter firmware' });
  txt(s, 'Parameter di firmware', { x: 7.95, y: 1.62, w: 4.6, h: 0.4, fontSize: 19, bold: true, color: MINT });
  txt(s, [
    { text: 'Sensor dibaca tiap 5 detik', options: { bullet: true, breakLine: true } },
    { text: 'Ambang kering 40%, harus kering 3 sampel berturut-turut', options: { bullet: true, breakLine: true } },
    { text: 'Hitung mundur 3 detik, pompa menyala 5 detik', options: { bullet: true, breakLine: true } },
    { text: 'Diblokir saat tanah basah (≥ 80%), lepas di bawah 75%', options: { bullet: true, breakLine: true } },
    { text: 'Cek tangki terus berjalan, juga saat pompa menyala', options: { bullet: true, breakLine: true } },
    { text: 'Sensor error (nilai 0 / 4095) memblokir pompa', options: { bullet: true } }],
    { x: 7.95, y: 2.15, w: 4.6, h: 4.3, fontSize: 15, paraSpaceAfter: 8 });
  s.addNotes('Logika lokal di ESP32 (agrosense.ino). Pengaman tangki dan tanah basah selalu dicek lebih dulu sebelum pompa boleh menyala.');

  // ================= 10. AI/ML
  s = content('10', 'Integrasi AI/ML: Rencana TinyML', 'Logika & AI');
  card(s, 0.6, 1.45, 12.13, 1.05, { fill: CARD2, name: 'tujuan tinyml' });
  txt(s, [{ text: 'Tujuan: ', options: { bold: true, color: MINT } }, { text: 'memprediksi kebutuhan air tanaman dari riwayat sensor, supaya penyiraman tidak hanya bergantung pada satu ambang tetap.' }],
    { x: 0.85, y: 1.45, w: 11.7, h: 1.05, fontSize: 17, valign: 'middle' });
  const ml = [['Kumpulkan data', 'Riwayat kelembapan tanah, suhu, RH dan waktu siram dari server MQTT'],
    ['Latih model ringan', 'Model regresi kecil dilatih di laptop dari data prototype'],
    ['Jalankan di ESP32', 'Model dikonversi ke TensorFlow Lite Micro dan ditanam di firmware'],
    ['Atur penyiraman', 'Prediksi dipakai menentukan kapan dan berapa lama pompa menyala']];
  s.addShape(pres.shapes.LINE, { x: 2.1, y: 3.35, w: 9.13, h: 0, line: { color: CARD2, width: 3 }, objectName: 'garis alur' });
  ml.forEach((m, i) => {
    const cx = 2.1 + i * 3.043;
    s.addShape(pres.shapes.OVAL, { x: cx - 0.42, y: 2.93, w: 0.84, h: 0.84, fill: { color: i === 3 ? GREEN : MINT }, line: { type: 'none' }, objectName: 'nomor ' + (i + 1) });
    txt(s, String(i + 1), { x: cx - 0.42, y: 2.93, w: 0.84, h: 0.84, fontSize: 22, bold: true, color: BG, align: 'center', valign: 'middle', fontFace: THEME.headFontFace });
    txt(s, m[0], { x: cx - 1.4, y: 3.95, w: 2.8, h: 0.4, fontSize: 18, bold: true, align: 'center' });
    txt(s, m[1], { x: cx - 1.4, y: 4.4, w: 2.8, h: 1.1, fontSize: 14, color: MUTED, align: 'center' });
  });
  card(s, 0.6, 5.75, 12.13, 0.9, { name: 'status saat ini' });
  txt(s, [{ text: 'Status saat ini: ', options: { bold: true, color: AMBER } }, { text: 'prototype memakai logika aturan (ambang 40%). Data dari prototype menjadi bahan latih model.' }],
    { x: 0.85, y: 5.75, w: 11.7, h: 0.9, fontSize: 15, valign: 'middle' });
  s.addNotes('AI/ML masih tahap rencana: TinyML untuk prediksi kebutuhan air dari riwayat sensor.');

  // ================= 11. Estimasi biaya
  pres.addSection({ title: 'Biaya & Penutup' });
  s = content('11', 'Estimasi Biaya', 'Biaya & Penutup');
  card(s, 0.6, 1.45, 4.2, 5.2, { fill: CARD2, name: 'total biaya' });
  txt(s, 'Total estimasi', { x: 0.85, y: 1.7, w: 3.7, h: 0.35, fontSize: 16, color: MUTED });
  txt(s, 'Rp294–452 rb', { x: 0.85, y: 2.1, w: 3.8, h: 0.9, fontSize: 40, bold: true, color: GREEN, fontFace: THEME.headFontFace, valign: 'middle' });
  txt(s, 'untuk satu prototype AgroSense, bergantung pada toko dan merek komponen.', { x: 0.85, y: 3.15, w: 3.7, h: 0.9, fontSize: 14 });
  txt(s, 'Driver pompa memakai modul relay 5V 1 channel, masuk di kelompok Elektronik.', { x: 0.85, y: 4.6, w: 3.7, h: 1.0, fontSize: 14, color: MUTED });
  const cost = [['Sensor', 'sensor tanah, DHT22, float switch', 45, 80], ['Sistem penyiraman', 'pompa diafragma, selang, tangki', 60, 100],
    ['Elektronik', 'ESP32, modul relay, adaptor, kabel', 90, 150], ['Media tanam', 'pot, media tanam, bibit tanaman', 99, 122]];
  const bx = 8.3, bw = 4.43, max = 160;
  cost.forEach((c, i) => {
    const y = 1.5 + i * 1.18;
    txt(s, c[0], { x: 5.2, y: y + 0.1, w: 3.0, h: 0.38, fontSize: 17, bold: true });
    txt(s, c[1], { x: 5.2, y: y + 0.5, w: 3.0, h: 0.5, fontSize: 12, color: MUTED });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y: y + 0.55, w: bw, h: 0.34, rectRadius: 0.17, fill: { color: CARD }, line: { type: 'none' }, objectName: 'jalur ' + c[0] });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx + bw * c[2] / max, y: y + 0.55, w: bw * (c[3] - c[2]) / max, h: 0.34, rectRadius: 0.17, fill: { color: i === 2 ? GREEN : MINT }, line: { type: 'none' }, objectName: 'rentang ' + c[0] });
    txt(s, `Rp${c[2]}–${c[3]} rb`, { x: bx, y: y + 0.1, w: bw, h: 0.35, fontSize: 15, bold: true, align: 'right', color: i === 2 ? GREEN : WHITE });
  });
  [0, 40, 80, 120, 160].forEach(v => txt(s, v === 0 ? '0' : v + ' rb', { x: bx + bw * v / max - 0.4, y: 6.3, w: 0.8, h: 0.28, fontSize: 11, color: MUTED, align: 'center' }));
  s.addNotes('Total Rp294–452 ribu. Kelompok Elektronik sudah memakai modul relay 5V 1 channel sebagai driver pompa.');

  // ================= 12. Penutup
  s = pres.addSlide({ masterName: 'JUDUL', sectionTitle: 'Biaya & Penutup' });
  s.addText('Terima kasih', { placeholder: 'title' });
  s.addText('AgroSense · Irigasi Adaptif untuk Tanaman', { placeholder: 'body' });
  txt(s, 'Silakan coba demo alat dan dashboard di stan kami.', { x: 0.7, y: 4.15, w: 7.5, h: 0.5, fontSize: 18, color: MUTED });
  await img(s, 'plant_r_t', 13.333 - 2.7, 2.6, { h: 4.1, alt: 'Ilustrasi tanaman' });

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('wrote', OUT);
})().catch(e => { console.error(e); process.exit(1); });
