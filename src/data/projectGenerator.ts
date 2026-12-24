export interface ProjectTaskOverride {
  label: string;
  prompt: string;
  example: string;
  prefixes: string[];
}

export interface GeneratedProjectPack {
  seedCode: string;
  problemVariantId: string;
  problemFocusTag: string;
  companyName: string;
  industry: string;
  stakeholderName: string;
  stakeholderRole: string;
  storyTitle: string;
  storyBackground: string;
  businessProblem: string;
  kpiTargets: string[];
  taskOverrides: Record<string, ProjectTaskOverride>;
  rowCount: number;
  columns: string[];
  previewRows: (string | number)[][];
  csvFile: string;
}

/** Deterministic string hash -> 32-bit unsigned seed */
function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Fast deterministic PRNG (Mulberry32) */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick&lt;T&gt;(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function padNum(n: number, width = 4): string {
  return String(n).padStart(width, "0");
}

function csvEscape(v: string | number): string {
  const s = String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}


function shuffleAndEnrichTable(
  rng: () => number,
  columns: string[],
  rows: (string | number)[][],
  extras: { header: string; gen: (r: () => number) => string | number }[]
): { columns: string[]; rows: (string | number)[][] } {
  const idxOrder = columns.map((_, i) => i).slice(1);
  for (let i = idxOrder.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idxOrder[i], idxOrder[j]] = [idxOrder[j], idxOrder[i]];
  }
  const extraCount = 1 + Math.floor(rng() * Math.min(2, extras.length));
  const extraPool = [...extras];
  for (let i = extraPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [extraPool[i], extraPool[j]] = [extraPool[j], extraPool[i]];
  }
  const chosenExtras = extraPool.slice(0, extraCount);
  const finalCols = [columns[0], ...idxOrder.map((i) => columns[i])];
  const insertPos = 1 + Math.floor(rng() * Math.max(1, finalCols.length - 1));
  const outCols = [
    ...finalCols.slice(0, insertPos),
    ...chosenExtras.map((e) => e.header),
    ...finalCols.slice(insertPos),
  ];
  const outRows = rows.map((r) => {
    const reordered = [r[0], ...idxOrder.map((i) => r[i])];
    const exVals = chosenExtras.map((e) => e.gen(rng));
    return [...reordered.slice(0, insertPos), ...exVals, ...reordered.slice(insertPos)];
  });
  return { columns: outCols, rows: outRows };
}

function buildCsv(columns: string[], rows: (string | number)[][]): string {
  const lines = [columns.map(csvEscape).join(",")];
  for (const r of rows) {
    lines.push(r.map(csvEscape).join(","));
  }
  return "\uFEFF" + lines.join("\r\n");
}

const STAKEHOLDER_FIRST = [
  "Arif", "Nadia", "Dimas", "Rina", "Bagas", "Tiara", "Hendra", "Citra",
  "Reza", "Sari", "Fajar", "Maya", "Gilang", "Dewi", "Ilham", "Putri",
  "Bima", "Laras", "Yusuf", "Nisa", "Raka", "Wulan",
] as const;

const STAKEHOLDER_LAST = [
  "Pratama", "Wijaya", "Santoso", "Kusuma", "Setiawan", "Hidayat", "Saputra", "Lestari",
  "Nugroho", "Handayani", "Maulana", "Puspita", "Kurniawan", "Rahmawati", "Gunawan", "Utami",
] as const;

const CITIES = ["Jakarta", "Bandung", "Surabaya", "Medan", "Semarang", "Makassar", "Yogyakarta", "Denpasar"] as const;

function randomPerson(rng: () => number): string {
  return `${pick(rng, STAKEHOLDER_FIRST)} ${pick(rng, STAKEHOLDER_LAST)}`;
}

function randomDate(rng: () => number, year: number, mStart: number, mEnd: number): string {
  const m = randInt(rng, mStart, mEnd);
  const d = randInt(rng, 1, 28);
  return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

interface ProblemArchetype {
  id: string;
  focusTag: string;
  stakeholderRole: string;
  title: (company: string) => string;
  background: (company: string, threshold: number) => string;
  problem: (company: string, threshold: number) => string;
  kpis: (threshold: number) => string[];
  tasks: (threshold: number) => Record<string, ProjectTaskOverride>;
}

const RETAIL_ARCHETYPES: ProblemArchetype[] = [
  {
    id: "RET-DISCOUNT-LEAK",
    focusTag: "Audit Kebocoran Diskon Promo",
    stakeholderRole: "VP Commercial Operations",
    title: (c) => `Audit Kebocoran Diskon Promo — ${c}`,
    background: (c) => `Selama kuartal terakhir, ${c} menjalankan kampanye diskon agresif di beberapa kota besar. Omzet kotor naik tajam, tetapi kas bersih justru tergerus.`,
    problem: (_, t) => `Pesanan berstatus Pending/Cancelled ikut masuk dalam rekap manual dan diskon promo toko mendorong Blended Margin turun di bawah target ${t}%. Manajemen butuh laporan otomatis berbasis rumus untuk menutup kebocoran diskon.`,
    kpis: (t) => [
      `Pisahkan Revenue khusus transaksi berstatus Paid per kota dan kategori.`,
      `Hitung Blended Gross Margin (%) dan tandai kota di bawah target ${t}%.`,
      `Identifikasi 3 SKU dengan rasio diskon terhadap laba kotor paling boros.`,
    ],
    tasks: (t) => ({
      t1: { label: "Lookup Harga & Modal SKU (XLOOKUP / INDEX-MATCH)", prompt: "Tarik harga jual normal (Unit_Price) dan Unit_Cost dari sheet Product_Master ke setiap baris transaksi.", example: "=XLOOKUP(D2,'02_Product_Master'!$A:$A,'02_Product_Master'!$C:$C,\"SKU Hilang\")", prefixes: ["XLOOKUP", "INDEX(", "VLOOKUP"] },
      t2: { label: "Filter Revenue Transaksi Paid Multi-Kriteria", prompt: "Hitung total Revenue bersih khusus transaksi berstatus Paid untuk masing-masing kota dan kategori.", example: "=SUMIFS($K:$K,$C:$C,\"Jakarta\",$J:$J,\"Paid\")", prefixes: ["SUMIFS", "FILTER("] },
      t3: { label: `Flagging Margin di Bawah ${t}%`, prompt: `Beri label otomatis "Bocor" jika Gross Margin % kota < ${t}%, selain itu "Sehat" tanpa error pembagian nol.`, example: `=IFERROR(IF((K2-L2)/K2<${(t / 100).toFixed(2)},"Bocor","Sehat"),"Cek")`, prefixes: ["IF(", "IFERROR("] },
      t4: { label: "Ranking Top 3 SKU Penyumbang Margin", prompt: "Urutkan atau beri peringkat 3 SKU dengan kontribusi Gross Profit terbesar untuk bahan evaluasi promo.", example: "=RANK(L2,$L$2:$L$200)", prefixes: ["RANK", "LARGE(", "SORT("] },
    }),
  },
  {
    id: "RET-RETURN-FRAUD",
    focusTag: "Deteksi Lonjakan Retur & Cancelled",
    stakeholderRole: "Head of Retail Operations",
    title: (c) => `Investigasi Tingkat Retur & Pembatalan — ${c}`,
    background: (c) => `Cabang regional ${c} melaporkan lonjakan transaksi batal dan pending yang tidak wajar menjelang akhir kuartal.`,
    problem: (_, t) => `Tingkat pembatalan pesanan (Cancelled/Pending) melampaui batas toleransi ${t}%. Tim operasional harus mengetahui kota, kategori produk, dan SKU mana yang menjadi sumber masalah utama.`,
    kpis: (t) => [
      `Hitung jumlah transaksi Cancelled & Pending per kota menggunakan COUNTIFS.`,
      `Tentukan persentase tingkat gagal bayar (%) dan tandai cabang > ${t}%.`,
      `Estimasi nilai potensi omzet yang hilang (Lost Revenue) per kategori produk.`,
    ],
    tasks: (t) => ({
      t1: { label: "Hitung Volume Transaksi per Status & Kota", prompt: "Rekap jumlah transaksi berstatus Cancelled atau Pending untuk setiap cabang kota.", example: "=COUNTIFS($C:$C,\"Bandung\",$J:$J,\"Cancelled\")", prefixes: ["COUNTIFS", "COUNTIF"] },
      t2: { label: "Hitung Nilai Lost Revenue Otomatis", prompt: "Jumlahkan total potensi omzet dari semua transaksi yang berstatus Pending atau Cancelled.", example: "=SUMIFS($K:$K,$J:$J,\"Cancelled\")+SUMIFS($K:$K,$J:$J,\"Pending\")", prefixes: ["SUMIFS", "SUMIF"] },
      t3: { label: `Flagging Cabang Kritis (> ${t}%)`, prompt: `Buat rumus rasio pembatalan dan beri status "Investigasi" jika melewati ${t}%.`, example: `=IFERROR(IF(C2/B2>${(t / 100).toFixed(2)},"Investigasi","Normal"),"0%")`, prefixes: ["IFERROR", "IF("] },
      t4: { label: "Lookup Nama Produk dari Kode SKU Bermasalah", prompt: "Tarik deskripsi lengkap produk untuk SKU dengan tingkat pembatalan tertinggi.", example: "=INDEX('02_Product_Master'!$B:$B,MATCH(D2,'02_Product_Master'!$A:$A,0))", prefixes: ["XLOOKUP", "INDEX(", "VLOOKUP"] },
    }),
  },
  {
    id: "RET-STORE-BENCHMARK",
    focusTag: "Benchmark Produktivitas Cabang",
    stakeholderRole: "Regional Sales Director",
    title: (c) => `Benchmark Performa & Basket Size Cabang — ${c}`,
    background: (c) => `Direksi ${c} akan menutup 1 cabang berkinerja terendah dan meniru strategi dari 2 cabang terbaik untuk ekspansi tahun depan.`,
    problem: (_, t) => `Belum ada perbandingan objektif rata-rata nilai transaksi (Average Order Value / AOV) dan volume unit per cabang. Cabang dengan efisiensi di bawah indeks ${t}% harus segera diidentifikasi.`,
    kpis: (t) => [
      `Hitung Average Order Value (AOV) khusus transaksi Paid per kota.`,
      `Bandingkan kontribusi (%) tiap kota terhadap total omzet nasional.`,
      `Klasifikasikan cabang ke Tier "A / B / C" berdasarkan threshold ${t}% rata-rata.`,
    ],
    tasks: (t) => ({
      t1: { label: "Hitung Average Order Value (AOV) Paid", prompt: "Gunakan rumus rata-rata bersyarat agar pesanan batal tidak menurunkan AOV.", example: "=AVERAGEIFS($K:$K,$C:$C,\"Surabaya\",$J:$J,\"Paid\")", prefixes: ["AVERAGEIFS", "AVERAGEIF"] },
      t2: { label: "Hitung Kontribusi Revenue (%) per Kota", prompt: "Bagi total omzet Paid kota dengan total keseluruhan secara aman dengan referensi absolut.", example: "=IFERROR(SUMIFS($K:$K,$C:$C,A2,$J:$J,\"Paid\")/SUMIFS($K:$K,$J:$J,\"Paid\"),0)", prefixes: ["SUMIFS", "SUM("] },
      t3: { label: `Klasifikasi Tier Cabang (Target ${t}%)`, prompt: "Gunakan IF bersarang untuk mengelompokkan cabang ke Tier A (Atas), B (Menengah), atau C (Evaluasi).", example: `=IF(C2>=${t}000,"Tier A",IF(C2>=${Math.round(t * 0.7)}000,"Tier B","Tier C"))`, prefixes: ["IF(", "IFS("] },
      t4: { label: "Tarik Kategori Produk Terlaris", prompt: "Gunakan MAXIFS atau XLOOKUP/INDEX-MATCH untuk menemukan kategori dengan nilai transaksi tertinggi.", example: "=MAXIFS($K:$K,$C:$C,A2,$J:$J,\"Paid\")", prefixes: ["MAXIFS", "XLOOKUP", "INDEX(", "MAX("] },
    }),
  },
  {
    id: "RET-CATEGORY-MIX",
    focusTag: "Optimasi Bauran Kategori Produk",
    stakeholderRole: "Category Manager",
    title: (c) => `Optimasi Product Mix & Laba per Kategori — ${c}`,
    background: (c) => `${c} ingin merapikan ruang rak toko karena kategori tertentu memakan biaya simpan besar tetapi kontribusi labanya kecil.`,
    problem: (_, t) => `Distribusi penjualan antara Beverage, Snack, Dairy, Pantry, dan Home Care timpang. Kategori yang kontribusi Gross Profit-nya di bawah ${t}% perlu strategi bundling atau rotasi rak.`,
    kpis: (t) => [
      `Hitung total unit terjual (Qty) dan Gross Profit per kategori produk.`,
      `Bandingkan margin per unit antar kategori untuk menentukan prioritas rak.`,
      `Tandai kategori dengan porsi laba < ${t}% sebagai kandidat Bundling.`,
    ],
    tasks: (t) => ({
      t1: { label: "Lookup Kategori & Harga dari Master", prompt: "Pastikan seluruh transaksi memetakan SKU ke kategori resminya secara dinamis.", example: "=XLOOKUP(D2,'02_Product_Master'!$A:$A,'02_Product_Master'!$D:$D,\"Lainnya\")", prefixes: ["XLOOKUP", "INDEX(", "VLOOKUP"] },
      t2: { label: "Rekap Unit & Laba Kotor per Kategori", prompt: "Jumlahkan Qty dan Gross Profit untuk masing-masing kategori khusus status Paid.", example: "=SUMIFS($G:$G,$F:$F,\"Snack\",$J:$J,\"Paid\")", prefixes: ["SUMIFS", "SUMIF"] },
      t3: { label: `Keputusan Rak (< ${t}% → Bundling)`, prompt: "Beri rekomendasi otomatis berdasarkan persentase kontribusi laba kategori.", example: `=IF(D2<${(t / 100).toFixed(2)},"Bundling","Prioritas Rak")`, prefixes: ["IF(", "IFS("] },
      t4: { label: "Ringkas Rata-rata Margin per Transaksi", prompt: "Gunakan AVERAGEIFS untuk membandingkan profitabilitas per order tiap kategori.", example: "=AVERAGEIFS($L:$L,$F:$F,\"Beverage\",$J:$J,\"Paid\")", prefixes: ["AVERAGEIFS", "AVERAGEIF", "IFERROR"] },
    }),
  },
];

const HR_ARCHETYPES: ProblemArchetype[] = [
  {
    id: "HR-OT-SPIKE",
    focusTag: "Audit Pembengkakan Biaya Lembur",
    stakeholderRole: "HR Operations Lead",
    title: (c) => `Audit Pembengkakan Lembur — ${c}`,
    background: (c) => `Data mesin absensi dari seluruh unit ${c} baru digabung ke satu file mentah dengan spasi berlebih dan huruf kapital acak.`,
    problem: (_, t) => `Biaya lembur bulan ini membengkak ${t}% melampaui anggaran. Manajemen membutuhkan daftar divisi penyumbang lembur terbesar setelah nama divisi dibersihkan otomatis.`,
    kpis: (t) => [
      `Bersihkan penulisan divisi (TRIM + PROPER) tanpa edit manual.`,
      `Hitung total jam lembur dan biaya lembur per divisi.`,
      `Tandai karyawan dengan jam lembur ekstrem (> ${Math.max(12, t)} jam) untuk audit HR.`,
    ],
    tasks: () => ({
      t1: { label: "Standarisasi Teks Divisi (TRIM + PROPER)", prompt: "Rapikan spasi liar dan huruf besar-kecil pada kolom Department.", example: "=PROPER(TRIM(C2))", prefixes: ["TRIM(", "PROPER("] },
      t2: { label: "Hitung Total Jam Lembur per Divisi", prompt: "Gunakan SUMIFS untuk menjumlahkan OT_Hours berdasarkan divisi bersih.", example: "=SUMIFS($F:$F,$C:$C,\"Finance\")", prefixes: ["SUMIFS", "SUMIF"] },
      t3: { label: "Audit Keterlambatan Karyawan", prompt: "Hitung berapa kali status atau menit keterlambatan melewati batas wajar.", example: "=COUNTIFS($C:$C,\"Operations\",$E:$E,\">15\")", prefixes: ["COUNTIFS", "COUNTIF"] },
      t4: { label: "Flagging Lembur Berlebih (IF)", prompt: "Tandai baris yang memerlukan persetujuan manajer HR karena melebihi batas jam.", example: "=IF(F2>10,\"Perlu Approval\",\"Normal\")", prefixes: ["IF(", "IFS("] },
    }),
  },
  {
    id: "HR-LATE-PATTERN",
    focusTag: "Pola Keterlambatan per Shift",
    stakeholderRole: "Plant HR Manager",
    title: (c) => `Analisis Pola Keterlambatan Shift — ${c}`,
    background: (c) => `Produktivitas lini pagi ${c} menurun akibat tingginya angka keterlambatan di beberapa divisi operasional.`,
    problem: (_, t) => `Lebih dari ${t}% log absensi mencatat keterlambatan > 15 menit. Perusahaan butuh identifikasi divisi dan tanggal puncak keterlambatan agar jadwal shift bisa diperbaiki.`,
    kpis: (t) => [
      `Hitung frekuensi karyawan terlambat > 15 menit per divisi.`,
      `Cari rata-rata menit keterlambatan per karyawan per departemen.`,
      `Tandai divisi dengan rasio keterlambatan > ${t}% untuk program coaching.`,
    ],
    tasks: (t) => ({
      t1: { label: "Normalisasi Nama Departemen", prompt: "Gabungkan fungsi pembersih teks agar rekap per departemen akurat.", example: "=UPPER(TRIM(C2))", prefixes: ["TRIM(", "PROPER(", "UPPER("] },
      t2: { label: "Hitung Rata-rata Menit Terlambat", prompt: "Gunakan AVERAGEIFS untuk melihat rata-rata keterlambatan tiap divisi.", example: "=AVERAGEIFS($E:$E,$C:$C,\"Logistics\",$E:$E,\">0\")", prefixes: ["AVERAGEIFS", "AVERAGEIF"] },
      t3: { label: "Hitung Kejadian Keterlambatan Berat", prompt: "Hitung berapa baris yang memiliki menit terlambat > 15 menit per divisi.", example: "=COUNTIFS($C:$C,\"Logistics\",$E:$E,\">15\")", prefixes: ["COUNTIFS", "COUNTIF"] },
      t4: { label: `Status Evaluasi Divisi (> ${t}%)`, prompt: `Buat label "Coaching" jika persentase keterlambatan melampaui ${t}%.`, example: `=IFERROR(IF(D2>${(t / 100).toFixed(2)},"Coaching","Baik"),"N/A")`, prefixes: ["IFERROR", "IF("] },
    }),
  },
  {
    id: "HR-PAYROLL-ERROR",
    focusTag: "Validasi Integritas Data Payroll",
    stakeholderRole: "Payroll & Compensation Lead",
    title: (c) => `Validasi Anomali Data Absensi & Payroll — ${c}`,
    background: (c) => `Sebelum slip gaji bulan ini diterbitkan, tim payroll ${c} menemukan perbedaan jumlah baris antara log absensi dan daftar karyawan aktif.`,
    problem: (_, t) => `Diperkirakan ${t}% entri log mengandung kesalahan ketik departemen atau jam lembur anomali. Salah input berisiko menimbulkan selisih pembayaran gaji jutaan rupiah.`,
    kpis: (t) => [
      `Bersihkan seluruh kolom teks kunci untuk pencocokan payroll.`,
      `Deteksi duplikasi atau karyawan dengan jam lembur > 4 jam/hari.`,
      `Buat ringkasan estimasi kompensasi lembur dan cadangan revisi ${t}%.`,
    ],
    tasks: () => ({
      t1: { label: "Bersihkan Kode & Nama Divisi", prompt: "Gunakan TRIM/CLEAN/PROPER untuk menghapus spasi tersembunyi.", example: "=TRIM(CLEAN(C2))", prefixes: ["TRIM(", "CLEAN(", "PROPER("] },
      t2: { label: "Deteksi Entri Ganda / Anomali", prompt: "Gunakan COUNTIFS untuk memeriksa kombinasi ID Karyawan dan Tanggal.", example: "=COUNTIFS($A:$A,A2,$B:$B,B2)", prefixes: ["COUNTIFS", "COUNTIF"] },
      t3: { label: "Hitung Estimasi Biaya Lembur", prompt: "Kalikan total jam lembur yang valid dengan tarif per jam tanpa error.", example: "=IFERROR(SUMIFS($F:$F,$G:$G,\"Present\")*45000,0)", prefixes: ["SUMIFS", "IFERROR", "SUM("] },
      t4: { label: "Flagging Status Verifikasi", prompt: "Tandai otomatis baris yang lolos audit vs butuh pengecekan ulang manual.", example: "=IF(OR(F2>4,E2>30),\"Cek Manual\",\"Valid\")", prefixes: ["IF(", "OR(", "AND("] },
    }),
  },
  {
    id: "HR-ABSENT-RISK",
    focusTag: "Risiko Ketidakhadiran & Turnover",
    stakeholderRole: "People Analytics Lead",
    title: (c) => `Pemetaan Risiko Absensi & Burnout — ${c}`,
    background: (c) => `Survei internal ${c} menunjukkan sinyal kelelahan kerja di beberapa tim dengan jam lembur tinggi namun tingkat kehadiran rendah.`,
    problem: (_, t) => `Divisi yang memiliki tingkat lembur tinggi sekaligus absensi > ${t}% berisiko mengalami burnout dan turnover kuartal depan.`,
    kpis: (t) => [
      `Bandingkan total jam lembur vs frekuensi izin/absen per divisi.`,
      `Identifikasi karyawan dengan beban kerja di atas rata-rata perusahaan.`,
      `Tandai tim yang melampaui ambang risiko absensi ${t}%.`,
    ],
    tasks: (t) => ({
      t1: { label: "Standarisasi Kategori Departemen", prompt: "Rapikan ejaan departemen agar agregasi lintas tim tidak terpecah.", example: "=PROPER(TRIM(C2))", prefixes: ["TRIM(", "PROPER("] },
      t2: { label: "Hitung Rasio Ketidakhadiran", prompt: "Gunakan COUNTIFS untuk menghitung baris non-hadir dibagi total baris divisi.", example: "=IFERROR(COUNTIFS($C:$C,A2,$G:$G,\"<>Present\")/COUNTIF($C:$C,A2),0)", prefixes: ["COUNTIFS", "COUNTIF", "IFERROR"] },
      t3: { label: "Bandingkan Rata-rata Jam Lembur", prompt: "Gunakan AVERAGEIFS untuk melihat intensitas lembur per departemen.", example: "=AVERAGEIFS($F:$F,$C:$C,A2)", prefixes: ["AVERAGEIFS", "AVERAGEIF", "AVERAGE("] },
      t4: { label: `Early Warning Burnout (> ${t}%)`, prompt: "Gunakan IF + AND untuk menandai divisi yang butuh penambahan personel.", example: `=IF(AND(B2>${(t / 100).toFixed(2)},C2>8),"Risiko Tinggi","Terkendali")`, prefixes: ["IF(", "AND("] },
    }),
  },
];

const INV_ARCHETYPES: ProblemArchetype[] = [
  {
    id: "INV-STOCKOUT",
    focusTag: "Pencegahan Stockout Fast-Moving",
    stakeholderRole: "Supply Chain Manager",
    title: (c) => `Sistem Alert Reorder Fast-Moving — ${c}`,
    background: (c) => `Dalam 2 bulan terakhir, ${c} kehilangan kontrak pelanggan besar akibat barang fast-moving kehabisan stok tanpa peringatan dini.`,
    problem: (_, t) => `Stok multi-gudang dipantau terpisah sehingga buffer di bawah ${t} hari pemakaian sering terlambat dipesan ulang. Tim pengadaan butuh sistem Reorder Alert otomatis.`,
    kpis: (t) => [
      `Hitung Closing Stock akurat untuk setiap SKU di tiap gudang.`,
      `Tentukan status Kritis (≤ Safety Stock) vs Aman secara otomatis.`,
      `Hitung estimasi kuantitas pembelian ulang (Suggested Order Qty) untuk buffer ${t} hari.`,
    ],
    tasks: () => ({
      t1: { label: "Lookup Safety Stock & Lead Time", prompt: "Ambil nilai Safety Stock dari tabel SKU Master untuk setiap baris gudang.", example: "=XLOOKUP(A2,'02_SKU_Master'!$A:$A,'02_SKU_Master'!$D:$D,0)", prefixes: ["XLOOKUP", "INDEX(", "VLOOKUP"] },
      t2: { label: "Hitung Closing Stock per SKU", prompt: "Gunakan rumus saldo akhir (Opening + Stock_In - Stock_Out) secara bersih.", example: "=C2+D2-E2", prefixes: ["+", "-", "SUM("] },
      t3: { label: "Status Peringatan Reorder (IF)", prompt: "Tandai SKU sebagai \"REORDER\" jika Closing Stock <= Safety Stock.", example: "=IF(F2<=G2,\"REORDER\",\"AMAN\")", prefixes: ["IF(", "IFS("] },
      t4: { label: "Hitung Suggested Order Quantity", prompt: "Pastikan tidak ada angka minus saat menyarankan jumlah order baru.", example: "=MAX(0,(G2*2)-F2)", prefixes: ["MAX(", "IF("] },
    }),
  },
  {
    id: "INV-OVERSTOCK",
    focusTag: "Identifikasi Overstock & Dead Stock",
    stakeholderRole: "Inventory Controller",
    title: (c) => `Audit Overstock & Modal Mengendap — ${c}`,
    background: (c) => `Biaya sewa gudang ${c} melonjak karena penumpukan stok yang perputarannya lambat di gudang regional.`,
    problem: (_, t) => `Nilai persediaan berlebih diperkirakan mengikat ${t}% modal kerja perusahaan. Manajemen perlu daftar SKU slow-moving untuk program cuci gudang.`,
    kpis: (t) => [
      `Hitung rasio perputaran stok (Stock Out ÷ Opening Stock) per SKU.`,
      `Identifikasi SKU yang nilai stok akhirnya melampaui ${t}% batas kapasitas.`,
      `Buat prioritas likuidasi berdasarkan nilai modal mengendap terbesar.`,
    ],
    tasks: () => ({
      t1: { label: "Hitung Stock Turnover Ratio", prompt: "Bagi barang keluar dengan rata-rata stok secara aman menggunakan IFERROR.", example: "=IFERROR(E2/((C2+F2)/2),0)", prefixes: ["IFERROR", "/"] },
      t2: { label: "Deteksi Overstock (IF)", prompt: "Tandai SKU sebagai \"Overstock\" jika stok akhir > 2.5x Safety Stock.", example: "=IF(F2>G2*2.5,\"Overstock\",\"Normal\")", prefixes: ["IF(", "IFS("] },
      t3: { label: "Agregasi Stok per Gudang", prompt: "Hitung total unit mengendap per lokasi gudang menggunakan SUMIFS.", example: "=SUMIFS($F:$F,$B:$B,\"Gudang-A\")", prefixes: ["SUMIFS", "SUMIF"] },
      t4: { label: "Ranking SKU Prioritas Cuci Gudang", prompt: "Beri peringkat SKU berdasarkan jumlah kelebihan stok tertinggi.", example: "=RANK(H2,$H$2:$H$100)", prefixes: ["RANK", "LARGE(", "SORT("] },
    }),
  },
  {
    id: "INV-WH-REBALANCE",
    focusTag: "Rebalancing Stok Antar Gudang",
    stakeholderRole: "Distribution Operations Lead",
    title: (c) => `Rencana Transfer Stok Antar Gudang — ${c}`,
    background: (c) => `Gudang pusat ${c} sering kekurangan barang sementara gudang cabang justru kelebihan stok untuk SKU yang sama.`,
    problem: (_, t) => `Tanpa transfer internal, perusahaan terpaksa membeli stok baru meski ${t}% kebutuhan sebenarnya tersedia di gudang lain.`,
    kpis: (t) => [
      `Hitung selisih stok terhadap Safety Stock di setiap gudang.`,
      `Identifikasi gudang pengirim (Surplus) dan penerima (Defisit).`,
      `Targetkan penghematan pembelian darurat minimal ${t}% lewat transfer internal.`,
    ],
    tasks: () => ({
      t1: { label: "Hitung Selisih Stok (Surplus/Defisit)", prompt: "Kurangkan Closing Stock dengan Safety Stock untuk tiap pasangan Gudang-SKU.", example: "=F2-G2", prefixes: ["-", "SUM("] },
      t2: { label: "Cek Total Surplus per SKU Lintas Gudang", prompt: "Gunakan SUMIFS untuk menjumlahkan stok SKU tersebut di seluruh jaringan gudang.", example: "=SUMIFS($F:$F,$A:$A,A2)", prefixes: ["SUMIFS", "SUMIF"] },
      t3: { label: "Klasifikasi Peran Gudang", prompt: "Tandai baris sebagai \"Pengirim\", \"Penerima\", atau \"Seimbang\".", example: "=IF(H2<0,\"Penerima\",IF(H2>20,\"Pengirim\",\"Seimbang\"))", prefixes: ["IF(", "IFS("] },
      t4: { label: "Hitung Jumlah SKU Butuh Transfer", prompt: "Hitung berapa banyak baris yang masuk kategori \"Penerima\".", example: "=COUNTIF($I:$I,\"Penerima\")", prefixes: ["COUNTIF", "COUNTIFS"] },
    }),
  },
  {
    id: "INV-LEADTIME-RISK",
    focusTag: "Buffer Lead Time & Risiko Pemasok",
    stakeholderRole: "Procurement Director",
    title: (c) => `Evaluasi Risiko Lead Time & Reorder Point — ${c}`,
    background: (c) => `Keterlambatan pengiriman pemasok bahan baku mulai mengganggu jadwal produksi ${c}.`,
    problem: (_, t) => `Lead time pemasok bervariasi sehingga ${t}% SKU memerlukan revisi titik pemesanan ulang (Reorder Point) berbasis permintaan harian.`,
    kpis: (t) => [
      `Hitung rata-rata pemakaian harian (Daily Usage) tiap SKU.`,
      `Tentukan Days of Supply (berapa hari stok mampu bertahan).`,
      `Tandai SKU yang Days of Supply-nya < ${t} hari sebagai prioritas PO.`,
    ],
    tasks: (t) => ({
      t1: { label: "Hitung Days of Supply Aman", prompt: "Bagi Closing Stock dengan estimasi pemakaian harian menggunakan IFERROR.", example: "=IFERROR(F2/(E2/30),999)", prefixes: ["IFERROR", "/"] },
      t2: { label: "Lookup Informasi Supplier / SKU", prompt: "Tarik detail nama barang & standar safety stock dari master.", example: "=INDEX('02_SKU_Master'!$B:$B,MATCH(A2,'02_SKU_Master'!$A:$A,0))", prefixes: ["XLOOKUP", "INDEX(", "VLOOKUP"] },
      t3: { label: `Alert Prioritas PO (< ${t} Hari)`, prompt: "Beri label \"PO Segera\" jika stok bertahan kurang dari ambang hari.", example: `=IF(I2<${t},"PO Segera","Aman")`, prefixes: ["IF(", "IFS("] },
      t4: { label: "Total Unit Kritis per Kategori", prompt: "Jumlahkan defisit stok khusus untuk SKU yang butuh PO segera.", example: "=SUMIFS($H:$H,$J:$J,\"PO Segera\")", prefixes: ["SUMIFS", "SUMIF"] },
    }),
  },
];

const FREIGHT_ARCHETYPES: ProblemArchetype[] = [
  {
    id: "FRT-SLA-PENALTY",
    focusTag: "Audit Penalti Keterlambatan SLA",
    stakeholderRole: "Regional Logistics Director",
    title: (c) => `Audit Penalti Keterlambatan SLA — ${c}`,
    background: (c) => `Klien korporat farmasi & ritel menuntut ketepatan waktu ketat dari ${c}. Penalti SLA mulai memakan margin operasional.`,
    problem: (_, t) => `Tingkat pengiriman tepat waktu (On-Time Rate) turun di bawah ${t}%. Manajemen belum tahu rute dan layanan mana yang paling sering memicu penalti.`,
    kpis: (t) => [
      `Lookup tarif rute 2 dimensi (Origin × Destination) menggunakan INDEX/MATCH.`,
      `Hitung On-Time Delivery % dan tandai rute di bawah SLA ${t}%.`,
      `Rekap total penalti keterlambatan per jenis layanan (Express/Reguler/Cold-Chain).`,
    ],
    tasks: (t) => ({
      t1: { label: "Two-Way Lookup Tarif (Origin × Dest)", prompt: "Tarik tarif dasar dari matriks 2 dimensi menggunakan INDEX + MATCH ganda.", example: "=INDEX($B$2:$F$6,MATCH(B2,$A$2:$A$6,0),MATCH(C2,$B$1:$F$1,0))", prefixes: ["INDEX(", "MATCH(", "XLOOKUP"] },
      t2: { label: "Ekstrak Kode Layanan Dinamis", prompt: "Pisahkan kode kategori layanan dari string Service_Code (misal EXP/REG).", example: "=MID(D2,FIND(\"-\",D2)+1,3)", prefixes: ["MID(", "LEFT(", "RIGHT(", "TEXTSPLIT"] },
      t3: { label: `Hitung On-Time % vs Target ${t}%`, prompt: "Bandingkan jumlah pengiriman tepat waktu (Delay <= 0) terhadap target SLA.", example: `=IFERROR(IF(COUNTIFS($E:$E,"<=0")/COUNTA($E:$E)<${(t / 100).toFixed(2)},"Di Bawah SLA","Sesuai"),0)`, prefixes: ["IFERROR", "COUNTIFS", "IF("] },
      t4: { label: "Total Penalti per Rute", prompt: "Gunakan SUMIFS untuk mengagregasi beban penalti keterlambatan per rute.", example: "=SUMIFS($H:$H,$B:$B,\"Jakarta\",$E:$E,\">0\")", prefixes: ["SUMIFS", "SUMIF"] },
    }),
  },
  {
    id: "FRT-ROUTE-MARGIN",
    focusTag: "Profitabilitas Rute Lintas Pulau",
    stakeholderRole: "Commercial Freight Head",
    title: (c) => `Analisis Profitabilitas Rute & Armada — ${c}`,
    background: (c) => `Kenaikan biaya bahan bakar membuat beberapa rute pengiriman jarak jauh ${c} diam-diam merugi.`,
    problem: (_, t) => `Beberapa rute mencatat kontribusi margin di bawah ${t}%. Tim komersial harus memutuskan rute mana yang wajib naik tarif atau dialihkan ke mitra pihak ketiga.`,
    kpis: (t) => [
      `Bandingkan Revenue pengiriman terhadap biaya operasional + penalti.`,
      `Hitung Net Margin (%) per pasangan kota Origin-Destination.`,
      `Identifikasi rute dengan margin < ${t}% sebagai kandidat repricing.`,
    ],
    tasks: (t) => ({
      t1: { label: "Two-Way Rate Lookup Matriks Rute", prompt: "Gunakan INDEX/MATCH dua arah untuk mencocokkan tarif resmi rute.", example: "=INDEX(RateMatrix,MATCH(Origin,Rows,0),MATCH(Dest,Cols,0))", prefixes: ["INDEX(", "MATCH(", "XLOOKUP"] },
      t2: { label: "Parsing Kode Layanan & Tier", prompt: "Ambil tipe layanan dari kode pengiriman dengan fungsi teks.", example: "=LEFT(D2,7)", prefixes: ["LEFT(", "MID(", "RIGHT("] },
      t3: { label: `Flagging Margin Rute (< ${t}%)`, prompt: "Tandai rute yang tidak menguntungkan untuk segera ditinjau harganya.", example: `=IFERROR(IF((F2-G2)/F2<${(t / 100).toFixed(2)},"Repricing","Profit"),0)`, prefixes: ["IFERROR", "IF("] },
      t4: { label: "Agregasi Margin per Layanan", prompt: "Jumlahkan laba bersih pengiriman per kategori layanan.", example: "=SUMIFS($I:$I,$D:$D,\"*EXP*\")", prefixes: ["SUMIFS", "SUMIF"] },
    }),
  },
  {
    id: "FRT-COLDCHAIN-AUDIT",
    focusTag: "Risiko Keterlambatan Cold-Chain",
    stakeholderRole: "Quality & Compliance Logistics Lead",
    title: (c) => `Audit Risiko Keterlambatan Cold-Chain — ${c}`,
    background: (c) => `Muatan sensitif suhu milik klien kesehatan ${c} memiliki batas keterlambatan sangat tipis sebelum klaim kerusakan aktif.`,
    problem: (_, t) => `Rute dengan rata-rata delay di atas ${t} jam berpotensi menimbulkan klaim asuransi besar. Diperlukan pemetaan risiko cepat sebelum kontrak diperpanjang.`,
    kpis: (t) => [
      `Pisahkan pengiriman kategori sensitif (Cold/Express) dari Reguler.`,
      `Hitung rata-rata jam keterlambatan per rute.`,
      `Tandai rute berisiko tinggi (Delay rata-rata > ${t} jam).`,
    ],
    tasks: (t) => ({
      t1: { label: "Identifikasi Layanan dari Kode", prompt: "Gunakan rumus teks untuk membedakan muatan Express/Cold vs Reguler.", example: "=IF(ISNUMBER(SEARCH(\"EXP\",D2)),\"Prioritas\",\"Reguler\")", prefixes: ["MID(", "SEARCH(", "FIND(", "LEFT("] },
      t2: { label: "Lookup Tarif Asuransi Rute 2D", prompt: "Ambil parameter rute dari tabel matriks dua dimensi.", example: "=INDEX($B$2:$E$6,MATCH(B2,$A$2:$A$6,0),MATCH(C2,$B$1:$E$1,0))", prefixes: ["INDEX(", "MATCH(", "XLOOKUP"] },
      t3: { label: "Hitung Rata-rata Delay per Rute", prompt: "Gunakan AVERAGEIFS khusus pengiriman yang mengalami keterlambatan.", example: "=AVERAGEIFS($E:$E,$B:$B,A2,$E:$E,\">0\")", prefixes: ["AVERAGEIFS", "AVERAGEIF"] },
      t4: { label: `Klasifikasi Risiko (> ${t} Jam)`, prompt: "Beri label \"Kritis\" bila delay melewati ambang batas toleransi.", example: `=IF(F2>${t},"Kritis","Aman")`, prefixes: ["IF(", "IFS("] },
    }),
  },
  {
    id: "FRT-VENDOR-COST",
    focusTag: "Efisiensi Biaya & Rasio Klaim",
    stakeholderRole: "VP Supply Chain Finance",
    title: (c) => `Evaluasi Efisiensi Biaya per Pengiriman — ${c}`,
    background: (c) => `CFO ${c} meminta pemisahan biaya dasar logistik dan biaya tambahan akibat keterlambatan operasional.`,
    problem: (_, t) => `Beban penalti dan biaya tak terduga menyerap hingga ${t}% anggaran pengiriman bulanan. Rute paling boros harus diurutkan dengan cepat.`,
    kpis: (t) => [
      `Ambil tarif dasar standar untuk setiap pengiriman dengan Two-Way Lookup.`,
      `Hitung selisih biaya aktual vs tarif standar per layanan.`,
      `Tandai rute dengan deviasi biaya > ${t}% untuk renegosiasi kontrak.`,
    ],
    tasks: (t) => ({
      t1: { label: "Two-Way Lookup Tarif Standar", prompt: "Cocokkan kota asal dan tujuan pada matriks tarif resmi.", example: "=INDEX(Matrix,MATCH(B2,Origins,0),MATCH(C2,Dests,0))", prefixes: ["INDEX(", "MATCH(", "XLOOKUP"] },
      t2: { label: "Ekstrak Kode Layanan / Cabang", prompt: "Pisahkan segmen kode pengiriman untuk pengelompokan biaya.", example: "=MID(D2,9,3)", prefixes: ["MID(", "LEFT(", "RIGHT("] },
      t3: { label: "Hitung % Deviasi Biaya", prompt: "Bandingkan penalti & biaya aktual terhadap tarif standar tanpa #DIV/0!.", example: "=IFERROR((G2-F2)/F2,0)", prefixes: ["IFERROR", "/"] },
      t4: { label: `Alert Renegosiasi (> ${t}%)`, prompt: "Gunakan logika IF untuk memilih rute yang wajib direnegosiasi.", example: `=IF(H2>${(t / 100).toFixed(2)},"Renegosiasi","Sesuai Budget")`, prefixes: ["IF(", "IFS("] },
    }),
  },
];

const SAAS_ARCHETYPES: ProblemArchetype[] = [
  {
    id: "SAAS-NRR-BRIDGE",
    focusTag: "MRR Bridge & Net Revenue Retention",
    stakeholderRole: "Head of Finance & Growth",
    title: (c) => `Audit MRR Bridge & NRR Board Pack — ${c}`,
    background: (c) => `Menjelang putaran pendanaan berikutnya, investor meminta ${c} menyajikan Net Revenue Retention (NRR) yang bersih.`,
    problem: (_, t) => `Data langganan bercampur antara akun Trial, Expansion, Contraction, dan Churned. Board menargetkan NRR minimal ${t}% tanpa distorsi akun nol rupiah.`,
    kpis: (t) => [
      `Pisahkan pergerakan MRR: New, Expansion, Contraction, dan Churn.`,
      `Hitung NRR (%) dan bandingkan terhadap benchmark investor ${t}%.`,
      `Filter akun aktif agar perhitungan ARPU tidak terdistorsi akun Trial.`,
    ],
    tasks: (t) => ({
      t1: { label: "Klasifikasi Pergerakan MRR (IF)", prompt: "Tentukan status tiap pelanggan: New, Expansion, Contraction, Churn, atau Retained.", example: "=IF(D2=0,\"New\",IF(E2=0,\"Churn\",IF(E2>D2,\"Expansion\",\"Contraction\")))", prefixes: ["IF(", "IFS("] },
      t2: { label: "Hitung Total Expansion & Churn MRR", prompt: "Gunakan SUMIFS untuk merangkum perubahan MRR per kategori pergerakan.", example: "=SUMIFS($F:$F,$G:$G,\"Expansion\")", prefixes: ["SUMIFS", "SUMIF"] },
      t3: { label: `Evaluasi NRR vs Target ${t}%`, prompt: "Hitung NRR (%) secara aman dan bandingkan terhadap ekspektasi investor.", example: `=IFERROR((SUM(E:E)-SUMIFS(E:E,D:D,0))/SUM(D:D),0)`, prefixes: ["IFERROR", "SUM(", "SUMIFS"] },
      t4: { label: "Hitung ARPU Bersih (Tanpa Trial)", prompt: "Gunakan AVERAGEIFS agar akun MRR = 0 tidak menarik turun ARPU.", example: "=AVERAGEIFS($E:$E,$E:$E,\">0\")", prefixes: ["AVERAGEIFS", "AVERAGEIF"] },
    }),
  },
  {
    id: "SAAS-CHURN-COHORT",
    focusTag: "Deteksi Risiko Churn per Cohort",
    stakeholderRole: "VP Customer Success",
    title: (c) => `Retensi Cohort & Risiko Logo Churn — ${c}`,
    background: (c) => `Tim Customer Success ${c} mencatat kenaikan pembatalan langganan pada cohort 3 bulan terakhir.`,
    problem: (_, t) => `Logo churn pada paket tertentu melampaui ${t}%. Perusahaan butuh matriks cohort sederhana untuk melihat bulan ke berapa pelanggan paling banyak berhenti.`,
    kpis: (t) => [
      `Hitung jumlah pelanggan aktif vs churn per Cohort_Month.`,
      `Tentukan Churn Rate (%) dan tandai cohort > ${t}%.`,
      `Identifikasi paket (Starter/Pro/Enterprise) paling rentan churn.`,
    ],
    tasks: (t) => ({
      t1: { label: "Label Status Retensi Pelanggan", prompt: "Buat flag Churn vs Active berdasarkan MRR bulan lalu dan bulan ini.", example: "=IF(AND(D2>0,E2=0),\"Churned\",\"Active\")", prefixes: ["IF(", "AND("] },
      t2: { label: "Hitung Logo Churn per Cohort", prompt: "Gunakan COUNTIFS untuk menghitung akun yang berhenti di tiap bulan cohort.", example: "=COUNTIFS($B:$B,G2,$F:$F,\"Churned\")", prefixes: ["COUNTIFS", "COUNTIF"] },
      t3: { label: `Flagging Cohort Kritis (> ${t}%)`, prompt: "Hitung rasio churn cohort dan tandai bila melewati batas toleransi.", example: `=IFERROR(IF(H2/I2>${(t / 100).toFixed(2)},"Prioritas CS","Stabil"),0)`, prefixes: ["IFERROR", "IF("] },
      t4: { label: "Nilai MRR Hilang per Paket", prompt: "Jumlahkan total MRR bulan lalu milik pelanggan yang churn per tier paket.", example: "=SUMIFS($D:$D,$C:$C,\"Pro\",$F:$F,\"Churned\")", prefixes: ["SUMIFS", "SUMIF"] },
    }),
  },
  {
    id: "SAAS-EXPANSION-OPP",
    focusTag: "Peluang Upsell & Expansion Paket",
    stakeholderRole: "Head of Revenue Operations",
    title: (c) => `Pemetaan Peluang Expansion & Upsell — ${c}`,
    background: (c) => `${c} ingin meningkatkan pendapatan tanpa menambah biaya akuisisi pelanggan baru (CAC) dengan mendorong upgrade paket.`,
    problem: (_, t) => `Pertumbuhan Expansion MRR saat ini masih di bawah target ${t}% dari total MRR awal. RevOps butuh segmentasi akun yang paling sering upgrade.`,
    kpis: (t) => [
      `Hitung selisih Expansion MRR untuk setiap pelanggan yang naik kelas.`,
      `Bandingkan porsi Expansion per tier paket terhadap target ${t}%.`,
      `Tentukan rata-rata nilai upgrade per akun untuk proyeksi kuartal depan.`,
    ],
    tasks: (t) => ({
      t1: { label: "Hitung Delta Expansion MRR", prompt: "Ambil selisih positif hanya jika MRR bulan ini lebih tinggi dari sebelumnya.", example: "=MAX(0,E2-D2)", prefixes: ["MAX(", "IF("] },
      t2: { label: "Rekap Expansion per Tier Paket", prompt: "Gunakan SUMIFS untuk melihat paket mana penyumbang upsell terbesar.", example: "=SUMIFS($F:$F,$C:$C,\"Enterprise\",$D:$D,\">0\")", prefixes: ["SUMIFS", "SUMIF"] },
      t3: { label: "Rata-rata Nilai Upgrade", prompt: "Gunakan AVERAGEIFS khusus akun yang benar-benar mengalami kenaikan MRR.", example: "=AVERAGEIFS($F:$F,$F:$F,\">0\")", prefixes: ["AVERAGEIFS", "AVERAGEIF"] },
      t4: { label: `Gap terhadap Target ${t}% Expansion`, prompt: "Cek apakah total expansion paket mencapai rasio target pertumbuhan.", example: `=IFERROR(IF(H2/I2>=${(t / 100).toFixed(2)},"Tercapai","Kurang"),0)`, prefixes: ["IFERROR", "IF("] },
    }),
  },
  {
    id: "SAAS-PRICING-TIER",
    focusTag: "Evaluasi Margin & ARPU Tier Paket",
    stakeholderRole: "CFO SaaS Business Unit",
    title: (c) => `Evaluasi Efektivitas Pricing Tier — ${c}`,
    background: (c) => `Tim produk ${c} sedang mempertimbangkan penyesuaian harga langganan tahun depan.`,
    problem: (_, t) => `Paket Starter menyumbang banyak akun tetapi kontribusi MRR-nya di bawah ${t}%. Diperlukan analisis bersih ARPU dan retensi antar paket.`,
    kpis: (t) => [
      `Hitung jumlah akun berbayar aktif (MRR > 0) per tier paket.`,
      `Hitung kontribusi (%) MRR masing-masing paket terhadap total.`,
      `Tandai paket dengan retensi atau kontribusi di bawah ${t}%.`,
    ],
    tasks: (t) => ({
      t1: { label: "Hitung Akun Berbayar per Paket", prompt: "Gunakan COUNTIFS agar akun trial (MRR = 0) tidak ikut dihitung.", example: "=COUNTIFS($C:$C,\"Pro\",$E:$E,\">0\")", prefixes: ["COUNTIFS", "COUNTIF"] },
      t2: { label: "Hitung ARPU Bersih per Tier", prompt: "Gunakan AVERAGEIFS untuk menghitung pendapatan rata-rata tiap tier.", example: "=AVERAGEIFS($E:$E,$C:$C,\"Pro\",$E:$E,\">0\")", prefixes: ["AVERAGEIFS", "AVERAGEIF"] },
      t3: { label: "Porsi Kontribusi MRR (%)", prompt: "Bagi total MRR paket dengan total keseluruhan dengan referensi absolut.", example: "=IFERROR(SUMIFS($E:$E,$C:$C,A2)/SUM($E:$E),0)", prefixes: ["IFERROR", "SUMIFS", "SUM("] },
      t4: { label: `Flagging Tier Evaluasi (< ${t}%)`, prompt: "Tandai paket yang kontribusinya belum mencapai ambang target.", example: `=IF(D2<${(t / 100).toFixed(2)},"Evaluasi Harga","Optimal")`, prefixes: ["IF(", "IFS("] },
    }),
  },
];

const BUDGET_ARCHETYPES: ProblemArchetype[] = [
  {
    id: "BUD-VARIANCE-SIGN",
    focusTag: "Klasifikasi Favorable vs Unfavorable",
    stakeholderRole: "CFO Office",
    title: (c) => `Budget vs Actual Variance Pack — ${c}`,
    background: (c) => `Komite direksi ${c} akan mengesahkan anggaran tahun depan dalam 2 minggu dan meminta evaluasi realisasi tahun berjalan.`,
    problem: (_, t) => `Akun Pendapatan dan Biaya belum dibedakan logikanya saat menghitung variance. Deviasi di atas ${t}% wajib masuk catatan khusus CFO.`,
    kpis: (t) => [
      `Hitung Variance (Rp) & (%) dengan logika tanda Revenue vs Cost.`,
      `Klasifikasikan otomatis ke "Favorable" atau "Unfavorable".`,
      `Sorot departemen dengan variance merugikan > ${t}%.`,
    ],
    tasks: (t) => ({
      t1: { label: "Hitung Variance Sesuai Jenis Akun", prompt: "Revenue naik = positif, sedangkan Cost naik = negatif (Unfavorable).", example: "=IF(C2=\"Revenue\",E2-D2,D2-E2)", prefixes: ["IF(", "IFS("] },
      t2: { label: "Hitung % Variance Tanpa Error", prompt: "Amankan pembagian anggaran dengan IFERROR agar tidak muncul #DIV/0!.", example: "=IFERROR((E2-D2)/D2,0)", prefixes: ["IFERROR", "/"] },
      t3: { label: "Status Favorable / Unfavorable", prompt: "Beri label otomatis berdasarkan hasil variance bertanda.", example: "=IF(F2>=0,\"Favorable\",\"Unfavorable\")", prefixes: ["IF(", "IFS("] },
      t4: { label: `Flagging Investigasi (> ${t}%)`, prompt: `Tandai akun dengan deviasi merugikan melewati ${t}% untuk rapat direksi.`, example: `=IF(AND(F2<0,ABS(G2)>${(t / 100).toFixed(2)}),"Wajib Jelaskan","Normal")`, prefixes: ["IF(", "ABS(", "AND("] },
    }),
  },
  {
    id: "BUD-COST-OVERRUN",
    focusTag: "Audit Overspending Departemen",
    stakeholderRole: "FP&A Manager",
    title: (c) => `Audit Over-Budget Departemen — ${c}`,
    background: (c) => `Realisasi belanja operasional ${c} melebihi pagu triwulan berjalan di beberapa divisi pendukung.`,
    problem: (_, t) => `Terdapat pos biaya yang realisasinya melampaui anggaran lebih dari ${t}%. Tim FP&A perlu merangkum total pembengkakan dan prioritas penghematan.`,
    kpis: (t) => [
      `Rekap total Budget dan Actual khusus akun bertipe Cost per departemen.`,
      `Hitung selisih lebih bayar (Overrun Rp) untuk pos > budget.`,
      `Tandai departemen yang melewati toleransi ${t}%.`,
    ],
    tasks: (t) => ({
      t1: { label: "Rekap Biaya Aktual per Departemen", prompt: "Jumlahkan realisasi khusus baris bertipe Cost untuk tiap departemen.", example: "=SUMIFS($E:$E,$B:$B,\"Marketing\",$C:$C,\"Cost\")", prefixes: ["SUMIFS", "SUMIF"] },
      t2: { label: "Hitung Nominal Overrun", prompt: "Gunakan MAX(0, ...) untuk menghitung hanya kelebihan belanja.", example: "=MAX(0,E2-D2)", prefixes: ["MAX(", "IF("] },
      t3: { label: "Hitung Rasio Penyerapan Anggaran", prompt: "Bagi realisasi dengan anggaran menggunakan IFERROR.", example: "=IFERROR(E2/D2,0)", prefixes: ["IFERROR", "/"] },
      t4: { label: `Peringatan Over-Budget (> ${t}%)`, prompt: "Beri label merah bila penyerapan biaya melewati ambang batas.", example: `=IF(F2>${(1 + t / 100).toFixed(2)},"Bekukan Belanja","Aman")`, prefixes: ["IF(", "IFS("] },
    }),
  },
  {
    id: "BUD-REV-SHORTFALL",
    focusTag: "Gap Realisasi Pendapatan",
    stakeholderRole: "VP Financial Planning",
    title: (c) => `Evaluasi Gap Target Pendapatan — ${c}`,
    background: (c) => `Menjelang tutup buku, manajemen ${c} melihat beberapa pos pendapatan belum mencapai target tahunan.`,
    problem: (_, t) => `Gap antara target Revenue dan aktual mencapai lebih dari ${t}% pada segmen tertentu. Diperlukan pemetaan cepat untuk alokasi dorongan penjualan.`,
    kpis: (t) => [
      `Pisahkan akun Revenue dari Cost untuk mengukur tingkat pencapaian.`,
      `Hitung Achievement Rate (%) per departemen/lini.`,
      `Tandai pos yang tertinggal > ${t}% dari rencana awal.`,
    ],
    tasks: (t) => ({
      t1: { label: "Filter Total Budget Revenue", prompt: "Gunakan SUMIFS untuk merangkum seluruh target bertipe Revenue.", example: "=SUMIFS($D:$D,$C:$C,\"Revenue\")", prefixes: ["SUMIFS", "SUMIF"] },
      t2: { label: "Hitung % Pencapaian Revenue", prompt: "Bagi realisasi aktual terhadap target anggaran dengan aman.", example: "=IFERROR(E2/D2,0)", prefixes: ["IFERROR", "/"] },
      t3: { label: "Hitung Gap Kekurangan Target", prompt: "Tampilkan selisih jika aktual masih di bawah target.", example: "=IF(E2<D2,D2-E2,0)", prefixes: ["IF(", "MAX("] },
      t4: { label: `Status Aksi (> ${t}% Shortfall)`, prompt: "Tandai pos yang membutuhkan program akselerasi kuartal akhir.", example: `=IF(F2<${(1 - t / 100).toFixed(2)},"Akselerasi","On Track")`, prefixes: ["IF(", "IFS("] },
    }),
  },
  {
    id: "BUD-REFORECAST",
    focusTag: "Proyeksi Reforecast Akhir Tahun",
    stakeholderRole: "Director of Corporate Finance",
    title: (c) => `Simulasi Reforecast Anggaran FY — ${c}`,
    background: (c) => `Kondisi pasar semester kedua berubah sehingga ${c} harus menyusun revisi proyeksi anggaran (Reforecast).`,
    problem: (_, t) => `Perlu simulasi penyesuaian pagu sebesar ±${t}% berdasarkan deviasi aktual saat ini agar saldo kas akhir tahun tetap positif.`,
    kpis: (t) => [
      `Hitung Variance absolut (%) di seluruh kode akun GL.`,
      `Simulasikan angka Reforecast dengan faktor penyesuaian ${t}%.`,
      `Bandingkan total selisih Budget Lama vs Reforecast Baru.`,
    ],
    tasks: (t) => ({
      t1: { label: "Hitung Deviasi Absolut (%)", prompt: "Gunakan ABS dan IFERROR untuk melihat besarnya penyimpangan tiap akun.", example: "=IFERROR(ABS(E2-D2)/D2,0)", prefixes: ["ABS(", "IFERROR"] },
      t2: { label: `Formula Reforecast (Faktor ${t}%)`, prompt: `Sesuaikan nilai rencana sebesar ${t}% untuk akun yang melenceng jauh.`, example: `=IF(C2="Cost",D2*${(1 + t / 100).toFixed(2)},E2)`, prefixes: ["IF(", "*"] },
      t3: { label: "Agregasi Selisih per Tipe Akun", prompt: "Jumlahkan total dampak perubahan untuk Revenue vs Cost.", example: "=SUMIFS($G:$G,$C:$C,\"Cost\")", prefixes: ["SUMIFS", "SUMIF"] },
      t4: { label: "Ranking Akun Dampak Terbesar", prompt: "Urutkan kode GL dengan pergeseran rupiah terbesar bagi kas perusahaan.", example: "=RANK(F2,$F$2:$F$100)", prefixes: ["RANK", "LARGE(", "SORT("] },
    }),
  },
];

export function generateProjectPack(projectId: string, userSeedKey: string): GeneratedProjectPack {
  const normalizedKey = `${(userSeedKey || "guest-session").trim().toLowerCase()}::${projectId}`;
  const seed = hashSeed(normalizedKey);
  const rng = createRng(seed);
  const seedCode = `FC-${seed.toString(36).toUpperCase().slice(0, 6)}`;
  const stakeholderName = randomPerson(rng);

  if (projectId === "PRJ-INT-RETAIL-001") {
    const companies = [
      "PT Surya Ritel Nusantara", "PT Mentari Mart Indonesia", "PT Kirana Retail Group",
      "PT Harapan Niaga Mandiri", "PT Pelita Toko Modern", "PT Bintang Sembako Jaya",
      "PT Cakrawala Minimart", "PT Nusa Belanja Sejahtera",
    ] as const;
    const companyName = pick(rng, companies);
    const arch = pick(rng, RETAIL_ARCHETYPES);
    const threshold = randInt(rng, 22, 34);
    const rowCount = randInt(rng, 145, 185);
    const skus = [
      { code: "RT-101", name: "Kopi Susu Kaleng 250ml", cat: "Beverage", price: 18000, cost: 11200 },
      { code: "RT-102", name: "Granola Bar Honey 60g", cat: "Snack", price: 24000, cost: 15100 },
      { code: "RT-103", name: "Green Tea Matcha 330ml", cat: "Beverage", price: 21000, cost: 13400 },
      { code: "RT-104", name: "Almond Milk Unsweet 1L", cat: "Dairy", price: 48000, cost: 32500 },
      { code: "RT-105", name: "Keripik Tempe Truffle", cat: "Snack", price: 29000, cost: 18800 },
      { code: "RT-106", name: "Sabun Cair Organik 500ml", cat: "Home Care", price: 54000, cost: 35000 },
      { code: "RT-107", name: "Sambal Roa Jar 180g", cat: "Pantry", price: 42000, cost: 26400 },
      { code: "RT-108", name: "Oat Cookies Box", cat: "Snack", price: 36000, cost: 23200 },
    ] as const;
    const statuses = arch.id === "RET-RETURN-FRAUD"
      ? (["Paid", "Paid", "Paid", "Pending", "Cancelled", "Cancelled"] as const)
      : (["Paid", "Paid", "Paid", "Paid", "Pending", "Cancelled"] as const);
    const columns = pick(rng, [
      ["Order_ID", "Date", "City", "SKU", "Product", "Category", "Qty", "Unit_Price", "Unit_Cost", "Status", "Revenue", "Gross_Profit"],
      ["No_Transaksi", "Tgl_Order", "Cabang", "Kode_SKU", "Nama_Produk", "Kategori", "Qty_Jual", "Harga_Satuan", "HPP_Unit", "Status_Order", "Total_Revenue", "Laba_Kotor"],
      ["Invoice_Ref", "Order_Date", "Branch_City", "Item_Code", "Item_Name", "Product_Line", "Units_Sold", "List_Price", "Unit_COGS", "Fulfillment_Status", "Sales_Revenue", "Gross_Margin_Rp"],
    ]);
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const s = pick(rng, skus);
      const qty = randInt(rng, 2, 24);
      const city = pick(rng, CITIES.slice(0, 6));
      const status = pick(rng, statuses);
      const disc = status === "Paid" && rng() < (arch.id === "RET-DISCOUNT-LEAK" ? 0.35 : 0.2) ? 0.92 : 1;
      const rev = Math.round(qty * s.price * disc);
      const gp = rev - qty * s.cost;
      rows.push([`ORD-${padNum(i)}`, randomDate(rng, 2026, 10, 12), city, s.code, s.name, s.cat, qty, s.price, s.cost, status, rev, gp]);
    }
    return {
      seedCode,
      problemVariantId: arch.id,
      problemFocusTag: arch.focusTag,
      companyName,
      industry: "FMCG & Modern Retail",
      stakeholderName,
      stakeholderRole: arch.stakeholderRole,
      storyTitle: arch.title(companyName),
      storyBackground: arch.background(companyName, threshold),
      businessProblem: arch.problem(companyName, threshold),
      kpiTargets: arch.kpis(threshold),
      taskOverrides: arch.tasks(threshold),
      rowCount,
      ...(() => {
        const t = shuffleAndEnrichTable(rng, columns, rows, [
          { header: "Sales_Channel", gen: (r) => pick(r, ["Toko Fisik", "Shopee", "Tokopedia", "Web Resmi"]) },
          { header: "Promo_Code", gen: (r) => pick(r, ["NONE", "HEMAT10", "FLASH15", "MEMBER5"]) },
          { header: "Payment_Method", gen: (r) => pick(r, ["QRIS", "Transfer", "Kartu Kredit", "COD"]) },
        ]);
        return { columns: t.columns, previewRows: t.rows.slice(0, 15), csvFile: buildCsv(t.columns, t.rows) };
      })(),
    };
  }

  if (projectId === "PRJ-INT-HR-002") {
    const companies = [
      "PT Karya Manufaktur Sejahtera", "PT Graha Teknologi Prima", "PT Mitra Konstruksi Utama",
      "PT Bhinneka Agro Lestari", "PT Sentosa Karya Mandiri", "PT Artha Industri Jaya",
    ] as const;
    const companyName = pick(rng, companies);
    const arch = pick(rng, HR_ARCHETYPES);
    const threshold = randInt(rng, 14, 26);
    const rowCount = randInt(rng, 130, 170);
    const rawDepts = ["  finance ", "OPERATIONS", "hrd", "  Sales ", "logistics ", "IT support "];
    const shifts = ["Shift-1", "Shift-2", "Shift-3"];
    const statuses = arch.id === "HR-LATE-PATTERN"
      ? ["Present", "Present", "Late", "Late", "Permit"]
      : ["Present", "Present", "Present", "Late", "Permit", "Sick"];
    const columns = pick(rng, [
      ["Emp_ID", "Date", "Dept_Raw", "Shift", "Late_Min", "OT_Hours", "Status"],
      ["NIK_Karyawan", "Tgl_Absen", "Divisi_Raw", "Jadwal_Shift", "Telat_Menit", "Jam_Lembur", "Status_Hadir"],
      ["Staff_ID", "Attendance_Date", "Department_Raw", "Shift_Code", "Delay_Min", "Overtime_Hrs", "Log_Status"],
    ]);
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const st = pick(rng, statuses);
      const late = st === "Late" ? randInt(rng, 10, 65) : 0;
      const ot = st === "Present" && rng() < 0.45 ? Number((randInt(rng, 1, 10) * 0.5).toFixed(1)) : 0;
      rows.push([`EMP-${padNum(randInt(rng, 101, 160), 3)}`, randomDate(rng, 2026, 11, 11), pick(rng, rawDepts), pick(rng, shifts), late, ot, st]);
    }
    return {
      seedCode,
      problemVariantId: arch.id,
      problemFocusTag: arch.focusTag,
      companyName,
      industry: "Manufacturing & HR Operations",
      stakeholderName,
      stakeholderRole: arch.stakeholderRole,
      storyTitle: arch.title(companyName),
      storyBackground: arch.background(companyName, threshold),
      businessProblem: arch.problem(companyName, threshold),
      kpiTargets: arch.kpis(threshold),
      taskOverrides: arch.tasks(threshold),
      rowCount,
      ...(() => {
        const t = shuffleAndEnrichTable(rng, columns, rows, [
          { header: "Work_Site", gen: (r) => pick(r, ["HQ Jakarta", "Plant Bekasi", "Cabang Bandung", "Site Surabaya"]) },
          { header: "Contract_Type", gen: (r) => pick(r, ["PKWT", "Tetap", "Probation", "Kontrak"]) },
          { header: "Supervisor", gen: (r) => pick(r, ["Raka", "Nadia", "Bima", "Sinta", "Dimas"]) },
        ]);
        return { columns: t.columns, previewRows: t.rows.slice(0, 15), csvFile: buildCsv(t.columns, t.rows) };
      })(),
    };
  }

  if (projectId === "PRJ-INT-INV-003") {
    const companies = [
      "PT LogiDistribusi Indonesia", "PT Sumber Gudang Sentosa", "PT Prima Niaga Logistik",
      "PT Makmur Supply Chain", "PT Indomultiguna Distribusi", "PT Anugerah Rantai Pasok",
    ] as const;
    const companyName = pick(rng, companies);
    const arch = pick(rng, INV_ARCHETYPES);
    const threshold = randInt(rng, 12, 24);
    const rowCount = randInt(rng, 100, 130);
    const whs = ["Gudang-A", "Gudang-B", "Gudang-C", "Gudang-D"];
    const columns = pick(rng, [
      ["SKU", "Warehouse", "Opening_Stock", "Stock_In", "Stock_Out", "Closing_Stock", "Safety_Stock", "Category"],
      ["Kode_Barang", "Gudang", "Stok_Awal", "Masuk", "Keluar", "Stok_Akhir", "Stok_Aman", "Kategori_SKU"],
      ["Item_SKU", "DC_Location", "Beg_Inventory", "Inbound_Qty", "Outbound_Qty", "End_Inventory", "Min_Buffer", "Item_Group"],
    ]);
    const cats = ["Electronics", "Fast-Moving", "Packaging", "Sparepart"];
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const opening = randInt(rng, 40, 220);
      const stockIn = randInt(rng, 20, 180);
      const stockOut = randInt(rng, 30, Math.min(opening + stockIn, 260));
      const closing = opening + stockIn - stockOut;
      const safety = randInt(rng, 30, 80);
      rows.push([`SKU-${padNum(randInt(rng, 101, 145), 3)}`, pick(rng, whs), opening, stockIn, stockOut, closing, safety, pick(rng, cats)]);
    }
    return {
      seedCode,
      problemVariantId: arch.id,
      problemFocusTag: arch.focusTag,
      companyName,
      industry: "Warehouse & Distribution",
      stakeholderName,
      stakeholderRole: arch.stakeholderRole,
      storyTitle: arch.title(companyName),
      storyBackground: arch.background(companyName, threshold),
      businessProblem: arch.problem(companyName, threshold),
      kpiTargets: arch.kpis(threshold),
      taskOverrides: arch.tasks(threshold),
      rowCount,
      ...(() => {
        const t = shuffleAndEnrichTable(rng, columns, rows, [
          { header: "Supplier_Tier", gen: (r) => pick(r, ["Tier-1", "Tier-2", "Lokal", "Import"]) },
          { header: "Lead_Time_Days", gen: (r) => randInt(r, 2, 21) },
          { header: "Bin_Zone", gen: (r) => pick(r, ["A-01", "B-04", "C-02", "D-07"]) },
        ]);
        return { columns: t.columns, previewRows: t.rows.slice(0, 15), csvFile: buildCsv(t.columns, t.rows) };
      })(),
    };
  }

  if (projectId === "PRJ-ADV-FREIGHT-001") {
    const companies = [
      "PT Ekspedisi Nusantara Express", "PT Lintas Kargo Mandiri", "PT Samudra Logistik Cepat",
      "PT Garuda Trans Cargo", "PT Kilat Antar Pulau", "PT Bahtera Distribusi Nasional",
    ] as const;
    const companyName = pick(rng, companies);
    const arch = pick(rng, FREIGHT_ARCHETYPES);
    const threshold = arch.id === "FRT-COLDCHAIN-AUDIT" ? randInt(rng, 4, 8) : randInt(rng, 82, 95);
    const rowCount = randInt(rng, 155, 195);
    const origins = ["Jakarta", "Surabaya", "Bandung", "Medan"];
    const dests = ["Makassar", "Balikpapan", "Semarang", "Denpasar", "Palembang"];
    const services = ["FREIGHT-EXP-01", "FREIGHT-REG-02", "FREIGHT-COL-03", "FREIGHT-HVY-04"];
    const columns = pick(rng, [
      ["Ship_ID", "Origin", "Dest", "Service_Code", "Delay_Hrs", "Base_Revenue", "Fuel_Cost", "Penalty_Rp"],
      ["Resi_AWB", "Kota_Asal", "Kota_Tujuan", "Kode_Layanan", "Telat_Jam", "Tarif_Dasar", "Biaya_BBM", "Denda_SLA_Rp"],
      ["Waybill_No", "Hub_Origin", "Hub_Dest", "Tier_Code", "SLA_Delay_H", "Freight_Rev", "Fuel_Surcharge", "SLA_Penalty"],
    ]);
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const origin = pick(rng, origins);
      const dest = pick(rng, dests);
      const svc = pick(rng, services);
      const delay = rng() < 0.34 ? randInt(rng, 1, 18) : 0;
      const rev = randInt(rng, 22, 85) * 100000;
      const fuel = Math.round(rev * (0.42 + rng() * 0.2));
      const penalty = delay > 0 ? delay * 125000 : 0;
      rows.push([`SHP-${padNum(i)}`, origin, dest, svc, delay, rev, fuel, penalty]);
    }
    return {
      seedCode,
      problemVariantId: arch.id,
      problemFocusTag: arch.focusTag,
      companyName,
      industry: "Freight & Cold-Chain Logistics",
      stakeholderName,
      stakeholderRole: arch.stakeholderRole,
      storyTitle: arch.title(companyName),
      storyBackground: arch.background(companyName, threshold),
      businessProblem: arch.problem(companyName, threshold),
      kpiTargets: arch.kpis(threshold),
      taskOverrides: arch.tasks(threshold),
      rowCount,
      ...(() => {
        const t = shuffleAndEnrichTable(rng, columns, rows, [
          { header: "Fleet_Type", gen: (r) => pick(r, ["Blind Van", "CDE", "CDD", "Wingbox"]) },
          { header: "Weight_Kg", gen: (r) => randInt(r, 5, 120) },
          { header: "Route_Zone", gen: (r) => pick(r, ["Jabodetabek", "Jawa Barat", "Jawa Timur", "Sumatera"]) },
        ]);
        return { columns: t.columns, previewRows: t.rows.slice(0, 15), csvFile: buildCsv(t.columns, t.rows) };
      })(),
    };
  }

  if (projectId === "PRJ-ADV-SAAS-002") {
    const companies = [
      "AwanFlow Cloud ID", "KinetikCRM Asia", "KasirPintar SaaS",
      "SirkelOps Platform", "DataNusa Analytics", "KerjaCepat Cloud",
    ] as const;
    const companyName = pick(rng, companies);
    const arch = pick(rng, SAAS_ARCHETYPES);
    const threshold = arch.id === "SAAS-NRR-BRIDGE" ? randInt(rng, 102, 118) : randInt(rng, 6, 18);
    const rowCount = randInt(rng, 120, 160);
    const cohorts = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06"];
    const plans = [
      { name: "Starter", mrr: 500000 },
      { name: "Pro", mrr: 1500000 },
      { name: "Enterprise", mrr: 4500000 },
    ] as const;
    const columns = pick(rng, [
      ["Cust_ID", "Cohort_Month", "Plan", "MRR_Prev", "MRR_Curr", "Status_Tag"],
      ["ID_Klien", "Bulan_Daftar", "Paket_SaaS", "MRR_Lalu", "MRR_Kini", "Status_Akun"],
      ["Account_ID", "Signup_Cohort", "Tier_Plan", "Prior_MRR", "Current_MRR", "Churn_Flag"],
    ]);
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const plan = pick(rng, plans);
      const r = rng();
      let prev: number = plan.mrr;
      let curr: number = plan.mrr;
      let tag = "Retained";
      if (r < 0.14) { curr = 0; tag = "Churn"; }
      else if (r < 0.34) { curr = Math.round(plan.mrr * (1.25 + rng() * 0.35)); tag = "Expansion"; }
      else if (r < 0.44) { prev = 0; tag = "New"; }
      else if (r < 0.54) { curr = Math.round(plan.mrr * 0.75); tag = "Contraction"; }
      else if (r < 0.62) { prev = 0; curr = 0; tag = "Trial"; }
      rows.push([`CUST-${padNum(i, 3)}`, pick(rng, cohorts), plan.name, prev, curr, tag]);
    }
    return {
      seedCode,
      problemVariantId: arch.id,
      problemFocusTag: arch.focusTag,
      companyName,
      industry: "B2B SaaS & Subscription",
      stakeholderName,
      stakeholderRole: arch.stakeholderRole,
      storyTitle: arch.title(companyName),
      storyBackground: arch.background(companyName, threshold),
      businessProblem: arch.problem(companyName, threshold),
      kpiTargets: arch.kpis(threshold),
      taskOverrides: arch.tasks(threshold),
      rowCount,
      ...(() => {
        const t = shuffleAndEnrichTable(rng, columns, rows, [
          { header: "Region", gen: (r) => pick(r, ["ID-West", "ID-Central", "ID-East", "APAC"]) },
          { header: "CSM_Owner", gen: (r) => pick(r, ["Laras", "Fajar", "Tari", "Reza", "Putri"]) },
          { header: "Billing_Cycle", gen: (r) => pick(r, ["Monthly", "Quarterly", "Annual"]) },
        ]);
        return { columns: t.columns, previewRows: t.rows.slice(0, 15), csvFile: buildCsv(t.columns, t.rows) };
      })(),
    };
  }

  // PRJ-ADV-BUDGET-003 (Finance Variance Pack)
  const companies = [
    "PT Finansia Holding Tbk", "PT Cakrawala Medika Group", "PT Nusantara Energi Mandiri",
    "PT Jaya Properti Terpadu", "PT Mandala Kapital Indonesia", "PT Surya Infrastruktur Utama",
  ] as const;
  const companyName = pick(rng, companies);
  const arch = pick(rng, BUDGET_ARCHETYPES);
  const threshold = randInt(rng, 8, 16);
  const rowCount = randInt(rng, 100, 140);
  const depts = ["Sales", "Marketing", "Operations", "IT", "Finance", "HR"];
  const columns = pick(rng, [
      ["GL_Code", "Dept", "Type", "Month", "Budget_Rp", "Actual_Rp"],
      ["Kode_Akun", "Divisi", "Kategori_Biaya", "Bulan", "Anggaran_Rp", "Realisasi_Rp"],
      ["COA_Code", "Cost_Center", "Line_Type", "Period_Month", "Plan_Budget_Rp", "Actual_Spend_Rp"],
    ]);
  const rows: (string | number)[][] = [];
  for (let i = 1; i <= rowCount; i++) {
    const isRev = rng() < 0.35;
    const budget = randInt(rng, 80, 500) * 1000000;
    const variance = 0.8 + rng() * 0.42;
    const actual = Math.round(budget * variance);
    rows.push([`GL-${isRev ? 4 : 6}${padNum(randInt(rng, 1, 25), 2)}`, pick(rng, depts), isRev ? "Revenue" : "Cost", randomDate(rng, 2026, 1, 12).slice(0, 7), budget, actual]);
  }
  return {
    seedCode,
    problemVariantId: arch.id,
    problemFocusTag: arch.focusTag,
    companyName,
    industry: "Corporate Finance & FP&A",
    stakeholderName,
    stakeholderRole: arch.stakeholderRole,
    storyTitle: arch.title(companyName),
    storyBackground: arch.background(companyName, threshold),
    businessProblem: arch.problem(companyName, threshold),
    kpiTargets: arch.kpis(threshold),
    taskOverrides: arch.tasks(threshold),
    rowCount,
    ...(() => {
      const t = shuffleAndEnrichTable(rng, columns, rows, [
        { header: "Entity_Branch", gen: (r) => pick(r, ["PT Pusat", "Cab. Bandung", "Cab. Surabaya", "Cab. Medan"]) },
        { header: "Approval_Level", gen: (r) => pick(r, ["Manager", "Director", "CFO", "Auto"]) },
        { header: "Cost_Note", gen: (r) => pick(r, ["Recurring", "One-Off", "Capex", "Opex"]) },
      ]);
      return { columns: t.columns, previewRows: t.rows.slice(0, 15), csvFile: buildCsv(t.columns, t.rows) };
    })(),
  };
}
