# MyBestPA — Bestie Belajar MIPA dan Humaniora

Versi 3.0 • revisi 24 Oktober 2026. Melanjutkan v2; lima playground, empat course, tujuh bacaan, ID/EN/日本語, tema, serta progres lokal tetap tersedia.

## Windows / VS Code

Ekstrak `MyBestPA-v3.zip` ke folder baru, lalu buka folder `mybestpa` yang berisi `package.json`. Gunakan Node.js 24. Paket ini dibangun dengan Node.js 24.19.0.

```powershell
npm.cmd ci
npm.cmd run dev
```

Buka alamat terminal, biasanya http://127.0.0.1:4173. `npm.cmd` menghindari masalah pemblokiran `npm.ps1` tanpa mengubah execution policy. Biarkan server berjalan. Build dan tes:

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Buka melalui HTTP server, bukan `file://`. Tidak ada API key, `.env`, autentikasi kampus, atau layanan berbayar yang diperlukan. Instalasi npm memerlukan internet; runtime inti menggunakan aset lokal.

Progres v1/v2 tetap dimigrasikan pada origin browser yang sama. `localhost`, `127.0.0.1`, port berbeda, dan profil browser berbeda mempunyai penyimpanan terpisah. Jika sebelumnya memakai http://localhost:4173, gunakan alamat itu kembali.

## Revisi utama

| Bagian | Implementasi |
|---|---|
| Persamaan | KaTeX inline/blok, pecahan bertingkat, pangkat, akar, integral, limit, matriks, turunan parsial; MathML untuk pembaca layar |
| Pemilih bahasa | Native select, color-scheme sesuai tema, warna trigger/option/focus eksplisit |
| Profil | Header avatar → `#/profile`, kembali ke dashboard, edit nama/bio/minat, course/progres, bookmark, eksperimen, bahasa/tema, reset demo |
| Foto personal | JPG/PNG/WebP ≤5 MB; signature dan decoding; crop persegi, zoom/posisi, simpan/batal/hapus; hasil 512 px di IndexedDB |
| Foto resmi | Sumber `officialPhoto` terpisah, tidak memiliki fallback foto personal; demo menampilkan “Foto KTM belum tersedia” |
| Copilot | Textarea, lampiran, editor persamaan, rekaman, playback, pembacaan jawaban, grafik lokal dari eksperimen |
| Dokumen | TXT UTF-8 dan PDF teks; pratinjau, kutipan ringkasan ekstraktif, cuplikan konsep, pertanyaan refleksi dengan nomor halaman sumber |
| Kalkulator | Parser allowlist, DEG/RAD, domain/error, tanpa eval/new Function dalam kode aplikasi |

## Persamaan dan editor

Materi orisinal memakai pemetaan notasi yang dikurasi. Tidak ada penggantian global karakter `/`; URL dan teks biasa tetap utuh. Ekspresi perhitungan dipisahkan dari LaTeX. Hasil mathjs dikonversi dengan `toTex()` setelah AST divalidasi. KaTeX memakai `trust:false`, batas panjang/ekspansi, dan menolak perintah HTML/URL serta definisi makro. Rumus invalid mendapat fallback teks, bukan crash.

Pesan menerima `$$...$$` atau `\[...\]` untuk blok, `\(...\)` untuk inline. Panel editor berisi template pecahan, akar, pangkat, indeks, huruf Yunani, trigonometrik, integral, turunan, limit, jumlah, matriks, dan perbandingan. Template masuk pada caret di editor, dengan slot awal dipilih untuk diganti. Pengguna dapat mengedit pembilang/penyebut pada sumber LaTeX sambil melihat preview equation. Ini editor template + preview, bukan MathLive/WYSIWYG lengkap.

“Sisipkan ke pesan” memasukkan notasi pada caret pesan, maksimal 4.000 karakter. Notasi tidak otomatis dieksekusi. Kalkulator terpisah mendukung angka, pi, e, sin/cos/tan, sqrt, log basis 10, ln, abs, exp, serta + − × / ^. Tidak mendukung variabel, matriks, integral, atau penyelesaian simbolik umum. Mode DEG/RAD terlihat jelas. Pangkat dibatasi agar perhitungan tetap ringan.

## Foto profil dan KTM

Buka Profil → Ganti Foto Profil. Pilih JPG/PNG/WebP maksimal 5 MB dan 40 megapiksel. Atur crop melalui slider horizontal, vertikal, dan zoom; preview menunjukkan crop. Simpan menghasilkan WebP 512×512 (atau format fallback browser bila encoding WebP tidak tersedia). File asli tidak disimpan. Avatar header/profil/pesan diperbarui dari konteks foto bersama.

Foto personal disimpan sebagai Blob pada IndexedDB `mybestpa-media`, object store `photos`, key `personal`. Gambar tidak ditulis ke localStorage. Foto KTM tidak dapat diedit melalui kontrol ini. `academicIdentity.officialPhoto` saat ini `null`; Account/KRS/jadwal demo tidak mengambil foto personal sebagai pengganti. Semua data akademik fiktif dan bukan integrasi kampus.

Reset data menghapus foto personal dan data demo setelah konfirmasi; kegagalan penyimpanan ditampilkan. Jika browser menolak IndexedDB, foto tidak dapat disimpan. Pembaruan lintas tab/perangkat belum tersedia.

## Copilot multimodal lokal

- Konteks course, modul, bacaan dan snapshot eksperimen tetap tersedia. Empat tindakan dasar memakai aturan dan materi lokal.
- **Dokumen:** satu lampiran aktif; TXT/PDF ≤5 MB; PDF ≤20 halaman; teks ≤60.000 karakter. PDF.js compatibility build dan worker dimuat saat PDF dipilih. Ekstraksi mempunyai batas waktu 20 detik dan dibatalkan saat keluar/menghapus lampiran.
- **Ringkasan:** ekstraktif sederhana, memilih sampai empat kalimat awal yang terbaca; bukan analisis generatif. “Konsep utama” berupa cuplikan teks, bukan penentuan konsep semantik. Tiga pertanyaan menggunakan template refleksi yang merujuk kutipan. Tidak mengarang jawaban.
- **PDF scan:** tanpa teks menghasilkan pemberitahuan OCR diperlukan. Pada PDF campuran, hanya teks yang bisa diekstrak yang dipakai; halaman tanpa teks dapat kosong. PDF rumit, layout berkolom, font khusus, atau file terenkripsi dapat gagal/berurutan tidak sempurna. Ketepatan OCR tidak dijanjikan.
- **Gambar:** JPG/PNG/WebP tervalidasi, dikompresi maksimal sisi 1280 px, bisa dipratinjau/dihapus. OCR dan vision belum tersedia. Ketik soal sebagai teks pendamping; jawaban bebas di luar empat perintah tetap terbatas.
- **Rekaman:** hanya dimulai dengan tombol dan izin mikrofon. Batas 60 detik atau sekitar 5 MB; stop, playback, hapus. Track dihentikan ketika selesai/keluar halaman. Memerlukan browser yang mendukung MediaRecorder dan secure context (HTTPS atau localhost). Transkripsi belum tersedia.
- **Pembacaan suara:** memakai SpeechSynthesis browser, dapat dihentikan. Jika voice ID/EN/JA tidak terpasang, muncul pesan. Dukungan voice tergantung browser/OS; tidak ada layanan suara eksternal bawaan.
- **Keluaran grafik:** saat menjelaskan hasil eksperimen, renderer SVG lokal menggambar grafik atau irisan dengan parameter snapshot; matriks ditampilkan sebagai equation. Ini bukan gambar hasil AI. Grafik permukaan adalah irisan y yang tercantum; gelombang/interferensi memakai t=0.
- Composer berada dalam alur halaman, tidak diposisikan menutupi pesan. Panel simbol dapat ditutup. Lampiran dan audio tidak dipersistenkan; URL objek dilepas saat diganti/keluar. Cuplikan hasil yang masuk chat tetap tersimpan dalam 20 pesan terakhir pada localStorage.

Tidak ada file, rekaman, atau identitas yang dikirim ke server oleh aplikasi. Provider AI, OCR, vision, transkripsi, dan gambar generatif belum dikonfigurasi. Integrasi masa depan memerlukan adapter server, persetujuan sebelum pengiriman, key di server, batas input, rate limit, timeout dan validasi file di server. Konten dokumen hanya diperlakukan sebagai materi, bukan instruksi sistem.

## Verifikasi

28 kelompok tes lulus. Termasuk:

- Matematika lima playground, AST berbahaya, singularitas, diskontinuitas, turunan parsial.
- Snapshot Copilot, migrasi/progres/preferensi, konten ID/EN/JA, render server 19 route × 3 bahasa.
- Struktur MathML pecahan/akar/matriks/parsial, penolakan LaTeX tidak aman, URL literal.
- DEG/RAD, domain, pembagian nol, template caret.
- TXT dan PDF aktual dua halaman; PDF rusak, tanpa teks, terlalu banyak halaman, serta pembatalan.
- Signature gambar, geometri crop; simpan/baca/hapus foto memakai **fake-indexeddb**, bukan browser nyata.
- Perhitungan kontras token dropdown ≥4,5:1; ini tidak membuktikan warna popup native pada semua OS.

Build TypeScript/Vite lulus. Browser lokal sebelumnya tidak tersedia dan browser cloud tidak dapat menjangkau server lokal. Pada revisi ini belum ada QA browser langsung untuk viewport, crop/decoding gambar nyata, mikrofon, voice, keyboard virtual, atau dropdown terbuka. Checklist manual ada di PROGRESS.md. Jangan menyatakan acceptance browser telah lulus.

KaTeX/halaman belajar, editor, serta PDF dimuat terpisah. Bundle awal sekitar 115 kB gzip; KaTeX sekitar 79 kB gzip, mathjs 182 kB gzip, pembaca PDF compatibility sekitar 148 kB gzip, worker PDF sekitar 1,3 MB mentah dimuat saat PDF dibuka. Font disertakan lokal. Build tetap memiliki peringatan chunk mathjs >500 kB mentah dan directive dependensi `use client`. Terjemahan belum ditinjau manusia.

## Struktur baru

- `equation.tsx`, `experiment-format.ts`: rendering dan notasi perhitungan.
- `equation-editor.tsx`, `scientific.ts`: template editor dan kalkulator.
- `photo-store.tsx`, `profile-photo.tsx`, `image-utils.ts`: foto, crop, IndexedDB, pemisahan KTM.
- `documents-local.ts`, `pdf-core.ts`, `pdf-reader.ts`: ekstraksi dan ringkasan lokal.
- `audio-tools.tsx`, `copilot-visual.tsx`: rekaman, suara, visual hasil.
- `revision-locale.ts`: terjemahan fitur revisi.

Source diformat dengan Prettier; `npm.cmd run format` tersedia. README ini dan `PROGRESS.md` menyimpan batas implementasi untuk melanjutkan pekerjaan.

## ZIP dan lisensi

ZIP mencakup source, aset, build, tes, package-lock, panduan, dan skrip; tanpa node_modules, .git atau secret. Buat ulang dengan `powershell -NoProfile -File .\scripts\pack.ps1`, atau ZIP manual folder src/public/dist/scripts beserta package.json, package-lock.json, tsconfig.json, index.html, README.md, PROGRESS.md, DEMO.md. Tidak perlu mengubah execution policy.

Lisensi KaTeX, PDF.js dan Montserrat disertakan pada public. Desain/logo tetap berasal dari HTML prototipe pengguna. Node Figma topbar menjadi referensi awal; tidak ada klaim pixel-perfect. Demo belum siap menerima data siswa asli tanpa backend dan verifikasi keamanan produksi.
