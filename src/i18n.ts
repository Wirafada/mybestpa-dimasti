import { extra, japanese } from "./locale-extra";
export type Lang = "id" | "en" | "ja";
const pairs = {
  edition: ["EDISI EKSPLORASI", "EXPLORATION EDITION"],
  explore: ["EKSPLORASI", "EXPLORE"],
  home: ["Beranda", "Home"],
  play: ["Playground", "Playground"],
  library: ["Perpustakaan", "Library"],
  tag: [
    "Bestie Belajar MIPA dan Humaniora",
    "Your science & humanities study buddy",
  ],
  demo: ["Mode Demo", "Demo Mode"],
  hero: ["Rasa ingin tahu,", "Curiosity,"],
  hero2: ["tanpa batas.", "without limits."],
  intro: [
    "Temukan ide baru di setiap halaman. Ubah rumus menjadi sesuatu yang bisa kamu lihat, gerakkan, dan pahami.",
    "Find new ideas on every page. Turn formulas into something you can see, move, and understand.",
  ],
  start: ["Mulai Eksplorasi", "Start exploring"],
  read: ["Jelajahi Bacaan", "Explore reading"],
  eyebrow: ["RUANG UNTUK PIKIRAN YANG INGIN TAHU", "A SPACE FOR CURIOUS MINDS"],
  learn: ["Belajar dengan caramu.", "Learn your own way."],
  learnDesc: [
    "Sedikit membaca. Banyak mencoba. Satu pemahaman baru setiap hari.",
    "Read a little. Experiment a lot. A new insight every day.",
  ],
  continue: ["Lanjutkan Belajar", "Continue learning"],
  none: [
    "Petualanganmu dimulai di sini. Pilih satu bacaan untuk mulai.",
    "Your adventure starts here. Pick a reading to begin.",
  ],
  graph: ["Grafik & Turunan", "Graphs & Derivatives"],
  matrix: ["Matriks", "Matrices"],
  wave: ["Gelombang", "Waves"],
  graphDesc: [
    "Lihat bagaimana fungsi berubah dan temukan arti kemiringan.",
    "See functions change and discover the meaning of slope.",
  ],
  matrixDesc: [
    "Eksplorasi operasi matriks dan transformasi angka.",
    "Explore matrix operations and numerical transformations.",
  ],
  waveDesc: [
    "Ubah parameter dan amati gelombang bergerak.",
    "Change parameters and watch a wave travel.",
  ],
  playIntro: [
    "Jangan hanya menghafal. Coba, geser, dan temukan polanya.",
    "Go beyond memorising. Try, slide, and discover the pattern.",
  ],
  reset: ["Reset", "Reset"],
  example: ["Isi contoh", "Load example"],
  function: ["Fungsi f(x)", "Function f(x)"],
  syntax: [
    "Gunakan x, titik desimal, dan radian. Contoh: sin(x), x^2. Pangkat konstan 0–12; fungsi: sin, cos, tan, sqrt, log, exp, abs.",
    "Use x, decimal points, and radians. Examples: sin(x), x^2. Constant powers 0–12; functions: sin, cos, tan, sqrt, log, exp, abs.",
  ],
  range: ["Rentang sumbu ±", "Axis range ±"],
  derivative: ["Tampilkan turunan", "Show derivative"],
  tangent: ["Garis singgung", "Tangent line"],
  slope: ["Kemiringan", "Slope"],
  expression: [
    "Ekspresi tidak valid atau di luar batas. Coba x^2 atau sin(x).",
    "Invalid or unsupported expression. Try x^2 or sin(x).",
  ],
  unsupported: [
    "Turunan simbolik tidak tersedia untuk ekspresi ini.",
    "Symbolic derivative is unavailable for this expression.",
  ],
  undefined: ["Tidak terdefinisi pada titik ini", "Undefined at this point"],
  graphTry: [
    "Coba x^2, geser x₀ ke 3. Apakah kemiringannya 6? Garis putus-putus adalah garis singgung.",
    "Try x^2 and move x₀ to 3. Is the slope 6? The dashed line is the tangent.",
  ],
  matrixTry: [
    "Coba A × B dengan B sebagai identitas. Apa yang berubah?",
    "Try A × B with B as the identity. What changes?",
  ],
  waveTry: [
    "Gandakan frekuensi. Amati kecepatan saat panjang gelombang tetap.",
    "Double the frequency. Observe speed at a fixed wavelength.",
  ],
  size: [
    "Ukuran A dan B harus sama untuk operasi ini.",
    "A and B must have equal dimensions for this operation.",
  ],
  singular: [
    "Matriks singular atau terlalu dekat singular: invers tidak tersedia.",
    "Matrix is singular or numerically near singular: no inverse available.",
  ],
  number: [
    "Masukkan angka finite dengan nilai absolut maksimal 1.000.000.",
    "Enter finite numbers with absolute value at most 1,000,000.",
  ],
  result: ["Hasil", "Result"],
  operation: ["Operasi", "Operation"],
  amplitude: ["Amplitudo", "Amplitude"],
  frequency: ["Frekuensi", "Frequency"],
  wavelength: ["Panjang gelombang", "Wavelength"],
  phase: ["Fase", "Phase"],
  speed: ["Kecepatan gelombang", "Wave speed"],
  playback: ["Kecepatan playback", "Playback speed"],
  playbackNote: [
    "Playback hanya mengubah waktu tampilan, bukan nilai kecepatan fisik v = fλ.",
    "Playback changes display time only, not physical speed v = fλ.",
  ],
  pause: ["Jeda", "Pause"],
  run: ["Putar", "Play"],
  libraryIntro: [
    "Ide besar dimulai dari satu halaman.",
    "Big ideas begin with a single page.",
  ],
  search: ["Cari judul bacaan…", "Search reading titles…"],
  all: ["Semua", "All"],
  science: ["MIPA", "Science"],
  human: ["Humaniora", "Humanities"],
  sample: [
    "Materi contoh • Orisinal MyBestPA",
    "Sample material • MyBestPA original",
  ],
  minutes: ["menit baca", "min read"],
  empty: [
    "Tidak ada bacaan yang cocok. Coba kata lain.",
    "No matching readings. Try another word.",
  ],
  toc: ["Daftar isi", "Contents"],
  font: ["Ukuran teks", "Text size"],
  progress: ["Progres membaca", "Reading progress"],
  done: ["Tandai selesai", "Mark complete"],
  back: ["Kembali ke perpustakaan", "Back to library"],
  clear: ["Hapus data lokal", "Clear local data"],
  confirm: [
    "Hapus preferensi dan semua progres di perangkat ini?",
    "Delete preferences and all progress on this device?",
  ],
  theme: ["Ganti tema", "Change theme"],
  language: ["Bahasa", "Language"],
  footer: [
    "Dibuat untuk rasa ingin tahu. Tanpa akun, tanpa batas mencoba.",
    "Made for curiosity. No account, explore freely.",
  ],
  error: [
    "Terjadi kesalahan. Muat ulang untuk mencoba lagi.",
    "Something went wrong. Reload to try again.",
  ],
  reload: ["Muat ulang", "Reload"],
  local: [
    "Preferensi dan progres hanya tersimpan di perangkat ini.",
    "Preferences and progress are stored on this device only.",
  ],
  notfound: ["Halaman tidak ditemukan", "Page not found"],
  loading: ["Memuat…", "Loading…"],
  bookHero: ["Seni bertanya", "The art of asking"],
  bookSub: [
    "Dari rasa penasaran menjadi pemahaman.",
    "From curiosity to understanding.",
  ],
  lab: ["LAB INTERAKTIF", "INTERACTIVE LAB"],
  collection: ["KOLEKSI PILIHAN", "SELECTED READING"],
  book: ["Bacaan", "Readings"],
  modules: ["Modul interaktif", "Interactive modules"],
  free: ["Bebas eksplorasi", "Free to explore"],
} as const;
export type Key = keyof typeof pairs | keyof typeof extra;
export const tr = (lang: Lang, k: Key): string => {
  if (k in extra) {
    const p = extra[k as keyof typeof extra];
    return p[lang === "id" ? 0 : lang === "en" ? 1 : 2] || p[0];
  }
  const p = pairs[k as keyof typeof pairs];
  return lang === "ja"
    ? japanese[k] || p?.[0] || k
    : p?.[lang === "en" ? 1 : 0] || k;
};
