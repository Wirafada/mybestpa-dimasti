# Demo revisi 3 menit

**0:00–0:30** — Masuk Demo → course kalkulus → modul permukaan. Tunjukkan equation parsial dan pecahan, ganti tema dan bahasa. Tidak mengklaim kemampuan backend.

**0:30–1:00** — Klik avatar → profil. Edit nama, pilih gambar demo, atur crop, simpan. Tunjukkan avatar header ikut berubah. Buka akun akademik: foto KTM tetap placeholder, terpisah dari foto personal.

**1:00–1:35** — Copilot → Editor persamaan. Sisipkan pecahan, isi pembilang/penyebut, kirim. Kalkulator DEG: sin(30)=0,5; RAD: sin(pi/2)=1. Jelaskan notasi dapat ditulis tanpa berarti semua operasi bisa dihitung.

**1:35–2:10** — Lampirkan TXT/PDF teks ≤20 halaman. Tunjukkan preview dan ringkasan ekstraktif dengan nomor halaman. Tegaskan ini cuplikan lokal, bukan AI generatif. Gambar dapat dipratinjau, tetapi belum OCR.

**2:10–2:40** — Bila browser mendukung dan izin diberikan, rekam beberapa detik → stop → playback → hapus. Bacakan satu jawaban menggunakan voice browser. Tegaskan belum ada transkripsi.

**2:40–3:00** — Buka playground dan tangkap parameter ke Copilot, lihat equation/grafik lokal. Tutup dengan Library dan progres. Semua alur inti lokal; data akademik fiktif. Gunakan checklist PROGRESS sebelum demonstrasi resmi.


PEDOMAN MENJALANKAN MYBESTPA v3
========================================

MyBestPA merupakan aplikasi web yang dijalankan melalui browser di komputer masing-masing penerima file ZIP.

1. PERSIAPAN

Siapkan:
- Node.js beserta npm.
- Browser Chrome, Edge, atau Firefox.
- Koneksi internet untuk instalasi paket pertama kali.

Jika Node.js belum terpasang, unduh dari:
https://nodejs.org/

Pasang Node.js, kemudian buka ulang terminal atau VS Code.


2. EKSTRAK FILE ZIP

- Klik kanan MyBestPA-v3.zip.
- Pilih “Extract All” atau “Ekstrak Semua”.
- Buka folder hasil ekstraksi.
- Masuk ke folder mybestpa.

Pastikan folder tersebut berisi:
- package.json
- package-lock.json
- src
- public
- README.md


3. BUKA TERMINAL

- Buka VS Code.
- Pilih File > Open Folder.
- Pilih folder mybestpa.
- Pilih Terminal > New Terminal.

Pastikan terminal berada di folder yang berisi package.json.


4. INSTAL PAKET APLIKASI

Untuk Windows, salin perintah berikut ke terminal, lalu tekan Enter:

npm.cmd ci --include=dev --fetch-retries=5 --fetch-timeout=120000

Tunggu sampai proses selesai tanpa pesan “npm error”.

Untuk macOS atau Linux, gunakan “npm” sebagai pengganti “npm.cmd”.


5. JALANKAN APLIKASI

Jalankan:

npm.cmd run dev

Buka alamat yang ditampilkan terminal melalui browser. Biasanya:

http://127.0.0.1:4173

Biarkan terminal tetap terbuka selama aplikasi digunakan.

Untuk menghentikan aplikasi, tekan Ctrl + C di terminal.


6. MEMBUKA APLIKASI KEMBALI

Setelah instalasi paket berhasil, tidak perlu mengulang instalasi setiap kali membuka aplikasi.

Cukup:
- Buka folder mybestpa di VS Code.
- Buka terminal.
- Jalankan:

npm.cmd run dev

- Buka alamat yang ditampilkan terminal.


7. PENYELESAIAN KENDALA

A. “npm” tidak dikenali

Pasang Node.js, kemudian buka ulang VS Code atau terminal.


B. Muncul “ECONNRESET” atau “npm error network”

Koneksi unduhan terputus. Pastikan internet stabil atau coba hotspot, kemudian ulangi perintah instalasi pada langkah 4.


C. Muncul “‘vite’ is not recognized”

Paket aplikasi belum terpasang lengkap. Ulangi langkah 4 sampai selesai tanpa pesan “npm error”, kemudian jalankan aplikasi kembali.


D. Muncul “Could not read package.json”

Terminal berada di folder yang salah. Buka terminal di folder mybestpa yang berisi package.json.


E. Browser tidak dapat membuka aplikasi

Pastikan terminal masih menjalankan aplikasi. Gunakan alamat yang benar-benar ditampilkan terminal.


F. Mikrofon tidak bekerja

Izinkan akses mikrofon pada browser dan pastikan mikrofon komputer tersedia serta aktif.


8. CATATAN PENTING

- Setiap penerima ZIP menjalankan aplikasi pada komputernya sendiri.

- Alamat 127.0.0.1 merupakan alamat lokal. Membagikan alamat tersebut tidak membuat aplikasi dapat diakses dari komputer orang lain.

- Profil, foto, dan progres belajar disimpan secara lokal pada browser. Data tidak tersinkron antarperangkat atau antarbrowser.

- Menghapus data situs pada browser dapat menghapus data aplikasi yang tersimpan.

- Fitur mikrofon dan pembaca suara bergantung pada dukungan serta izin browser.

- OCR gambar, transkripsi audio, dan AI generatif belum tersedia pada versi ini.

- Jangan menjalankan aplikasi dengan klik dua kali index.html. Gunakan langkah terminal di atas.

- Panduan tambahan dan catatan pengujian tersedia pada README.md dan PROGRESS.md.