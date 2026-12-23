export interface ExerciseCase {
  modId: string;
  company: string;
  role: string;
  scenario: string;
  targetCell: string;
  targetHeader: string;
  columns: string[];
  rows: (string | number)[][];
  clue: string;
  expectedSummary: string;
  exampleFormula: string;
  acceptedFunctions: string[];
  minArgs: number;
  previewCorrect: string;
  previewExplain: string;
  wrongResultSample: string;
}

export interface FormulaDiagnosis {
  ok: boolean;
  errorCode: string;
  title: string;
  message: string;
  tip: string;
  previewValue?: string;
}

export const EXERCISE_CASES: Record<string, ExerciseCase> = {
  "mod-1": {
    modId: "mod-1",
    company: "PT Kopi Nusantara Retail",
    role: "Junior Merchandising Analyst",
    scenario:
      "Tim toko baru saja menarik 24 baris transaksi harian. Kolom Harga Satuan (E5) masih kosong karena harga disimpan terpisah di sheet 02_Product_Master. Ambil harga berdasarkan kode SKU agar laporan margin bisa langsung dihitung otomatis.",
    targetCell: "E5",
    targetHeader: "Unit_Price (Auto)",
    columns: ["Order_ID", "SKU", "Produk", "Qty", "Target (E)"],
    rows: [
      ["KNR-001", "SKU-101", "Arabica Gayo 250g", 4, "?"],
      ["KNR-002", "SKU-104", "Robusta Lampung 500g", 2, "?"],
      ["KNR-003", "SKU-102", "House Blend 1kg", 1, "?"],
      ["KNR-004", "SKU-107", "Cold Brew Concentrate", 6, "?"],
      ["KNR-005", "SKU-103", "Drip Bag Box (10s)", 3, "?"],
      ["KNR-006", "SKU-105", "Matcha Latte Powder", 2, "?"],
      ["KNR-007", "SKU-101", "Arabica Gayo 250g", 5, "?"],
      ["KNR-008", "SKU-108", "Caramel Syrup 750ml", 1, "?"],
      ["KNR-009", "SKU-106", "Oat Milk Barista 1L", 8, "?"],
      ["KNR-010", "SKU-104", "Robusta Lampung 500g", 3, "?"],
      ["KNR-011", "SKU-102", "House Blend 1kg", 2, "?"],
      ["KNR-012", "SKU-109", "Vanilla Syrup 750ml", 2, "?"],
      ["KNR-013", "SKU-103", "Drip Bag Box (10s)", 5, "?"],
      ["KNR-014", "SKU-110", "French Press 600ml", 1, "?"],
      ["KNR-015", "SKU-101", "Arabica Gayo 250g", 2, "?"],
      ["KNR-016", "SKU-106", "Oat Milk Barista 1L", 6, "?"],
      ["KNR-017", "SKU-105", "Matcha Latte Powder", 4, "?"],
      ["KNR-018", "SKU-107", "Cold Brew Concentrate", 3, "?"],
      ["KNR-019", "SKU-108", "Caramel Syrup 750ml", 2, "?"],
      ["KNR-020", "SKU-104", "Robusta Lampung 500g", 1, "?"],
      ["KNR-021", "SKU-109", "Vanilla Syrup 750ml", 3, "?"],
      ["KNR-022", "SKU-102", "House Blend 1kg", 4, "?"],
      ["KNR-023", "SKU-110", "French Press 600ml", 2, "?"],
      ["KNR-024", "SKU-101", "Arabica Gayo 250g", 3, "?"],
    ],
    clue: "Cari nilai SKU di sel B5 (atau E5 pada soal) di kolom SKU master lalu kembalikan kolom harga. Gunakan XLOOKUP(..., ..., ..., 0) atau VLOOKUP(..., ..., ..., FALSE).",
    expectedSummary: "XLOOKUP / VLOOKUP mengembalikan harga satuan SKU-101 secara presisi.",
    exampleFormula: "=XLOOKUP(E5,'02_Product_Master'!$A$5:$A$16,'02_Product_Master'!$E$5:$E$16,0)",
    acceptedFunctions: ["XLOOKUP", "VLOOKUP"],
    minArgs: 3,
    previewCorrect: "Rp 85.000",
    previewExplain: "Cocok! SKU-101 (Arabica Gayo 250g) ditemukan di master dengan harga Rp 85.000/pcs.",
    wrongResultSample: "#N/A (SKU tidak ditemukan atau format lookup tidak cocok)",
  },

  "mod-2": {
    modId: "mod-2",
    company: "CV Sinar Elektronika Jaya",
    role: "Sales Operations Analyst",
    scenario:
      "Manajer area meminta total omzet (Revenue) khusus wilayah Jakarta yang status pembayarannya sudah 'Paid' dari 24 transaksi minggu ini. Status 'Pending' dan 'Cancelled' tidak boleh ikut dihitung.",
    targetCell: "K5",
    targetHeader: "Omzet Jakarta Paid",
    columns: ["Inv", "Kota", "Kategori", "Status", "Revenue (Rp)"],
    rows: [
      ["SEJ-101", "Jakarta", "Audio", "Paid", 4200000],
      ["SEJ-102", "Bandung", "Monitor", "Paid", 6800000],
      ["SEJ-103", "Jakarta", "Keyboard", "Pending", 1500000],
      ["SEJ-104", "Surabaya", "Audio", "Paid", 3100000],
      ["SEJ-105", "Jakarta", "Monitor", "Paid", 9400000],
      ["SEJ-106", "Medan", "Mouse", "Paid", 850000],
      ["SEJ-107", "Jakarta", "Webcam", "Paid", 2600000],
      ["SEJ-108", "Bandung", "Keyboard", "Cancelled", 1200000],
      ["SEJ-109", "Jakarta", "Audio", "Paid", 5100000],
      ["SEJ-110", "Surabaya", "Monitor", "Pending", 7200000],
      ["SEJ-111", "Jakarta", "Mouse", "Paid", 1450000],
      ["SEJ-112", "Medan", "Audio", "Paid", 2900000],
      ["SEJ-113", "Jakarta", "Keyboard", "Paid", 3200000],
      ["SEJ-114", "Bandung", "Audio", "Paid", 4100000],
      ["SEJ-115", "Jakarta", "Monitor", "Cancelled", 6400000],
      ["SEJ-116", "Surabaya", "Webcam", "Paid", 1900000],
      ["SEJ-117", "Jakarta", "Audio", "Paid", 4800000],
      ["SEJ-118", "Medan", "Monitor", "Paid", 5600000],
      ["SEJ-119", "Jakarta", "Webcam", "Pending", 1750000],
      ["SEJ-120", "Bandung", "Mouse", "Paid", 980000],
      ["SEJ-121", "Jakarta", "Keyboard", "Paid", 2450000],
      ["SEJ-122", "Surabaya", "Audio", "Paid", 3700000],
      ["SEJ-123", "Jakarta", "Mouse", "Paid", 1600000],
      ["SEJ-124", "Medan", "Keyboard", "Paid", 2100000],
    ],
    clue: "Karena ada 2 syarat (Kota = \"Jakarta\" dan Status = \"Paid\"), wajib gunakan SUMIFS dengan sum_range di urutan paling depan.",
    expectedSummary: "Total Revenue Jakarta berstatus Paid = Rp 34.800.000 (9 transaksi).",
    exampleFormula: '=SUMIFS($E$5:$E$28,$B$5:$B$28,"Jakarta",$D$5:$D$28,"Paid")',
    acceptedFunctions: ["SUMIFS", "COUNTIFS"],
    minArgs: 3,
    previewCorrect: "Rp 34.800.000",
    previewExplain: "9 baris transaksi Jakarta + Paid berhasil dijumlahkan: Rp 34.800.000 (Pending & Cancelled otomatis diabaikan).",
    wrongResultSample: "Rp 44.450.000 (salah — ikut menghitung Pending/Cancelled!)",
  },

  "mod-3": {
    modId: "mod-3",
    company: "PT Sentosa Distribusi FMCG",
    role: "Commercial Finance Staff",
    scenario:
      "Direktur komersial ingin menandai otomatis 24 SKU distribusi. Jika Margin sel F5 ≥ 0.25 (25%), beri label \"Tercapai\"; selain itu tampilkan \"Evaluasi\".",
    targetCell: "G5",
    targetHeader: "Status Margin",
    columns: ["SKU", "Segmen", "Revenue", "COGS", "Margin (F)"],
    rows: [
      ["FM-01", "Beverage", 12000000, 8400000, "30.0%"],
      ["FM-02", "Snack", 8500000, 6800000, "20.0%"],
      ["FM-03", "Dairy", 15000000, 10800000, "28.0%"],
      ["FM-04", "Home Care", 6400000, 5120000, "20.0%"],
      ["FM-05", "Beverage", 9800000, 7252000, "26.0%"],
      ["FM-06", "Personal", 11200000, 7840000, "30.0%"],
      ["FM-07", "Snack", 5300000, 4293000, "19.0%"],
      ["FM-08", "Dairy", 14200000, 10650000, "25.0%"],
      ["FM-09", "Home Care", 7600000, 5928000, "22.0%"],
      ["FM-10", "Personal", 9100000, 6188000, "32.0%"],
      ["FM-11", "Beverage", 10400000, 8008000, "23.0%"],
      ["FM-12", "Snack", 6800000, 4964000, "27.0%"],
      ["FM-13", "Dairy", 13600000, 9928000, "27.0%"],
      ["FM-14", "Home Care", 5900000, 4720000, "20.0%"],
      ["FM-15", "Personal", 8800000, 6248000, "29.0%"],
      ["FM-16", "Beverage", 11500000, 8510000, "26.0%"],
      ["FM-17", "Snack", 4700000, 3854000, "18.0%"],
      ["FM-18", "Dairy", 12900000, 9804000, "24.0%"],
      ["FM-19", "Home Care", 8200000, 6068000, "26.0%"],
      ["FM-20", "Personal", 10100000, 6969000, "31.0%"],
      ["FM-21", "Beverage", 9600000, 7488000, "22.0%"],
      ["FM-22", "Snack", 7200000, 5328000, "26.0%"],
      ["FM-23", "Dairy", 14800000, 10952000, "26.0%"],
      ["FM-24", "Personal", 9400000, 6674000, "29.0%"],
    ],
    clue: "Gunakan IF(logical_test, \"Tercapai\", \"Evaluasi\"). Pastikan teks output dibungkus tanda kutip ganda.",
    expectedSummary: "15 SKU berlabel Tercapai (≥ 25%), 9 SKU berlabel Evaluasi.",
    exampleFormula: '=IF(F5>=0.25,"Tercapai","Evaluasi")',
    acceptedFunctions: ["IF", "IFS", "IFERROR"],
    minArgs: 2,
    previewCorrect: '"Tercapai" (15 SKU) / "Evaluasi" (9 SKU)',
    previewExplain: "Logika cabang benar! Baris FM-01 (30.0%) → Tercapai, FM-02 (20.0%) → Evaluasi.",
    wrongResultSample: "#NAME? (teks Tercapai/Evaluasi lupa tanda kutip ganda)",
  },

  "mod-4": {
    modId: "mod-4",
    company: "PT Bintang HR Solutions",
    role: "People Data Specialist",
    scenario:
      "Data nama 24 kandidat hasil ekspor formulir web penuh spasi berlebih di awal/tengah/akhir dan huruf acak. Bersihkan spasi gaib sekaligus seragamkan ke HURUF KAPITAL agar siap dicetak di kartu akses.",
    targetCell: "C5",
    targetHeader: "Nama Bersih",
    columns: ["ID", "Nama Mentah (B)", "Divisi", "Cabang", "Target (C)"],
    rows: [
      ["HR-01", "  budi   santoso  ", "Finance", "Jakarta", "?"],
      ["HR-02", " sIti  RAhmawati ", "HR", "Bandung", "?"],
      ["HR-03", "ANDI   WIJAYA  ", "Sales", "Surabaya", "?"],
      ["HR-04", "  dewi   lestari", "Ops", "Medan", "?"],
      ["HR-05", " rIzKy  pratama  ", "IT", "Jakarta", "?"],
      ["HR-06", "  nadia  PUTRI ", "Marketing", "Bandung", "?"],
      ["HR-07", "FAJAR   NUGROHO", "Ops", "Jakarta", "?"],
      ["HR-08", "  rina  marlina  ", "Finance", "Surabaya", "?"],
      ["HR-09", " dImAs   kurniawan", "Sales", "Medan", "?"],
      ["HR-10", "  tiara   amalia ", "HR", "Jakarta", "?"],
      ["HR-11", "HENDRA  saputra  ", "IT", "Bandung", "?"],
      ["HR-12", "  yuni   kartika", "Marketing", "Surabaya", "?"],
      ["HR-13", " bagas  setiawan ", "Ops", "Jakarta", "?"],
      ["HR-14", "  maya   pUSPITA ", "Finance", "Medan", "?"],
      ["HR-15", "gilang   ramadhan", "Sales", "Bandung", "?"],
      ["HR-16", "  sari  handayani ", "HR", "Surabaya", "?"],
      ["HR-17", " arIF   hidayat  ", "IT", "Jakarta", "?"],
      ["HR-18", "  putri  melati", "Marketing", "Medan", "?"],
      ["HR-19", "REZA   maulana ", "Ops", "Bandung", "?"],
      ["HR-20", "  linda   wijaya ", "Finance", "Jakarta", "?"],
      ["HR-21", " teguh  perkasa  ", "Sales", "Surabaya", "?"],
      ["HR-22", "  ayu   suryani", "HR", "Medan", "?"],
      ["HR-23", "ilham   fauzi  ", "IT", "Bandung", "?"],
      ["HR-24", "  citra   dewi ", "Marketing", "Jakarta", "?"],
    ],
    clue: "Gabungkan fungsi pembersih spasi TRIM() di dalam fungsi kapitalisasi UPPER() (atau PROPER()).",
    expectedSummary: '"  budi   santoso  " → "BUDI SANTOSO".',
    exampleFormula: "=UPPER(TRIM(B5))",
    acceptedFunctions: ["UPPER", "TRIM", "PROPER", "LOWER"],
    minArgs: 1,
    previewCorrect: '"BUDI SANTOSO"',
    previewExplain: "Seluruh spasi ganda & spasi pinggir terhapus bersih, kapitalisasi seragam untuk 24 kandidat.",
    wrongResultSample: '"  BUDI   SANTOSO  " (spasi gaib belum hilang — lookup bisa #N/A!)',
  },

  "mod-5": {
    modId: "mod-5",
    company: "PT Lintas Kilat Logistik",
    role: "Pricing & SLA Analyst",
    scenario:
      "Ekspedisi memiliki 24 pengiriman antar kota dengan 3 layanan berbeda (REG, EXP, COLD). Gunakan Two-Way Lookup (INDEX + MATCH baris + MATCH kolom) yang dibungkus IFERROR untuk mengambil tarif ongkir per kg secara dinamis.",
    targetCell: "F5",
    targetHeader: "Tarif/kg (Auto)",
    columns: ["Resi", "Kota (C)", "Layanan (D)", "Berat kg", "Target (F)"],
    rows: [
      ["LKL-01", "Bandung", "EXP", 4, "?"],
      ["LKL-02", "Surabaya", "REG", 12, "?"],
      ["LKL-03", "Medan", "COLD", 8, "?"],
      ["LKL-04", "Semarang", "EXP", 5, "?"],
      ["LKL-05", "Makassar", "REG", 15, "?"],
      ["LKL-06", "Bandung", "COLD", 3, "?"],
      ["LKL-07", "Surabaya", "EXP", 7, "?"],
      ["LKL-08", "Medan", "REG", 10, "?"],
      ["LKL-09", "Semarang", "COLD", 6, "?"],
      ["LKL-10", "Makassar", "EXP", 9, "?"],
      ["LKL-11", "Bandung", "REG", 14, "?"],
      ["LKL-12", "Surabaya", "COLD", 4, "?"],
      ["LKL-13", "Medan", "EXP", 6, "?"],
      ["LKL-14", "Semarang", "REG", 11, "?"],
      ["LKL-15", "Makassar", "COLD", 5, "?"],
      ["LKL-16", "Bandung", "EXP", 8, "?"],
      ["LKL-17", "Surabaya", "REG", 16, "?"],
      ["LKL-18", "Medan", "COLD", 3, "?"],
      ["LKL-19", "Semarang", "EXP", 4, "?"],
      ["LKL-20", "Makassar", "REG", 13, "?"],
      ["LKL-21", "Bandung", "COLD", 7, "?"],
      ["LKL-22", "Surabaya", "EXP", 6, "?"],
      ["LKL-23", "Medan", "REG", 9, "?"],
      ["LKL-24", "Semarang", "COLD", 5, "?"],
    ],
    clue: "Struktur inti: INDEX(tabel_tarif, MATCH(Kota, kolom_kota, 0), MATCH(Layanan, baris_layanan, 0)). Bungkus dengan IFERROR(..., 0).",
    expectedSummary: "Bandung + EXP → Rp 28.000/kg (aman dari error kota baru).",
    exampleFormula: "=IFERROR(INDEX($B$5:$D$10,MATCH(C5,$A$5:$A$10,0),MATCH(D5,$B$4:$D$4,0)),0)",
    acceptedFunctions: ["INDEX", "IFERROR", "MATCH"],
    minArgs: 2,
    previewCorrect: "Rp 28.000 / kg",
    previewExplain: "INDEX/MATCH dua arah menemukan perpotongan baris Bandung × kolom EXP secara presisi.",
    wrongResultSample: "#REF! / #N/A (MATCH lupa parameter exact match 0)",
  },

  "mod-6": {
    modId: "mod-6",
    company: "PT Horizon SaaS Indonesia",
    role: "FP&A Reporting Analyst",
    scenario:
      "Dari 24 akun langganan SaaS bulanan, beberapa akun baru masih memiliki Revenue = 0 (masa free trial). Hitung rasio Margin (%) dari Profit dibagi Revenue agar bersih dari error #DIV/0! sebelum masuk ke dashboard manajemen.",
    targetCell: "L5",
    targetHeader: "Margin % (Aman)",
    columns: ["Akun", "Paket", "Profit (K)", "Revenue (J)", "Target (L)"],
    rows: [
      ["HZ-01", "Pro", 3200000, 8000000, "?"],
      ["HZ-02", "Starter", 450000, 1500000, "?"],
      ["HZ-03", "Trial", -200000, 0, "?"],
      ["HZ-04", "Enterprise", 11500000, 25000000, "?"],
      ["HZ-05", "Pro", 2900000, 8000000, "?"],
      ["HZ-06", "Starter", 510000, 1500000, "?"],
      ["HZ-07", "Enterprise", 12400000, 25000000, "?"],
      ["HZ-08", "Trial", -180000, 0, "?"],
      ["HZ-09", "Pro", 3400000, 8000000, "?"],
      ["HZ-10", "Starter", 480000, 1500000, "?"],
      ["HZ-11", "Enterprise", 10800000, 25000000, "?"],
      ["HZ-12", "Pro", 3100000, 8000000, "?"],
      ["HZ-13", "Starter", 420000, 1500000, "?"],
      ["HZ-14", "Enterprise", 13100000, 25000000, "?"],
      ["HZ-15", "Trial", -150000, 0, "?"],
      ["HZ-16", "Pro", 3350000, 8000000, "?"],
      ["HZ-17", "Starter", 495000, 1500000, "?"],
      ["HZ-18", "Enterprise", 11900000, 25000000, "?"],
      ["HZ-19", "Pro", 3000000, 8000000, "?"],
      ["HZ-20", "Starter", 465000, 1500000, "?"],
      ["HZ-21", "Enterprise", 12200000, 25000000, "?"],
      ["HZ-22", "Pro", 3150000, 8000000, "?"],
      ["HZ-23", "Starter", 525000, 1500000, "?"],
      ["HZ-24", "Enterprise", 12750000, 25000000, "?"],
    ],
    clue: "Gunakan IFERROR(K5/J5, 0) atau IF(J5=0, 0, K5/J5) supaya 3 akun Trial tidak memunculkan #DIV/0!.",
    expectedSummary: "HZ-01 = 40.0%, HZ-03 (Trial) = 0.0% tanpa #DIV/0!.",
    exampleFormula: "=IFERROR(K5/J5,0)",
    acceptedFunctions: ["IFERROR", "IF"],
    minArgs: 2,
    previewCorrect: "40.0% (HZ-01) · 0.0% (HZ-03 Trial)",
    previewExplain: "Semua 3 akun free trial aman dari #DIV/0!, siap dihitung rata-rata di PivotTable.",
    wrongResultSample: "#DIV/0! (pembagian nol pada 3 akun Trial)",
  },
};

const KNOWN_TYPOS: Record<string, string> = {
  XLOOKP: "XLOOKUP",
  XLOKUP: "XLOOKUP",
  VLOOKP: "VLOOKUP",
  VLOKUP: "VLOOKUP",
  SUMM: "SUM",
  SMUIFS: "SUMIFS",
  COUNTIFSS: "COUNTIFS",
  IFERR: "IFERROR",
  IFEROR: "IFERROR",
  TRM: "TRIM",
  UPER: "UPPER",
  INDX: "INDEX",
  MTCH: "MATCH",
};

export function evaluateExerciseFormula(modId: string, rawInput: string): FormulaDiagnosis {
  const ex = EXERCISE_CASES[modId];
  const f = rawInput.trim();
  const up = f.toUpperCase();

  if (!ex) {
    return {
      ok: false,
      errorCode: "NO_CASE",
      title: "Latihan tidak ditemukan",
      message: "Pilih modul terlebih dahulu.",
      tip: "Buka salah satu modul 1–6.",
    };
  }

  if (!f) {
    return {
      ok: false,
      errorCode: "KOSONG",
      title: "Formula masih kosong",
      message: "Ketik rumus Excel di kotak formula bar untuk menguji jawabanmu.",
      tip: "Awali setiap rumus Excel dengan tanda sama dengan (=).",
    };
  }

  if (!f.startsWith("=")) {
    return {
      ok: false,
      errorCode: "TEXT_ONLY",
      title: "Kurang tanda sama dengan (=)",
      message: `Excel akan menganggap "${f.slice(0, 24)}" sebagai teks biasa, bukan rumus.`,
      tip: `Coba awali dengan "=", misalnya: =${ex.acceptedFunctions[0]}(...)`,
    };
  }

  // Check unbalanced parentheses
  const openCount = (f.match(/\(/g) || []).length;
  const closeCount = (f.match(/\)/g) || []).length;
  if (openCount === 0) {
    return {
      ok: false,
      errorCode: "#NAME?",
      title: "Nama fungsi atau argumen tidak lengkap",
      message: "Rumus belum memakai tanda kurung buka '(' untuk mengisi argumen fungsi.",
      tip: `Gunakan struktur seperti =${ex.acceptedFunctions[0]}(...)`,
    };
  }
  if (openCount !== closeCount) {
    return {
      ok: false,
      errorCode: "#VALUE!",
      title: "Tanda kurung tidak seimbang",
      message: `Ditemukan ${openCount} kurung buka '(' dan ${closeCount} kurung tutup ')'.`,
      tip: "Pastikan setiap '(' punya pasangan ')' yang cocok.",
    };
  }

  // Check unclosed double quotes
  const quoteCount = (f.match(/"/g) || []).length;
  if (quoteCount % 2 !== 0) {
    return {
      ok: false,
      errorCode: "#VALUE!",
      title: "Tanda kutip ganda belum ditutup",
      message: `Jumlah tanda kutip (") ganjil (${quoteCount}). Di Excel, teks seperti "Jakarta" atau "Paid" wajib dibuka dan ditutup.`,
      tip: 'Cek ulang pasangan tanda kutip ganda (").',
    };
  }

  // Extract main function name
  const fnMatch = up.match(/^=\s*([A-Z0-9_]+)\s*\(/);
  const usedFn = fnMatch ? fnMatch[1] : "";

  // Check common typos
  if (usedFn && KNOWN_TYPOS[usedFn]) {
    return {
      ok: false,
      errorCode: "#NAME?",
      title: `Typo fungsi: ${usedFn}`,
      message: `Excel tidak mengenali "${usedFn}". Maksudmu "${KNOWN_TYPOS[usedFn]}"?`,
      tip: `Ganti ${usedFn} menjadi ${KNOWN_TYPOS[usedFn]} lalu jalankan lagi.`,
    };
  }

  // Check SUMIF/COUNTIF when multiple criteria needed
  if (modId === "mod-2" && (usedFn === "SUMIF" || usedFn === "COUNTIF")) {
    return {
      ok: false,
      errorCode: "WRONG_FN",
      title: `${usedFn} hanya mendukung 1 syarat`,
      message: "Kasus ini punya 2 syarat sekaligus: Kota = \"Jakarta\" DAN Status = \"Paid\".",
      tip: "Tambahkan huruf S di belakang fungsi: gunakan SUMIFS(...) atau COUNTIFS(...).",
    };
  }

  // Check division missing error handling on mod-6
  if (modId === "mod-6" && !up.includes("IFERROR") && !up.includes("IF(")) {
    return {
      ok: false,
      errorCode: "#DIV/0!",
      title: "Belum aman dari pembagian nol!",
      message: "Ada 3 akun free trial (HZ-03, HZ-08, HZ-15) dengan Revenue = 0. Pembagian langsung akan menghasilkan #DIV/0!.",
      tip: "Bungkus pembagian dengan IFERROR(K5/J5, 0) atau IF(J5=0, 0, K5/J5).",
    };
  }

  // Check if primary function matches accepted list
  const usesAccepted = ex.acceptedFunctions.some((fn) => up.includes(`${fn}(`));
  if (!usesAccepted) {
    return {
      ok: false,
      errorCode: "WRONG_FN",
      title: usedFn ? `Fungsi ${usedFn} kurang tepat untuk kasus ini` : "Fungsi belum sesuai",
      message: `Untuk kasus ${ex.company}, kamu butuh salah satu fungsi: ${ex.acceptedFunctions.join(", ")}.`,
      tip: ex.clue,
    };
  }

  // Check argument count via comma/semicolon separator
  const inner = f.slice(f.indexOf("(") + 1, f.lastIndexOf(")"));
  const sepCount = (inner.match(/[,;]/g) || []).length;
  const approxArgs = inner.trim() ? sepCount + 1 : 0;
  if (approxArgs < ex.minArgs) {
    return {
      ok: false,
      errorCode: "#N/A",
      title: "Argumen fungsi masih kurang",
      message: `Kamu baru memasukkan sekitar ${approxArgs} argumen, sedangkan kasus ini minimal butuh ${ex.minArgs} argumen.`,
      tip: "Pisahkan tiap argumen dengan koma (,) atau titik koma (;) sesuai locale Excel kamu.",
    };
  }

  // Extra check for mod-4: ensure TRIM is actually used if they only wrote UPPER
  if (modId === "mod-4" && !up.includes("TRIM(")) {
    return {
      ok: false,
      errorCode: "DIRTY_SPACE",
      title: "Spasi berlebih belum dibersihkan",
      message: 'Fungsi kapitalisasi saja tidak menghapus spasi ganda! Hasilnya masih "  BUDI   SANTOSO  ".',
      tip: "Tambahkan TRIM(...) di dalam UPPER(...) atau PROPER(...).",
    };
  }

  // Extra check for mod-5: ensure MATCH is included with INDEX
  if (modId === "mod-5" && up.includes("INDEX(") && !up.includes("MATCH(")) {
    return {
      ok: false,
      errorCode: "#REF!",
      title: "INDEX butuh MATCH untuk lookup dinamis",
      message: "Tanpa MATCH(), nomor baris dan kolom jadi statis (rawan salah saat urutan kota/layanan berubah).",
      tip: "Masukkan 2 fungsi MATCH(): satu untuk mencari Kota (baris), satu untuk mencari Layanan (kolom).",
    };
  }

  return {
    ok: true,
    errorCode: "OK",
    title: "Rumus Tepat & Bersih!",
    message: ex.previewExplain,
    tip: `Pratinjau output: ${ex.previewCorrect}`,
    previewValue: ex.previewCorrect,
  };
}
