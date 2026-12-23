export interface GeneratedProjectPack {
  seedCode: string;
  companyName: string;
  industry: string;
  stakeholderName: string;
  stakeholderRole: string;
  storyTitle: string;
  storyBackground: string;
  businessProblem: string;
  kpiTargets: string[];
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
] as const;

const STAKEHOLDER_LAST = [
  "Pratama", "Wijaya", "Santoso", "Kusuma", "Setiawan", "Hidayat", "Saputra", "Lestari",
  "Nugroho", "Handayani", "Maulana", "Puspita", "Kurniawan", "Rahmawati",
] as const;

const CITIES = ["Jakarta", "Bandung", "Surabaya", "Medan", "Semarang", "Makassar", "Yogyakarta"] as const;

function randomPerson(rng: () => number): string {
  return `${pick(rng, STAKEHOLDER_FIRST)} ${pick(rng, STAKEHOLDER_LAST)}`;
}

function randomDate(rng: () => number, year: number, mStart: number, mEnd: number): string {
  const m = randInt(rng, mStart, mEnd);
  const d = randInt(rng, 1, 28);
  return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function generateProjectPack(projectId: string, userSeedKey: string): GeneratedProjectPack {
  const normalizedKey = `${(userSeedKey || "guest-session").trim().toLowerCase()}::${projectId}`;
  const seed = hashSeed(normalizedKey);
  const rng = createRng(seed);
  const seedCode = `FC-${seed.toString(36).toUpperCase().slice(0, 6)}`;
  const stakeholderName = randomPerson(rng);

  if (projectId === "PRJ-INT-RETAIL-001") {
    const companies = [
      "PT Surya Ritel Nusantara",
      "PT Mentari Mart Indonesia",
      "PT Kirana Retail Group",
      "PT Harapan Niaga Mandiri",
      "PT Pelita Toko Modern",
    ] as const;
    const companyName = pick(rng, companies);
    const rowCount = randInt(rng, 145, 175);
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
    const statuses = ["Paid", "Paid", "Paid", "Paid", "Pending", "Cancelled"] as const;
    const columns = ["Order_ID", "Date", "City", "SKU", "Product", "Category", "Qty", "Unit_Price", "Unit_Cost", "Status", "Revenue", "Gross_Profit"];
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const s = pick(rng, skus);
      const qty = randInt(rng, 2, 24);
      const city = pick(rng, CITIES.slice(0, 5));
      const status = pick(rng, statuses);
      const disc = status === "Paid" && rng() < 0.25 ? 0.95 : 1;
      const rev = Math.round(qty * s.price * disc);
      const gp = rev - qty * s.cost;
      rows.push([`ORD-${padNum(i)}`, randomDate(rng, 2026, 10, 12), city, s.code, s.name, s.cat, qty, s.price, s.cost, status, rev, gp]);
    }
    const targetMargin = randInt(rng, 28, 34);
    return {
      seedCode,
      companyName,
      industry: "FMCG & Modern Retail",
      stakeholderName,
      stakeholderRole: "VP Commercial Operations",
      storyTitle: `Audit Margin Q4 ${companyName}`,
      storyBackground: `Selama kuartal terakhir, ${companyName} membuka cabang baru di beberapa kota besar dan mencatat lonjakan transaksi. Namun tim keuangan menemukan kas masuk tidak sejalan dengan pertumbuhan omzet kotor.`,
      businessProblem: `Banyak pesanan berstatus Pending/Cancelled ikut terhitung dalam rekap manual, dan diskon promo toko menggerus Blended Margin di bawah target ${targetMargin}%. Direksi meminta laporan bersih berbasis rumus otomatis sebelum rapat evaluasi Q1.`,
      kpiTargets: [
        `Pisahkan Revenue khusus transaksi berstatus Paid per kota dan kategori.`,
        `Hitung Blended Gross Margin (%) dan tandai kota di bawah target ${targetMargin}%.`,
        `Identifikasi 3 SKU dengan kontribusi laba kotor terbesar dan potensi kebocoran diskon.`,
      ],
      rowCount,
      columns,
      previewRows: rows.slice(0, 15),
      csvFile: buildCsv(columns, rows),
    };
  }

  if (projectId === "PRJ-INT-HR-002") {
    const companies = [
      "PT Cakrawala Manufaktur",
      "PT Nusantara Karya Industri",
      "PT Prima Tekstil Sejahtera",
      "PT Bina Logam Mandiri",
    ] as const;
    const companyName = pick(rng, companies);
    const rowCount = randInt(rng, 140, 168);
    const depts = ["Finance", "  finance ", "HR", "Operations  ", " IT", "Sales", "Logistics"] as const;
    const columns = ["Emp_ID", "Employee_Name", "Dept_Raw", "Site", "Shift", "Work_Days", "Late_Count", "Overtime_Hrs", "Base_OT_Rate"];
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const messyDept = rng() < 0.3 ? pick(rng, depts) : pick(rng, ["Finance", "HR", "Operations", "IT", "Sales", "Logistics"]);
      const rawName = rng() < 0.25 ? `  ${randomPerson(rng).toLowerCase()}  ` : randomPerson(rng);
      const late = rng() < 0.65 ? randInt(rng, 0, 2) : randInt(rng, 3, 7);
      const ot = randInt(rng, 0, 32);
      const rate = pick(rng, [35000, 42000, 50000, 60000]);
      rows.push([`EMP-${padNum(i, 3)}`, rawName, messyDept, pick(rng, CITIES.slice(0, 4)), pick(rng, ["Pagi", "Siang", "Malam"]), randInt(rng, 18, 22), late, ot, rate]);
    }
    return {
      seedCode,
      companyName,
      industry: "Manufacturing & HR Ops",
      stakeholderName,
      stakeholderRole: "Head of People Analytics",
      storyTitle: `Audit Absensi & Lembur ${companyName}`,
      storyBackground: `Mesin absensi dari 4 pabrik ${companyName} baru saja digabung ke satu file mentah. Hasil ekspor mengandung nama dengan spasi ganda, huruf kapital tidak seragam, serta label departemen berantakan.`,
      businessProblem: `Biaya lembur bulan lalu membengkak 22% melampaui anggaran, sementara angka keterlambatan di beberapa shift tidak pernah terpantau akurat karena formula COUNTIFS gagal membaca teks ber-spasi gaib.`,
      kpiTargets: [
        `Bersihkan nama & departemen memakai TRIM() + PROPER()/UPPER() tanpa mengubah data asli.`,
        `Hitung total jam lembur dan biaya lembur per departemen bersih.`,
        `Tandai karyawan dengan keterlambatan ≥ 3 kali untuk review HR bulanan.`,
      ],
      rowCount,
      columns,
      previewRows: rows.slice(0, 15),
      csvFile: buildCsv(columns, rows),
    };
  }

  if (projectId === "PRJ-INT-INV-003") {
    const companies = [
      "PT Sentosa Medika Distribusi",
      "PT Indo Sparepart Nusantara",
      "PT Agro Prima Supply",
      "PT Mega Elektronik Gudang",
    ] as const;
    const companyName = pick(rng, companies);
    const rowCount = randInt(rng, 150, 180);
    const warehouses = ["WH-Jakarta", "WH-Surabaya", "WH-Bandung", "WH-Medan"] as const;
    const classes = ["A", "B", "C"] as const;
    const columns = ["SKU_Code", "Warehouse", "ABC_Class", "Current_Stock", "Reorder_Point", "Avg_Daily_Usage", "Lead_Time_Days", "Unit_Cost", "Stock_Value"];
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const usage = randInt(rng, 2, 30);
      const lead = randInt(rng, 3, 14);
      const rop = usage * lead + randInt(rng, 10, 40);
      const stock = rng() < 0.28 ? Math.max(0, rop - randInt(rng, 10, 60)) : rop + randInt(rng, 5, 180);
      const unitCost = pick(rng, [25000, 48000, 95000, 165000, 240000, 410000]);
      rows.push([`INV-${padNum(i)}`, pick(rng, warehouses), pick(rng, classes), stock, rop, usage, lead, unitCost, stock * unitCost]);
    }
    return {
      seedCode,
      companyName,
      industry: "Supply Chain & Warehousing",
      stakeholderName,
      stakeholderRole: "Regional Inventory Manager",
      storyTitle: `Sistem Alert Reorder ${companyName}`,
      storyBackground: `Dalam dua bulan terakhir, ${companyName} kehilangan beberapa kontrak pelanggan besar akibat barang fast-moving kelas A mendadak habis (stockout), sementara modal tertahan di barang lambat laku.`,
      businessProblem: `Stok 4 gudang masih dipantau terpisah tanpa indikator peringatan dini otomatis. Tim pengadaan butuh sistem Reorder Alert & prioritas pembelian berbasis nilai persediaan.`,
      kpiTargets: [
        `Tandai status SKU: "CRITICAL REORDER" jika Current_Stock ≤ Reorder_Point, selain itu "SAFE".`,
        `Hitung total nilai persediaan berisiko stockout per gudang dan kelas ABC.`,
        `Susun daftar 10 SKU prioritas restock dengan estimasi nilai pengadaan.`,
      ],
      rowCount,
      columns,
      previewRows: rows.slice(0, 15),
      csvFile: buildCsv(columns, rows),
    };
  }

  if (projectId === "PRJ-ADV-FREIGHT-001") {
    const companies = [
      "PT Lintas Kilat Ekspedisi",
      "PT Samudra Kargo Nusantara",
      "PT Argo Freight Indonesia",
      "PT Nusantara Express Logistics",
    ] as const;
    const companyName = pick(rng, companies);
    const rowCount = randInt(rng, 285, 340);
    const services = ["*EXP*", "*COLD*", "*STD*"] as const;
    const svcClean = ["EXP-Air", "COLD-Chain", "STD-Land"] as const;
    const columns = ["AWB_No", "Ship_Date", "Origin", "Destination", "Service_Code", "Weight_Kg", "Promised_Days", "Actual_Days", "Freight_Rev", "Carrier_Cost"];
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const origin = pick(rng, ["Jakarta", "Surabaya", "Bandung"]);
      let dest = pick(rng, CITIES);
      if (dest === origin) dest = "Medan";
      const sIdx = randInt(rng, 0, 2);
      const wt = randInt(rng, 2, 48);
      const promised = sIdx === 0 ? 2 : sIdx === 1 ? 3 : randInt(rng, 4, 6);
      const actual = rng() < 0.24 ? promised + randInt(rng, 1, 4) : Math.max(1, promised - randInt(rng, 0, 1));
      const rate = sIdx === 0 ? 32000 : sIdx === 1 ? 45000 : 14000;
      const rev = wt * rate;
      const cost = Math.round(rev * (0.62 + rng() * 0.28));
      const codePrefix = svcClean[sIdx].split("-")[0];
      rows.push([`AWB-${padNum(i, 5)}`, randomDate(rng, 2026, 7, 12), origin, dest, `${codePrefix}-${randInt(rng, 10, 99)}`, wt, promised, actual, rev, cost]);
    }
    return {
      seedCode,
      companyName,
      industry: "Logistics & Cold-Chain",
      stakeholderName,
      stakeholderRole: "Director of Network SLA",
      storyTitle: `Analitik Margin & SLA ${companyName}`,
      storyBackground: `Klien korporat ritel & farmasi menuntut ketepatan waktu ketat dari ${companyName}. Penalti keterlambatan pada layanan rantai dingin (*COLD*) meningkat tajam pada paruh kedua tahun ini.`,
      businessProblem: `Dengan ratusan pengiriman lintas pulau, manajemen belum tahu rute dan jenis layanan mana yang paling sering melanggar SLA (Actual > Promised) sekaligus memakan margin terbesar.`,
      kpiTargets: [
        `Gunakan Two-Way INDEX/MATCH & IFERROR untuk memvalidasi tarif dasar antar rute & layanan.`,
        `Ringkas volume & On-Time Delivery (%) per wildcard layanan (${services.join(", ")}).`,
        `Tandai seluruh kiriman "Critical Delay" (terlambat ≥ 2 hari) untuk investigasi vendor.`,
      ],
      rowCount,
      columns,
      previewRows: rows.slice(0, 15),
      csvFile: buildCsv(columns, rows),
    };
  }

  if (projectId === "PRJ-ADV-SAAS-002") {
    const companies = [
      "PT Horizon Cloud Indonesia",
      "PT KaryaFlow SaaS",
      "PT AwanData Teknologi",
      "PT NexaSoft Enterprise",
    ] as const;
    const companyName = pick(rng, companies);
    const rowCount = randInt(rng, 280, 330);
    const plans = ["Starter", "Pro", "Enterprise"] as const;
    const cohorts = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"] as const;
    const columns = ["Account_ID", "Cohort_Month", "Plan", "Seats", "MRR_Prev", "MRR_Curr", "Status", "Support_Tickets"];
    const rows: (string | number)[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const plan = pick(rng, plans);
      const base = plan === "Starter" ? 1500000 : plan === "Pro" ? 4500000 : 12000000;
      const roll = rng();
      const status = roll < 0.14 ? "Churned" : roll < 0.3 ? "Expansion" : roll < 0.42 ? "Trial" : "Retained";
      const prev = status === "Trial" ? 0 : base;
      const curr = status === "Churned" ? 0 : status === "Expansion" ? Math.round(base * 1.35) : status === "Trial" ? 0 : base;
      rows.push([`ACC-${padNum(i, 4)}`, pick(rng, cohorts), plan, randInt(rng, 5, 120), prev, curr, status, randInt(rng, 0, 18)]);
    }
    return {
      seedCode,
      companyName,
      industry: "B2B SaaS & Subscription",
      stakeholderName,
      stakeholderRole: "VP Finance & Growth",
      storyTitle: `Pelacak MRR & Churn Cohort ${companyName}`,
      storyBackground: `Menjelang putaran pendanaan berikutnya, investor meminta ${companyName} menyajikan laporan Net Revenue Retention (NRR) dan peta cohort retensi pelanggan 6 bulan terakhir yang bersih dan dapat diaudit.`,
      businessProblem: `Data pelanggan bercampur antara akun Trial (MRR = 0), akun Expansion, dan akun Churned sehingga perhitungan ARPU dan churn rate manual kerap menghasilkan error #DIV/0! atau angka NRR menyesatkan.`,
      kpiTargets: [
        `Hitung New/Trial, Expansion, Retained, dan Churned MRR secara otomatis.`,
        `Hitung rasio Churn Rate & NRR yang aman dari #DIV/0! dengan IFERROR().`,
        `Susun ringkasan cohort per bulan & paket untuk mengidentifikasi segmen paling rentan churn.`,
      ],
      rowCount,
      columns,
      previewRows: rows.slice(0, 15),
      csvFile: buildCsv(columns, rows),
    };
  }

  // Default: PRJ-ADV-BUDGET-003
  const companies = [
    "PT Garuda Holdings Nusantara",
    "PT Bina Utama Group",
    "PT Mandala Korporat",
    "PT Tirta Kapital Indonesia",
  ] as const;
  const companyName = pick(rng, companies);
  const rowCount = randInt(rng, 290, 350);
  const depts = ["Marketing", "Engineering", "Operations", "Finance", "HR & GA", "Sales"] as const;
  const accounts = ["OPEX-Payroll", "OPEX-Ads", "OPEX-Cloud", "OPEX-Travel", "OPEX-Software", "CAPEX-Hardware"] as const;
  const columns = ["Entry_ID", "Month", "Department", "Cost_Center", "Account", "Budget_Amt", "Actual_Amt", "Variance_Amt"];
  const rows: (string | number)[][] = [];
  for (let i = 1; i <= rowCount; i++) {
    const budget = randInt(rng, 18, 180) * 1000000;
    const actual = Math.round(budget * (0.78 + rng() * 0.44));
    const dept = pick(rng, depts);
    rows.push([`BG-${padNum(i, 4)}`, `2026-${String(randInt(rng, 1, 12)).padStart(2, "0")}`, dept, `CC-${dept.slice(0, 3).toUpperCase()}`, pick(rng, accounts), budget, actual, budget - actual]);
  }
  return {
    seedCode,
    companyName,
    industry: "Corporate FP&A",
    stakeholderName,
    stakeholderRole: "Chief Financial Officer",
    storyTitle: `Budget vs Actual Variance Pack ${companyName}`,
    storyBackground: `Komite direksi ${companyName} akan mengesahkan anggaran tahun depan dalam 2 minggu. Realisasi biaya tahun berjalan di beberapa departemen tampak melampaui batas wajar.`,
    businessProblem: `Ratusan baris jurnal anggaran dan realisasi belum dipetakan menjadi status Favorable vs Unfavorable secara sistematis. CFO membutuhkan paket varians dinamis yang langsung menyorot pos over-budget > 10%.`,
    kpiTargets: [
      `Hitung Variance (Rp) & Variance (%) dengan perlindungan IFERROR untuk seluruh baris akun.`,
      `Pisahkan label "Favorable", "Unfavorable", dan "Alert Over-Budget (>10%)".`,
      `Rangkum 3 departemen dengan defisit anggaran terbesar dalam ringkasan eksekutif.`,
    ],
    rowCount,
    columns,
    previewRows: rows.slice(0, 15),
    csvFile: buildCsv(columns, rows),
  };
}
