# MyBestPA v3 — 24 Oktober 2026

## Selesai dalam revisi

1. KaTeX inline/blok + MathML, fallback, trust false, batas input, tampilan parsial/matriks/pecahan; format ekspresi terpisah dari perhitungan.
2. Native select berwarna sesuai tema; token trigger/option/focus terpusat dan color-scheme.
3. Route profil yang sudah ada dipertahankan; avatar header menuju profil, back dashboard, edit nama/bio/minat, course/progres, bookmark, riwayat dan pengaturan.
4. Foto JPG/PNG/WebP: validasi signature dan decoding, preview crop persegi, zoom/posisi, simpan/batal/hapus; Blob terkompresi di IndexedDB dan avatar bersama.
5. `profilePhoto` personal dipisahkan dari `academicIdentity.officialPhoto`. Resmi masih null → placeholder KTM; tidak memakai fallback personal. Catatan penggunaan tersedia ID/EN/JA.
6. Composer textarea, file preview/remove, editor template LaTeX + preview, kalkulator numerik DEG/RAD.
7. TXT/PDF extraction, batas 5 MB/20 halaman/60k karakter/20 detik, ringkasan ekstraktif dan pertanyaan kutipan dengan halaman sumber.
8. Gambar preview terkompresi; rekaman 60 detik, stop/playback/hapus; TTS browser sesuai voice tersedia; cleanup stream/object URL.
9. Keluaran grafik lokal untuk snapshot eksperimen; tidak ada klaim image generation.
10. Halaman belajar/editor/PDF lazy-load; sumber diformat dan lockfile diperbarui.

Fitur v2 tidak dihapus: lima playground, empat course/enam modul, tujuh bacaan, ID/EN/JA, tema, progres, bookmark, akun akademik fiktif.

## Verifikasi yang benar-benar dijalankan

- TypeScript dan build produksi lulus.
- 28 kelompok tes lulus. 15 kelompok v2 tetap lulus; tambahan mencakup KaTeX/MathML, keamanan notasi, URL literal, DEG/RAD, caret, ekstraksi dokumen, geometri/signature gambar, kontras token, render notasi semua eksperimen.
- PDF.js membaca fixture PDF aktual dua halaman dan mempertahankan nomor sumber. PDF invalid/tanpa teks/>20 halaman/dibatalkan ditolak. Peringatan PDF header saat tes negatif adalah expected.
- Penyesuaian PDF.js ke compatibility build memperbaiki kegagalan `Uint8Array.toHex` pada build utama di runtime tes.
- Foto save/get/delete diuji dengan fake-indexeddb; officialPhoto tetap null. Ini bukan pengujian IndexedDB browser nyata atau foto decoding/crop UI.
- Render React server 57 kombinasi route/bahasa, tidak menguji useEffect/Canvas/browser layout.
- Kontras foreground/background dropdown dihitung ≥4,5:1. Popup native OS tetap perlu QA.
- Belum menjalankan pengujian browser baru pada revisi ini. Pada percobaan sebelumnya Chromium lokal tidak tersedia dan browser cloud connection refused ke server lokal.

## Checklist penerimaan manual

Jalankan npm.cmd ci → npm.cmd test → npm.cmd run dev. Gunakan origin yang sama dengan demo lama.

- [ ] 360, 390, 768, 1440 px: tidak ada overflow halaman; rumus hanya scroll lokal; composer/panel tidak menutupi pesan atau Kirim.
- [ ] Light/dark: dropdown terbuka, hover, focus, selected ID/EN/JA terbaca. Theme/lang/refresh mempertahankan input/progres/chat.
- [ ] Avatar lewat klik/Enter membuka #/profile; refresh route dan kembali dashboard bekerja.
- [ ] Edit nama/bio/minat → simpan → refresh; batal tidak menyimpan perubahan.
- [ ] Foto JPG/PNG/WebP: valid/invalid/>5 MB; crop/zoom/posisi; simpan/batal/hapus; refresh; kegagalan IndexedDB.
- [ ] Header, profil, pesan memakai foto personal; Account/KRS/jadwal tetap placeholder KTM setelah mengganti/menghapus foto.
- [ ] Persamaan pecahan/akar/parsial/matriks sesuai; rumus invalid fallback; integral/limit bisa ditulis meskipun kalkulator tidak menghitungnya.
- [ ] Template masuk pada caret; isi pembilang/penyebut, sisipkan ke pesan, kirim; hitung sin(30) DEG=0,5 dan sin(pi/2) RAD=1; 1/0 ditolak.
- [ ] TXT/PDF valid → preview → ringkas/konsep/pertanyaan; nomor sumber; file kosong/rusak/scan/terenkripsi/terlalu besar ditangani.
- [ ] Gambar preview/remove; jelas belum OCR/vision. SVG/HTML tidak diterima.
- [ ] Mikrofon: allow/deny, stop, 60 detik, playback, hapus; keluar halaman menghentikan indikator mikrofon browser.
- [ ] TTS ID/EN/JA: play/stop, voice tidak tersedia, keluar halaman berhenti.
- [ ] Lima playground, pembaca, filter/search, course save/complete/undo dan reset data tidak regresi; console browser diperiksa.
- [ ] Keyboard focus, sentuh, reduced motion, keyboard virtual mobile dan pembaca layar.

## Batas yang disengaja

- Editor berupa template dan preview LaTeX, bukan MathLive/WYSIWYG penuh. Kalkulator mendukung subset numerik aman.
- Peringkasan memilih beberapa kalimat awal (ekstraktif sederhana); konsep berupa cuplikan; pertanyaan refleksi tidak memiliki jawaban buatan.
- OCR, vision, transkripsi, AI generatif dan backend belum tersedia. Dokumen/rekaman tidak dikirim keluar. Jangan menambah klaim kemampuan tersebut tanpa provider server nyata.
- Satu lampiran aktif; file/audio hanya selama halaman terbuka. Kutipan dalam riwayat chat tersimpan lokal sampai dihapus/reset. Chat lama mempertahankan bahasa awal.
- Photo crop, recorder, voice dan responsivitas hanya diimplementasikan, belum tervalidasi pada browser pengguna. Jangan menyamakan unit test dengan acceptance UI.
- Parameter playground kembali default saat keluar-masuk seperti v2; snapshot terakhir tetap tersedia untuk Copilot.

## Lanjutan yang tepat

Selesaikan checklist browser dengan hasil konkret/screenshot sebelum menambahkan fitur baru. Pertahankan localStorage mybestpa, IndexedDB mybestpa-media, pemisahan foto KTM, dan adapter provider lokal. Tambahkan AI server hanya sebagai tahap tersendiri dengan persetujuan sebelum transmisi file, key server, batas input, rate limit, timeout, dan validasi file server.
