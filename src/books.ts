import { booksJa } from "./books-ja";
import type { Lang } from "./i18n";
type Copy = {
  title: string;
  desc: string;
  sections: { title: string; text: string }[];
};
export const books: {
  id: string;
  cat: "science" | "human";
  color: string;
  symbol: string;
  idn: Copy;
  en: Copy;
}[] = [
  {
    id: "fungsi",
    cat: "science",
    color: "#075968",
    symbol: "ƒ",
    idn: {
      title: "Membaca perubahan",
      desc: "Mengenal fungsi dan turunan dari hal sederhana.",
      sections: [
        {
          title: "Sebuah hubungan",
          text: "Bayangkan sebuah persegi dengan panjang sisi x. Luasnya adalah x². Fungsi menghubungkan setiap masukan dengan satu keluaran. Ketika sisi berubah, luas ikut berubah. Grafik membantu kita melihat hubungan itu sekaligus, bukan hanya satu angka.",
        },
        {
          title: "Seberapa cepat?",
          text: "Turunan f(x)=x² adalah f′(x)=2x. Pada x=3, kemiringannya 6. Ini adalah laju perubahan sesaat. Garis singgung di titik (3,9) memiliki persamaan y=9+6(x−3), atau y=6x−9.",
        },
        {
          title: "Coba sendiri",
          text: "Buka Grafik & Turunan. Masukkan x^2, lalu geser titik dari −3 menuju 3. Perhatikan perubahan tanda kemiringan. Mengapa nilainya nol saat x=0? Grafik turun sebelum titik itu dan naik sesudahnya.",
        },
      ],
    },
    en: {
      title: "Reading change",
      desc: "Discover functions and derivatives through simple ideas.",
      sections: [
        {
          title: "A relationship",
          text: "Imagine a square of side x. Its area is x². A function connects each input to one output. As the side changes, so does the area. A graph lets us see the entire relationship.",
        },
        {
          title: "How fast?",
          text: "The derivative of f(x)=x² is f′(x)=2x. At x=3 the slope is 6: the instantaneous rate of change. The tangent at (3,9) is y=9+6(x−3), or y=6x−9.",
        },
        {
          title: "Try it",
          text: "Open Graphs & Derivatives and enter x^2. Move the point from −3 to 3. Notice the sign of the slope. Why is it zero at x=0? The graph falls before that point and rises afterwards.",
        },
      ],
    },
  },
  {
    id: "matriks",
    cat: "science",
    color: "#df6444",
    symbol: "[ ]",
    idn: {
      title: "Angka yang bekerja sama",
      desc: "Matriks, identitas, dan arti sebuah invers.",
      sections: [
        {
          title: "Susunan yang bermakna",
          text: "Matriks menyusun angka dalam baris dan kolom. Pada penjumlahan, angka di posisi yang sama dijumlahkan. Pada perkalian, setiap elemen hasil berasal dari jumlah hasil kali baris matriks pertama dan kolom matriks kedua.",
        },
        {
          title: "Identitas",
          text: "Matriks identitas 2×2 memiliki baris (1,0) dan (0,1). Mengalikan A dengan identitas menghasilkan A kembali. Coba A dengan baris (1,2) dan (3,4) di playground.",
        },
        {
          title: "Membalik operasi",
          text: "Invers A, jika ada, memenuhi A×A⁻¹=I. Determinan matriks contoh adalah 1×4−2×3=−2, sehingga inversnya ada. Jika baris kedua diganti (2,4), determinannya nol dan invers tidak tersedia.",
        },
      ],
    },
    en: {
      title: "Numbers working together",
      desc: "Matrices, identity, and the meaning of an inverse.",
      sections: [
        {
          title: "Meaningful arrays",
          text: "Matrices arrange numbers in rows and columns. Addition combines matching positions. In multiplication, each result entry is the sum of products of one row and one column.",
        },
        {
          title: "Identity",
          text: "The 2×2 identity matrix has rows (1,0) and (0,1). Multiplying A by this matrix returns A. Try A with rows (1,2) and (3,4) in the playground.",
        },
        {
          title: "Reversing an operation",
          text: "An inverse, when it exists, satisfies A×A⁻¹=I. The example determinant is 1×4−2×3=−2. If the second row becomes (2,4), the determinant is zero and the inverse does not exist.",
        },
      ],
    },
  },
  {
    id: "gelombang",
    cat: "science",
    color: "#405ca8",
    symbol: "∿",
    idn: {
      title: "Irama alam",
      desc: "Melihat hubungan frekuensi, panjang, dan kecepatan.",
      sections: [
        {
          title: "Pola yang bergerak",
          text: "Model gelombang berjalan kita adalah y(x,t)=A sin(2π(x/λ−ft)+φ). A menentukan simpangan maksimum. λ adalah jarak antara dua puncak bertetangga. f menghitung jumlah siklus tiap detik.",
        },
        {
          title: "Kecepatan",
          text: "Pada model ini, kecepatan rambat v=fλ. Jika frekuensinya 1 Hz dan panjang gelombangnya 2 m, kecepatannya 2 m/s. Mengubah amplitudo tidak mengubah kecepatan dalam model ini.",
        },
        {
          title: "Eksperimen kecil",
          text: "Bekukan animasi, lalu ubah fase. Pola bergeser walaupun amplitudo tetap. Putar kembali dan gandakan playback. Gelombang tampak lebih cepat, tetapi playback hanya mempercepat waktu tampilan.",
        },
      ],
    },
    en: {
      title: "Rhythms of nature",
      desc: "Connect frequency, wavelength, and speed.",
      sections: [
        {
          title: "A moving pattern",
          text: "Our travelling wave is y(x,t)=A sin(2π(x/λ−ft)+φ). A sets maximum displacement. λ is the distance between neighbouring peaks. f counts cycles per second.",
        },
        {
          title: "Speed",
          text: "In this model, propagation speed is v=fλ. A frequency of 1 Hz and wavelength of 2 m give 2 m/s. Changing amplitude does not change speed in this model.",
        },
        {
          title: "An experiment",
          text: "Pause and change phase. The pattern shifts while amplitude stays constant. Resume and double playback. The wave appears faster, but playback only speeds up displayed time.",
        },
      ],
    },
  },
  {
    id: "bertanya",
    cat: "human",
    color: "#d5e7af",
    symbol: "?",
    idn: {
      title: "Seni bertanya",
      desc: "Pertanyaan kecil untuk membuka perspektif besar.",
      sections: [
        {
          title: "Berangkat dari penasaran",
          text: "Bayangkan temanmu berkata, “Belajar malam selalu lebih baik.” Sebelum menerima atau menolak, tanyakan: lebih baik untuk siapa, untuk kegiatan apa, dan dibandingkan dengan kapan? Pertanyaan yang jelas mempersempit klaim yang terlalu luas.",
        },
        {
          title: "Pisahkan lapisan",
          text: "Bedakan pengamatan, tafsiran, dan penilaian. “Aku menyelesaikan lima soal tadi malam” adalah laporan. “Malam membuatku lebih fokus” adalah tafsiran. “Semua orang sebaiknya belajar malam” adalah anjuran yang membutuhkan alasan tambahan.",
        },
        {
          title: "Latihan",
          text: "Ambil satu pendapat yang kamu setujui. Tuliskan pertanyaan yang dapat menguji pendapat itu. Tujuannya bukan memenangkan perdebatan, melainkan memahami kapan pendapat tersebut masuk akal dan kapan perlu diperbaiki.",
        },
      ],
    },
    en: {
      title: "The art of asking",
      desc: "Small questions that open broad perspectives.",
      sections: [
        {
          title: "Start with curiosity",
          text: "Imagine a friend says, “Studying at night is always better.” Ask: better for whom, for which activity, and compared with when? Clear questions narrow an overly broad claim.",
        },
        {
          title: "Separate the layers",
          text: "Distinguish observations, interpretations, and judgements. “I finished five problems last night” is a report. “Night helps me focus” is an interpretation. “Everyone should study at night” needs further reasons.",
        },
        {
          title: "Practice",
          text: "Choose an opinion you agree with. Write a question that could test it. The goal is understanding when the opinion makes sense and when it needs revision.",
        },
      ],
    },
  },
  {
    id: "cerita",
    cat: "human",
    color: "#9872a1",
    symbol: "“",
    idn: {
      title: "Di balik sebuah cerita",
      desc: "Mengenali sudut pandang dan suara narator.",
      sections: [
        {
          title: "Satu peristiwa",
          text: "Dina melihat kursi kosong di kelas dan merasa lega. Raka melihat kursi yang sama dan merasa kehilangan. Peristiwa yang sama dapat menghadirkan cerita berbeda karena tokoh membawa harapan dan pengalaman masing-masing.",
        },
        {
          title: "Suara narator",
          text: "Narator memilih informasi yang sampai kepada pembaca. Jika kita hanya mengikuti Dina, kita mungkin belum tahu alasan Raka bersedih. Membaca dengan cermat berarti menyadari apa yang diceritakan dan apa yang belum diketahui.",
        },
        {
          title: "Menulis ulang",
          text: "Tuliskan tiga kalimat tentang hujan dari sudut pandang penjual es. Lalu tulis dari sudut pandang seseorang yang merawat kebun. Pertahankan peristiwa, tetapi ubah pilihan detail. Amati bagaimana suasananya berganti.",
        },
      ],
    },
    en: {
      title: "Behind a story",
      desc: "Recognise perspective and the narrator’s voice.",
      sections: [
        {
          title: "One event",
          text: "Dina sees an empty classroom chair and feels relieved. Raka sees the same chair and feels a loss. The same event can create different stories because each character has different hopes and experiences.",
        },
        {
          title: "Narrative voice",
          text: "A narrator selects the information readers receive. Following only Dina, we may not know why Raka is sad. Careful reading notices both what is told and what remains unknown.",
        },
        {
          title: "Rewrite",
          text: "Write three sentences about rain from an ice-cream seller’s perspective, then from a gardener’s. Keep the event but change the details. Observe the shift in mood.",
        },
      ],
    },
  },
  {
    id: "argumen",
    cat: "human",
    color: "#d7b468",
    symbol: "∴",
    idn: {
      title: "Alasan sebelum kesimpulan",
      desc: "Merangkai argumen yang bisa diperiksa.",
      sections: [
        {
          title: "Klaim dan alasan",
          text: "“Taman baca perlu jam buka sore karena beberapa pengunjung bersekolah pada pagi hari.” Kalimat ini mempunyai klaim dan alasan. Kita dapat memeriksa apakah kebutuhan pengunjung benar-benar mendukung usulan tersebut.",
        },
        {
          title: "Bukti dan batas",
          text: "Pendapat beberapa orang belum tentu mewakili semua pengunjung. Survei sederhana dapat membantu, tetapi kita perlu menjelaskan siapa yang ditanya dan kapan. Menyebut batas bukti membuat argumen lebih jujur.",
        },
        {
          title: "Perbaiki usulan",
          text: "Alih-alih mengklaim jadwal sore pasti terbaik, usulkan percobaan dua minggu dan evaluasi jumlah kunjungan. Argumen yang baik memberi ruang untuk dikoreksi ketika informasi baru muncul.",
        },
      ],
    },
    en: {
      title: "Reasons before conclusions",
      desc: "Build arguments that can be examined.",
      sections: [
        {
          title: "Claim and reason",
          text: "“The reading room needs afternoon hours because some visitors attend school in the morning.” This contains a claim and a reason. We can check whether visitor needs support the proposal.",
        },
        {
          title: "Evidence and limits",
          text: "A few opinions may not represent every visitor. A small survey can help, provided we explain who was asked and when. Stating the limits of evidence makes an argument more honest.",
        },
        {
          title: "Improve the proposal",
          text: "Instead of claiming afternoons must be best, propose a two-week trial and evaluate attendance. A good argument allows correction when new information emerges.",
        },
      ],
    },
  },
  {
    id: "sejarah",
    cat: "human",
    color: "#936f44",
    symbol: "⌛",
    idn: {
      title: "Membaca jejak masa lalu",
      desc: "Sejarah sebagai pemeriksaan sumber, bukan sekadar hafalan.",
      sections: [
        {
          title: "Dua catatan",
          text: "Contoh ini fiktif. Sebuah catatan panitia menyebut rapat desa dimulai pukul delapan. Surat seorang warga mengatakan ia tiba ketika pembahasan sudah berlangsung. Kedua catatan dapat sama-sama benar: mereka mencatat bagian peristiwa yang berbeda.",
        },
        {
          title: "Siapa yang menulis?",
          text: "Tanyakan siapa penulisnya, kapan catatan dibuat, kepada siapa ditujukan, dan mengapa ditulis. Catatan yang dekat dengan peristiwa dapat menjadi sumber primer, tetapi kedekatan tidak menjamin bebas bias. Ingatan, tujuan, dan posisi penulis memengaruhi isi.",
        },
        {
          title: "Menyusun penjelasan",
          text: "Bandingkan sumber sebelum menyimpulkan. Tuliskan hal yang didukung kedua catatan, hal yang hanya muncul pada satu sumber, dan hal yang belum diketahui. Dalam contoh ini, waktu kedatangan warga belum pasti. Jangan mengisi celah bukti dengan kepastian yang dibuat-buat.",
        },
      ],
    },
    en: {
      title: "Reading traces of the past",
      desc: "History as source examination, beyond memorising facts.",
      sections: [
        {
          title: "Two records",
          text: "This example is fictional. An organiser records a village meeting starting at eight. A resident’s letter says they arrived after discussion began. Both accounts can be true: they describe different parts of the event.",
        },
        {
          title: "Who wrote it?",
          text: "Ask who wrote the account, when, for whom, and why. A record close to an event may be a primary source, but that does not make it unbiased. Memory, purpose, and the author’s position shape the account.",
        },
        {
          title: "Building an explanation",
          text: "Compare sources before concluding. Record what both support, what only one mentions, and what remains unknown. Here, the resident’s arrival time is uncertain. Do not fill evidence gaps with invented certainty.",
        },
      ],
    },
  },
];
export const copy = (b: (typeof books)[number], l: Lang) =>
  l === "ja" ? booksJa[b.id] || b.idn : l === "en" ? b.en : b.idn;
