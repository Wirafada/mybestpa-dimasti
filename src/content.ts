import type { Lang } from "./i18n";
export type Local = [string, string, string];
export const local = (v: Local, l: Lang) =>
  v[l === "id" ? 0 : l === "en" ? 1 : 2] || v[0];
export const courses: {
  id: string;
  cat: "science" | "human";
  symbol: string;
  color: string;
  title: Local;
  goal: Local;
  modules: {
    id: string;
    title: Local;
    body: Local;
    question: Local;
    answer: string;
    explanation: Local;
    lab?: string;
  }[];
}[] = [
  {
    id: "calculus",
    cat: "science",
    symbol: "∂",
    color: "#0f1b3d",
    title: [
      "Kalkulus: dari kurva ke permukaan",
      "Calculus: curves to surfaces",
      "微積分：曲線から曲面へ",
    ],
    goal: [
      "Memahami laju perubahan dan turunan parsial melalui dua eksperimen.",
      "Understand rates of change and partial derivatives through two experiments.",
      "2つの実験で変化率と偏微分を理解します。",
    ],
    modules: [
      {
        id: "derivative",
        title: [
          "Grafik dan garis singgung",
          "Graphs and tangents",
          "グラフと接線",
        ],
        body: [
          "Fungsi memberi satu keluaran untuk setiap masukan dalam domainnya. Turunan mengukur laju perubahan sesaat. Untuk f(x)=x², f′(x)=2x. Pada x₀=3, f(x₀)=9 dan kemiringan 6, sehingga garis singgung y=6x−9. Di luar domain, nilai tidak terdefinisi: misalnya sqrt(x) untuk x negatif dalam bilangan real.",
          "A function assigns one output to each input in its domain. Its derivative measures instantaneous change. For f(x)=x², f′(x)=2x. At x₀=3, the value is 9 and slope is 6, giving tangent y=6x−9. Outside the domain, a value is undefined; for example sqrt(x) for negative real x.",
          "関数は定義域の各入力に1つの出力を対応させます。導関数は瞬間の変化率です。f(x)=x²ではf′(x)=2x。x₀=3のとき値は9、傾きは6なので接線はy=6x−9です。実数で負のxに対するsqrt(x)は未定義です。",
        ],
        question: [
          "Berapa kemiringan x² pada x=3?",
          "What is the slope of x² at x=3?",
          "x=3でx²の傾きはいくつですか。",
        ],
        answer: "6",
        explanation: ["f′(3)=2×3=6.", "f′(3)=2×3=6.", "f′(3)=2×3=6。"],
        lab: "graph",
      },
      {
        id: "surface",
        title: [
          "Permukaan dan turunan parsial",
          "Surfaces and partial derivatives",
          "曲面と偏微分",
        ],
        body: [
          "Model f(x,y)=A sin(ax)cos(by) membentuk permukaan. Saat y ditahan tetap, ∂f/∂x=Aa cos(ax)cos(by). Saat x ditahan tetap, ∂f/∂y=−Ab sin(ax)sin(by). A mengubah tinggi; a dan b mengubah kerapatan gelombang sepanjang masing-masing sumbu. Rotasi dan zoom hanya mengubah tampilan.",
          "The model f(x,y)=A sin(ax)cos(by) forms a surface. Holding y fixed gives ∂f/∂x=Aa cos(ax)cos(by). Holding x fixed gives ∂f/∂y=−Ab sin(ax)sin(by). A sets height; a and b control spatial frequency. Rotation and zoom affect only the view.",
          "f(x,y)=A sin(ax)cos(by)は曲面です。yを固定すると∂f/∂x=Aa cos(ax)cos(by)、xを固定すると∂f/∂y=−Ab sin(ax)sin(by)です。Aは高さ、aとbは各軸の波の密度を変えます。回転とズームは見え方だけを変えます。",
        ],
        question: [
          "A=2, a=3, b=1. Berapa ∂f/∂x pada (0,0)?",
          "A=2, a=3, b=1. What is ∂f/∂x at (0,0)?",
          "A=2、a=3、b=1のとき、(0,0)での∂f/∂xは？",
        ],
        answer: "6",
        explanation: [
          "2×3×cos(0)×cos(0)=6.",
          "2×3×cos(0)×cos(0)=6.",
          "2×3×cos(0)×cos(0)=6。",
        ],
        lab: "surface",
      },
    ],
  },
  {
    id: "waves",
    cat: "science",
    symbol: "∿",
    color: "#1e3a6b",
    title: [
      "Fisika: gelombang dan superposisi",
      "Physics: waves and superposition",
      "物理：波と重ね合わせ",
    ],
    goal: [
      "Hubungkan parameter gelombang, kecepatan, dan interferensi.",
      "Connect wave parameters, speed, and interference.",
      "波のパラメータ、速度、干渉の関係を理解します。",
    ],
    modules: [
      {
        id: "travelling",
        title: ["Gelombang berjalan", "Travelling waves", "進行波"],
        body: [
          "y=A sin(2π(x/λ−ft)+φ). A adalah amplitudo (m), f frekuensi (Hz), λ panjang gelombang (m), dan φ fase (rad). Kecepatan v=fλ. Karena f dan λ bebas di demo ini, perubahan salah satunya dapat mengubah v; ini bukan simulasi satu medium tetap.",
          "y=A sin(2π(x/λ−ft)+φ). A is amplitude (m), f frequency (Hz), λ wavelength (m), and φ phase (rad). Speed is v=fλ. Here f and λ are independent, so changing either can change v; this is not a fixed-medium simulation.",
          "y=A sin(2π(x/λ−ft)+φ)。Aは振幅(m)、fは周波数(Hz)、λは波長(m)、φは位相(rad)です。速度はv=fλ。このデモではfとλを独立に変えるため、一定の媒質を表すものではありません。",
        ],
        question: [
          "f=1 Hz, λ=2 m. Berapa v dalam m/s?",
          "f=1 Hz, λ=2 m. What is v in m/s?",
          "f=1 Hz、λ=2 mのときvは何m/sですか。",
        ],
        answer: "2",
        explanation: ["v=1×2=2 m/s.", "v=1×2=2 m/s.", "v=1×2=2 m/s。"],
        lab: "wave",
      },
      {
        id: "superposition",
        title: [
          "Interferensi dua sumber",
          "Two-source interference",
          "2波源の干渉",
        ],
        body: [
          "Simpangan total adalah jumlah simpangan kedua gelombang: u=A sin(kr₁−ωt)+A sin(kr₂−ωt), dengan k=2π/λ dan ω=2πf. Sumber sefase saling menguatkan jika Δr=nλ dan saling melemahkan jika Δr=(n+½)λ. Warna menunjukkan simpangan sesaat, bukan intensitas. Model mengabaikan redaman dan batas tangki.",
          "Total displacement adds the two waves: u=A sin(kr₁−ωt)+A sin(kr₂−ωt), with k=2π/λ and ω=2πf. In-phase sources reinforce at Δr=nλ and cancel at Δr=(n+½)λ. Colour shows instantaneous displacement, not intensity. The model ignores attenuation and tank boundaries.",
          "変位の合計はu=A sin(kr₁−ωt)+A sin(kr₂−ωt)、k=2π/λ、ω=2πfです。同位相の波源はΔr=nλで強め合い、Δr=(n+½)λで打ち消し合います。色は瞬間の変位であり、強度ではありません。減衰と境界を無視します。",
        ],
        question: [
          "Jika dua simpangan masing-masing 1 m, berapa jumlahnya dalam m?",
          "If each displacement is 1 m, what is their sum in m?",
          "各変位が1 mなら合計は何mですか。",
        ],
        answer: "2",
        explanation: [
          "Prinsip superposisi: 1+1=2.",
          "Superposition: 1+1=2.",
          "重ね合わせ：1+1=2。",
        ],
        lab: "interference",
      },
    ],
  },
  {
    id: "critical",
    cat: "human",
    symbol: "?",
    color: "#587145",
    title: [
      "Logika dan berpikir kritis",
      "Logic and critical thinking",
      "論理と批判的思考",
    ],
    goal: [
      "Bedakan klaim, alasan, dan bukti tanpa menyamakan popularitas dengan kebenaran.",
      "Distinguish claims, reasons, and evidence without equating popularity with truth.",
      "主張、理由、証拠を区別し、人気と真実を混同しないようにします。",
    ],
    modules: [
      {
        id: "reason",
        title: ["Menguji sebuah alasan", "Testing a reason", "理由を検討する"],
        body: [
          "“Semua siswa harus belajar malam karena tiga teman saya lebih fokus malam.” Kesimpulan ini melampaui bukti: tiga orang belum tentu mewakili semua siswa. Tanyakan siapa yang diamati, bagaimana fokus diukur, dan apakah ada penjelasan lain. Argumen yang baik menyebut batas bukti dan dapat direvisi. Validitas penalaran berbeda dari kebenaran premis.",
          "“Every student should study at night because three friends focus better then.” This conclusion exceeds the evidence: three people may not represent everyone. Ask who was observed, how focus was measured, and what other explanations exist. A good argument states evidence limits and allows revision. Logical validity differs from the truth of premises.",
          "「友人3人が夜に集中できるから、全員が夜に勉強すべきだ」という結論は証拠の範囲を超えます。誰を観察し、集中をどう測り、別の説明があるかを問いましょう。良い議論は証拠の限界を示し、修正を受け入れます。推論の妥当性と前提の真偽は別です。",
        ],
        question: [
          "Berapa orang yang menjadi bukti dalam contoh tersebut?",
          "How many people provide evidence in the example?",
          "この例で証拠になっている人は何人ですか。",
        ],
        answer: "3",
        explanation: [
          "Tiga orang; sampel ini tidak cukup untuk klaim universal.",
          "Three people; this sample does not justify a universal claim.",
          "3人です。この標本だけでは普遍的な主張を支えられません。",
        ],
      },
    ],
  },
  {
    id: "history",
    cat: "human",
    symbol: "“",
    color: "#8c685a",
    title: [
      "Sejarah, sumber, dan sudut pandang",
      "History, sources, and perspective",
      "歴史・史料・視点",
    ],
    goal: [
      "Membandingkan sumber dan membedakan laporan dengan tafsiran.",
      "Compare sources and distinguish reports from interpretations.",
      "史料を比較し、報告と解釈を区別します。",
    ],
    modules: [
      {
        id: "sources",
        title: [
          "Membaca jejak masa lalu",
          "Reading traces of the past",
          "過去の痕跡を読む",
        ],
        body: [
          "Contoh fiktif: catatan panitia menyebut rapat desa dimulai pukul 08.00, sedangkan surat seorang warga menyebut ia tiba saat rapat sudah berlangsung. Kedua sumber tidak otomatis bertentangan. Periksa siapa penulisnya, kapan dibuat, tujuan penulisan, dan posisi pengamat. Sumber primer dekat dengan peristiwa, tetapi tetap dapat bias. Cocokkan dengan sumber lain sebelum menyimpulkan.",
          "Fictional example: an organiser records a village meeting starting at 08:00, while a resident’s letter says they arrived after it began. These sources do not automatically conflict. Examine the author, date, purpose, and viewpoint. Primary sources are close to events but can still be biased. Compare other sources before concluding.",
          "架空の例：主催者の記録は村の会合が8時に始まったと述べ、住民の手紙は開始後に到着したと述べます。両者は必ずしも矛盾しません。筆者、作成時期、目的、視点を調べましょう。一次史料にも偏りはあり、結論前に他の史料と比較する必要があります。",
        ],
        question: [
          "Berapa sumber yang dibandingkan dalam contoh?",
          "How many sources are compared in the example?",
          "この例ではいくつの史料を比較していますか。",
        ],
        answer: "2",
        explanation: [
          "Dua: catatan panitia dan surat warga.",
          "Two: the organiser’s record and the resident’s letter.",
          "2つ。主催者の記録と住民の手紙です。",
        ],
      },
    ],
  },
];
