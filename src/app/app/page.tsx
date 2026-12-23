"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENTS,
  LEADERBOARD_CATEGORIES,
  MAX_HIGHLIGHTED_BADGES,
  RARITY_POINTS,
  maskDisplayName,
  type Achievement,
} from "@/data/platformData";

type RouteKey = "dashboard" | "learn" | "projects" | "achievements" | "leaderboard" | "profile";
type AvatarFrame = "default" | "frame-purple-flame" | "frame-glitch-ice";
type AuthMode = "login" | "signup";

interface StoredUser {
  name: string;
  email: string;
  initials: string;
  mode: "registered" | "guest";
  createdAt: string;
}

interface ModuleDef {
  id: string;
  code: string;
  title: string;
  level: "Intermediate" | "Advanced";
  duration: string;
  summary: string;
  taskPrompt: string;
  validPrefixes: string[];
  answerExample: string;
  hints: string[];
  parts: { title: string; body: string; tip: string }[];
  rewardBadgeId?: string;
}

interface ProjectDef {
  id: string;
  code: string;
  title: string;
  level: "Intermediate" | "Advanced";
  pass: number;
  durationMin: number;
  skills: string;
  brief: string;
  tasks: { id: string; label: string; weight: number }[];
  rewardBadgeId: string;
}

interface ActiveProjectSession {
  id: string;
  startedAt: number;
  remainingSec: number;
  paused: boolean;
  pauseCount: number;
  checkedTasks: string[];
}

interface UserProgress {
  completedModuleParts: Record<string, number[]>;
  solvedModules: string[];
  completedProjects: { id: string; score: number; completedAt: string }[];
  earnedBadgeIds: string[];
  highlighted: string[];
  frame: AvatarFrame;
  excelVer: string;
  consents: { learning: boolean; project: boolean; ai: boolean; analytics: boolean };
  lbOptIn: boolean;
  activeProject: ActiveProjectSession | null;
  streakDays: number;
}

const USER_KEY = "excel_grid_user";
const THEME_KEY = "excel_grid_theme";
const progressKey = (email: string) => `excel_grid_progress_${email || "guest"}`;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function defaultProgress(): UserProgress {
  return {
    completedModuleParts: {},
    solvedModules: [],
    completedProjects: [],
    earnedBadgeIds: [],
    highlighted: [],
    frame: "default",
    excelVer: "Microsoft 365",
    consents: { learning: false, project: false, ai: false, analytics: false },
    lbOptIn: true,
    activeProject: null,
    streakDays: 0,
  };
}

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const NAV_ITEMS: { key: RouteKey; label: string; icon: string }[] = [
  { key: "dashboard", label: "Dashboard", icon: "⌂" },
  { key: "learn", label: "Learn", icon: "🧭" },
  { key: "projects", label: "Project Simulation", icon: "📊" },
  { key: "achievements", label: "Achievements", icon: "🏆" },
  { key: "leaderboard", label: "Leaderboard", icon: "🥇" },
  { key: "profile", label: "Profile & Privacy", icon: "⚙" },
];

const MODULES: ModuleDef[] = [
  {
    id: "mod-1",
    code: "MOD-01",
    title: "Lookup Modern: VLOOKUP & XLOOKUP",
    level: "Intermediate",
    duration: "25 mnt",
    summary: "Cari harga, nama produk, dan kategori secara akurat tanpa takut kolom bergeser.",
    taskPrompt: "Ambil Unit Price (kolom E) dari sheet 02_Product_Master berdasarkan SKU di sel E5.",
    validPrefixes: ["=XLOOKUP(", "=VLOOKUP("],
    answerExample: "=XLOOKUP(E5,'02_Product_Master'!$A$5:$A$16,'02_Product_Master'!$E$5:$E$16,0)",
    hints: [
      "Tier 1 (Conceptual · maks 90): Cocokkan nilai kunci E5 ke kolom SKU secara exact match.",
      "Tier 2 (Directional · maks 75): Pakai XLOOKUP(lookup, kolom_SKU, kolom_Harga) atau VLOOKUP(..., 5, FALSE).",
      "Tier 3 (Specific · maks 60): =XLOOKUP(E5,'02_Product_Master'!$A$5:$A$16,'02_Product_Master'!$E$5:$E$16,0)",
    ],
    rewardBadgeId: "a11",
    parts: [
      { title: "1. Tujuan & Konteks Bisnis", body: "Dalam laporan retail, data transaksi dan master harga dipisahkan agar rapi. Fungsi lookup menghubungkan keduanya otomatis tanpa salin manual.", tip: "Hindari hardcode harga langsung di tabel transaksi." },
      { title: "2. Anatomi Sintaks", body: "XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found]) jauh lebih aman daripada VLOOKUP karena tidak mengandalkan nomor indeks kolom.", tip: "Selalu kunci rentang referensi dengan $ ($A$5:$A$16)." },
      { title: "3. VLOOKUP vs XLOOKUP", body: "VLOOKUP hanya bisa mencari ke arah kanan dan rawan rusak saat ada kolom baru disisipkan. XLOOKUP bisa ke kiri/kanan dan punya nilai default error.", tip: "Gunakan VLOOKUP(..., FALSE) bila memakai Excel versi lama." },
      { title: "4. Worked Example", body: "Jika SKU 'SKU-104' ada di E5, rumus mencari posisi 'SKU-104' di Product Master lalu mengembalikan harga satuannya secara presisi.", tip: "Pastikan tidak ada spasi ekstra di awal/akhir SKU." },
      { title: "5. Jebakan & Error Umum", body: "Error #N/A biasanya muncul karena format teks vs angka berbeda atau spasi tersembunyi.", tip: "Gunakan TRIM() saat membersihkan data impor." },
      { title: "6. Latihan Terpandu + 3 Hints", body: "Tulis rumus di Live Formula Simulator di sebelah kanan. Maksimal 3 tingkat hint tersedia dengan batas skor 100 / 90 / 75 / 60.", tip: "Coba tanpa hint dulu untuk skor maksimal!" },
      { title: "7. Error Identification Check", body: "Jika rumus =VLOOKUP(E5,A5:E16,5) lupa menulis FALSE, Excel akan memakai approximate match dan mengembalikan harga yang salah.", tip: "Selalu wajibkan exact match untuk ID/SKU." },
      { title: "8. Checklist Siap Ujian", body: "Pastikan tidak ada #N/A, tidak ada angka hardcode, dan seluruh referensi memakai tanda dolar ($).", tip: "Cek ulang baris pertama dan terakhir." },
      { title: "9. Ringkasan Modul", body: "Selamat! Setelah menguasai XLOOKUP dan VLOOKUP, kamu siap melanjutkan ke agregasi bersyarat SUMIFS & COUNTIFS.", tip: "Tandai selesai untuk memperbarui progres." },
    ],
  },
  {
    id: "mod-2",
    code: "MOD-02",
    title: "Agregasi Bersyarat: SUMIFS & COUNTIFS",
    level: "Intermediate",
    duration: "25 mnt",
    summary: "Hitung total penjualan dan jumlah order berdasarkan banyak kriteria sekaligus.",
    taskPrompt: "Hitung total Revenue (kolom H) khusus wilayah Jakarta (kolom C) pada status 'Paid' (kolom I).",
    validPrefixes: ["=SUMIFS(", "=COUNTIFS("],
    answerExample: "=SUMIFS($H$5:$H$64,$C$5:$C$64,\"Jakarta\",$I$5:$I$64,\"Paid\")",
    hints: [
      "Tier 1 (Conceptual · maks 90): Gunakan fungsi jamak berakhiran S untuk banyak kriteria.",
      "Tier 2 (Directional · maks 75): Di SUMIFS, argumen pertama adalah sum_range (kolom angka), baru pasangan kriteria.",
      "Tier 3 (Specific · maks 60): =SUMIFS($H$5:$H$64,$C$5:$C$64,\"Jakarta\",$I$5:$I$64,\"Paid\")",
    ],
    rewardBadgeId: "a5",
    parts: [
      { title: "1. Tujuan & Konteks Bisnis", body: "Manajemen butuh ringkasan omzet per kota, per bulan, dan per status pembayaran dalam hitungan detik.", tip: "Jangan pakai Filter manual lalu lihat status bar." },
      { title: "2. Anatomi Sintaks", body: "SUMIFS(sum_range, criteria_range1, criteria1, ...) berbeda urutan dengan SUMIF karena range yang dijumlahkan ditaruh paling depan.", tip: "Pastikan jumlah baris sum_range sama persis dengan criteria_range." },
      { title: "3. SUMIFS vs COUNTIFS", body: "SUMIFS menjumlahkan nilai angka, sedangkan COUNTIFS menghitung berapa baris transaksi yang memenuhi syarat.", tip: "Kombinasikan keduanya untuk menghitung rata-rata tiket." },
      { title: "4. Worked Example", body: "Menghitung omzet Jakarta bulan Q4 menghasilkan KPI dinamis yang ikut berubah saat data baru ditambahkan.", tip: "Gunakan referensi sel dibanding menulis teks statis." },
      { title: "5. Jebakan & Error Umum", body: "Error #VALUE! muncul ketika panjang range kriteria tidak sama (misal H5:H60 vs C5:C64).", tip: "Selalu seragamkan nomor baris awal & akhir." },
      { title: "6. Latihan Terpandu + 3 Hints", body: "Coba susun rumus SUMIFS di simulator sebelah kanan sesuai instruksi.", tip: "Gunakan tanda kutip ganda untuk kriteria teks." },
      { title: "7. Error Identification Check", body: "Jika criteria ditulis >=3000000 tanpa tanda kutip, Excel akan menolak rumusnya.", tip: "Operator pembanding wajib dibungkus tanda kutip." },
      { title: "8. Checklist Siap Ujian", body: "Cek apakah total seluruh kota sama dengan grand total tabel transaksi.", tip: "Selisih Rp0 artinya agregasi bersih." },
      { title: "9. Ringkasan Modul", body: "SUMIFS & COUNTIFS adalah tulang punggung hampir semua dashboard operasional di Excel.", tip: "Lanjut ke MOD-03 untuk logika IF bersarang." },
    ],
  },
  {
    id: "mod-3",
    code: "MOD-03",
    title: "Logika Bisnis: IF, IFS & IFERROR",
    level: "Intermediate",
    duration: "20 mnt",
    summary: "Otomatiskan status target tercapai, bonus tier, dan penanganan error rapi.",
    taskPrompt: "Jika Margin (F5) ≥ 0.25 tampilkan \"Tercapai\", selain itu \"Evaluasi\".",
    validPrefixes: ["=IF(", "=IFS(", "=IFERROR("],
    answerExample: "=IF(F5>=0.25,\"Tercapai\",\"Evaluasi\")",
    hints: [
      "Tier 1 (Conceptual · maks 90): Uji satu kondisi logika dengan dua kemungkinan teks.",
      "Tier 2 (Directional · maks 75): Struktur IF(kondisi, nilai_jika_benar, nilai_jika_salah).",
      "Tier 3 (Specific · maks 60): =IF(F5>=0.25,\"Tercapai\",\"Evaluasi\")",
    ],
    rewardBadgeId: "a1",
    parts: [
      { title: "1. Tujuan & Konteks Bisnis", body: "Laporan eksekutif butuh label status cepat seperti 'High Value', 'On Track', atau 'Critical Delay'.", tip: "Keep label singkat dan konsisten." },
      { title: "2. Anatomi Sintaks", body: "IF(logical_test, value_if_true, value_if_false) menguji ekspresi benar/salah di setiap baris.", tip: "Pakai IFS() bila kondisi lebih dari 2 agar mudah dibaca." },
      { title: "3. Pembungkus IFERROR", body: "IFERROR(rumus, 0) menjaga tampilan laporan tetap bersih dari #N/A atau #DIV/0! saat data pembagi kosong.", tip: "Jangan pakai IFERROR untuk menyembunyikan bug rumus!" },
      { title: "4. Worked Example", body: "Penentuan tier komisi sales memakai batas omzet ≥ Rp3.000.000.", tip: "Tulis angka ambang di sel parameter khusus." },
      { title: "5. Jebakan & Error Umum", body: "Menulis 25% tanpa % atau menulis \"0.25\" sebagai teks membuat perbandingan meleset.", tip: "Pastikan tipe data sel berupa angka persentase." },
      { title: "6. Latihan Terpandu", body: "Uji logika IF kamu di Live Formula Simulator sebelah kanan.", tip: "Cek tanda koma/titik koma sesuai pengaturan Excel." },
      { title: "7. Error Identification Check", body: "Urutan kondisi pada Nested IF harus dari yang paling ketat ke paling longgar.", tip: "Mulai dari nilai tertinggi ke terendah." },
      { title: "8. Checklist Siap Ujian", body: "Uji nilai tepat di batas (boundary case) seperti 0.25 dan 0.249.", tip: "Pastikan >= vs > sesuai instruksi soal." },
      { title: "9. Ringkasan Modul", body: "Kamu sudah siap membangun kolom status otomatis di proyek simulasi.", tip: "Lanjut ke MOD-04." },
    ],
  },
  {
    id: "mod-4",
    code: "MOD-04",
    title: "Pembersihan Teks & Data Cleaning",
    level: "Intermediate",
    duration: "20 mnt",
    summary: "Rapikan spasi berantakan, kode SKU, dan kapitalisasi dengan TRIM, LEFT, UPPER.",
    taskPrompt: "Bersihkan spasi berlebih dari sel B5 lalu ubah menjadi huruf kapital semua.",
    validPrefixes: ["=UPPER(", "=TRIM("],
    answerExample: "=UPPER(TRIM(B5))",
    hints: [
      "Tier 1 (Conceptual · maks 90): Gabungkan fungsi pembersih spasi dan pengubah huruf besar.",
      "Tier 2 (Directional · maks 75): Bungkus TRIM(B5) di dalam fungsi UPPER(...).",
      "Tier 3 (Specific · maks 60): =UPPER(TRIM(B5))",
    ],
    rewardBadgeId: "a3",
    parts: [
      { title: "1. Mengapa Data Kotor Berbahaya", body: "Satu spasi ekstra di belakang 'Jakarta ' membuat SUMIFS dan VLOOKUP gagal mengenali kecocokan.", tip: "Selalu audit kolom teks sebelum agregasi." },
      { title: "2. TRIM & CLEAN", body: "TRIM menghapus spasi ganda & pinggir; CLEAN menghapus karakter non-cetak hasil ekspor ERP.", tip: "Kombinasikan TRIM(CLEAN(A2)) untuk impor kotor." },
      { title: "3. LEFT, RIGHT, MID", body: "Ekstrak kode wilayah atau kategori produk langsung dari ID transaksi panjang.", tip: "Sangat berguna untuk membuat kolom bantu PivotTable." },
      { title: "4. UPPER, LOWER, PROPER", body: "Seragamkan format nama kota dan kode SKU agar tabel konsisten.", tip: "Gunakan UPPER untuk kode, PROPER untuk nama orang." },
      { title: "5. Jebakan & Error Umum", body: "Angka yang disimpan sebagai teks tidak bisa dijumlahkan oleh SUM.", tip: "Pakai VALUE() atau Text to Columns." },
      { title: "6. Latihan Terpandu", body: "Coba gabungkan UPPER dan TRIM pada simulator di sebelah kanan.", tip: "Perhatikan urutan tanda kurung." },
      { title: "7. Error Identification Check", body: "Jangan menimpa data mentah langsung — simpan hasil bersih di kolom atau sheet terpisah.", tip: "Audit trail penting dalam dunia kerja." },
      { title: "8. Checklist Siap Ujian", body: "Pastikan tidak ada duplikasi semu akibat spasi atau huruf besar-kecil.", tip: "Gunakan Remove Duplicates dengan hati-hati." },
      { title: "9. Ringkasan Modul", body: "Data bersih = setengah masalah rumus selesai!", tip: "Lanjut ke modul Advanced MOD-05." },
    ],
  },
  {
    id: "mod-5",
    code: "MOD-05",
    title: "Two-Way INDEX/MATCH & IFERROR",
    level: "Advanced",
    duration: "35 mnt",
    summary: "Ambil nilai dari tabel matriks dua dimensi (baris & kolom dinamis) secara presisi.",
    taskPrompt: "Gunakan INDEX & MATCH dua arah untuk mencari tarif ongkir berdasarkan Kota (C5) & Layanan (D5).",
    validPrefixes: ["=INDEX(", "=IFERROR("],
    answerExample: "=IFERROR(INDEX($B$5:$F$12,MATCH(C5,$A$5:$A$12,0),MATCH(D5,$B$4:$F$4,0)),0)",
    hints: [
      "Tier 1 (Conceptual · maks 90): INDEX butuh nomor baris dan nomor kolom sekaligus.",
      "Tier 2 (Directional · maks 75): Pakai dua fungsi MATCH(..., 0) untuk mencari posisi baris dan kolom.",
      "Tier 3 (Specific · maks 60): =IFERROR(INDEX($B$5:$F$12,MATCH(C5,$A$5:$A$12,0),MATCH(D5,$B$4:$F$4,0)),0)",
    ],
    rewardBadgeId: "a12",
    parts: [
      { title: "1. Kapan Butuh Two-Way Lookup", body: "Matriks tarif logistik, diskon berjenjang, dan tabel komisi butuh pencarian di baris DAN kolom sekaligus.", tip: "Lebih fleksibel dari VLOOKUP statis." },
      { title: "2. Anatomi INDEX & MATCH", body: "INDEX(matrix, row_num, col_num) menerima hasil angka posisi dari dua MATCH terpisah.", tip: "Selalu isi match_type = 0 (exact match)." },
      { title: "3. Pembungkus IFERROR Aman", body: "Jika kombinasi rute belum terdaftar, kembalikan nilai 0 atau pesan 'Cek Tarif'.", tip: "Dokumentasikan fallback yang dipilih." },
      { title: "4. Worked Example (Freight Matrix)", body: "Mencari biaya ekspedisi Medan × Cold Chain dalam hitungan milidetik.", tip: "Uji silang secara manual pada 3 baris acak." },
      { title: "5. Jebakan Referensi Absolut", body: "Lupa mengunci $A$5:$A$12 atau $B$4:$F$4 membuat rumus melenceng saat diseret ke bawah.", tip: "Tekan F4 saat menyorot range." },
      { title: "6. Latihan Terpandu", body: "Tulis rumus INDEX/MATCH dua arah di simulator sebelah kanan.", tip: "Awali dengan =IFERROR( atau =INDEX(." },
      { title: "7. Wildcard & Kriteria Kompleks", body: "MATCH juga mendukung wildcard *EXP* dan *COLD* untuk kode layanan campuran.", tip: "Bermanfaat di proyek Freight SLA." },
      { title: "8. Checklist Siap Ujian", body: "Tidak ada #REF!, #N/A, atau nilai salah akibat header tidak sama.", tip: "Cek ejaan header matriks." },
      { title: "9. Ringkasan Modul", body: "Luar biasa! Kamu telah menyentuh level rumus Advanced.", tip: "Lanjut ke MOD-06 PivotTable & Reporting." },
    ],
  },
  {
    id: "mod-6",
    code: "MOD-06",
    title: "Dynamic Reporting & PivotTable",
    level: "Advanced",
    duration: "30 mnt",
    summary: "Ubah ribuan baris transaksi menjadi ringkasan manajemen dan SLA interaktif.",
    taskPrompt: "Simulasikan metrik margin (%) dari Total Profit (K5) dibagi Total Revenue (J5) aman dari pembagian nol.",
    validPrefixes: ["=IFERROR("],
    answerExample: "=IFERROR(K5/J5,0)",
    hints: [
      "Tier 1 (Conceptual · maks 90): Bungkus pembagian Profit/Revenue agar tidak muncul #DIV/0!.",
      "Tier 2 (Directional · maks 75): Gunakan IFERROR(pembilang/penyebut, 0).",
      "Tier 3 (Specific · maks 60): =IFERROR(K5/J5,0)",
    ],
    rewardBadgeId: "a27",
    parts: [
      { title: "1. Dari Data ke Insight", body: "PivotTable merangkum ribuan baris tanpa rumus panjang dan siap difilter dengan Slicer.", tip: "Selalu ubah sumber data jadi Excel Table (Ctrl+T)." },
      { title: "2. Struktur Rows, Columns, Values", body: "Taruh kategori di Rows, periode di Columns, dan KPI numerik di Values.", tip: "Hindari menumpuk terlalu banyak field di Rows." },
      { title: "3. Calculated Field & Margin", body: "Hitung Blended Margin dari SUM(Profit)/SUM(Revenue), bukan rata-rata persentase baris.", tip: "Rata-rata dari persentase bisa menyesatkan!" },
      { title: "4. Slicer & Filter Interaktif", body: "Slicer memudahkan stakeholder memfilter wilayah atau layanan dalam satu klik.", tip: "Hubungkan Slicer ke semua Pivot terkait." },
      { title: "5. Conditional Formatting SLA", body: "Tandai otomatis pengiriman kritis atau margin di bawah ambang agar langsung mencolok.", tip: "Gunakan palet lembut agar profesional." },
      { title: "6. Latihan Terpandu", body: "Tulis rumus rasio margin aman error di simulator sebelah kanan.", tip: "Gunakan =IFERROR(K5/J5,0)." },
      { title: "7. Audit Sebelum Presentasi", body: "Pastikan kamu menekan Refresh All setiap kali data sumber berubah.", tip: "Jangan lupa cek total Grand Total." },
      { title: "8. Checklist Eksekutif", body: "Format angka rapi (Rp / %), judul jelas, dan highlight 3 temuan teratas.", tip: "Stakeholder baca kesimpulan dulu baru detail." },
      { title: "9. Ringkasan Modul", body: "Kurikulum inti lengkap! Kamu siap menaklukkan seluruh Project Simulation.", tip: "Buka menu Project Simulation." },
    ],
  },
];

const PROJECTS: ProjectDef[] = [
  {
    id: "PRJ-INT-RETAIL-001",
    code: "INT-01",
    title: "Q4 Retail Sales Performance",
    level: "Intermediate",
    pass: 70,
    durationMin: 90,
    skills: "VLOOKUP/XLOOKUP, SUMIFS, COUNTIFS, IF",
    brief: "Susun laporan performa penjualan ritel Q4 dari 60 transaksi multi-kota (Jakarta, Bandung, Surabaya, Medan) dan hitung Blended Margin per wilayah.",
    tasks: [
      { id: "t1", label: "Lookup Unit Price & Unit Cost dari Product Master tanpa #N/A", weight: 25 },
      { id: "t2", label: "Hitung Revenue, COGS, dan Gross Profit per transaksi", weight: 20 },
      { id: "t3", label: "Rekap per wilayah memakai SUMIFS & COUNTIFS", weight: 30 },
      { id: "t4", label: "Tandai order High Value (≥ Rp3.000.000) & Conditional Formatting", weight: 25 },
    ],
    rewardBadgeId: "a8",
  },
  {
    id: "PRJ-INT-HR-002",
    code: "INT-02",
    title: "HR Attendance & Overtime Audit",
    level: "Intermediate",
    pass: 70,
    durationMin: 75,
    skills: "COUNTIFS, SUMIFS, IF, Text Cleaning",
    brief: "Audit data absensi bulanan 120 karyawan: bersihkan spasi nama departemen, hitung keterlambatan, dan kalkulasi lembur otomatis.",
    tasks: [
      { id: "t1", label: "Bersihkan format teks departemen dengan TRIM/PROPER", weight: 20 },
      { id: "t2", label: "Hitung jumlah hadir, izin, dan telat per divisi", weight: 30 },
      { id: "t3", label: "Otomatiskan status potongan/lembur dengan IF/IFS", weight: 30 },
      { id: "t4", label: "Validasi total jam lembur terhadap anggaran HR", weight: 20 },
    ],
    rewardBadgeId: "a6",
  },
  {
    id: "PRJ-INT-INV-003",
    code: "INT-03",
    title: "Inventory Reorder & Stock Alert",
    level: "Intermediate",
    pass: 70,
    durationMin: 80,
    skills: "XLOOKUP, SUMIFS, IF, Conditional Formatting",
    brief: "Bangun monitor stok gudang multi-SKU untuk mendeteksi barang kritis sebelum kehabisan stok (stockout) dan hitung nilai persediaan.",
    tasks: [
      { id: "t1", label: "Tarik Safety Stock & Lead Time dari Master SKU", weight: 25 },
      { id: "t2", label: "Hitung saldo stok akhir dari barang masuk & keluar", weight: 25 },
      { id: "t3", label: "Buat status 'Reorder Now' otomatis berbasis IF", weight: 25 },
      { id: "t4", label: "Format peringatan merah lembut untuk stok kritis", weight: 25 },
    ],
    rewardBadgeId: "a15",
  },
  {
    id: "PRJ-ADV-FREIGHT-001",
    code: "ADV-01",
    title: "Regional Freight Margin & SLA",
    level: "Advanced",
    pass: 80,
    durationMin: 120,
    skills: "Two-Way INDEX/MATCH, IFERROR, Wildcards, PivotTable",
    brief: "Analisis 72 pengiriman logistik lintas kota dengan matriks tarif dua arah, deteksi Critical Delay, dan ringkasan layanan *EXP* / *COLD* / *STD*.",
    tasks: [
      { id: "t1", label: "Tarik tarif pengiriman via Two-Way INDEX/MATCH + IFERROR", weight: 30 },
      { id: "t2", label: "Klasifikasikan layanan dengan wildcard *EXP*, *COLD*, *STD*", weight: 25 },
      { id: "t3", label: "Identifikasi 5 Critical Delays dan penalti SLA", weight: 20 },
      { id: "t4", label: "Sajikan ringkasan margin & rekomendasi di PivotTable", weight: 25 },
    ],
    rewardBadgeId: "a19",
  },
  {
    id: "PRJ-ADV-SAAS-002",
    code: "ADV-02",
    title: "SaaS MRR & Churn Cohort Tracker",
    level: "Advanced",
    pass: 80,
    durationMin: 110,
    skills: "INDEX/MATCH, SUMIFS, IFERROR, Cohort Matrix",
    brief: "Susun laporan retensi pelanggan bulanan (cohort), hitung Net Revenue Retention, dan identifikasi segmen dengan churn tertinggi.",
    tasks: [
      { id: "t1", label: "Hitung New, Expansion, dan Churned MRR bulanan", weight: 30 },
      { id: "t2", label: "Bangun matriks retensi cohort dinamis", weight: 30 },
      { id: "t3", label: "Tentukan ARPU & Churn Rate aman #DIV/0!", weight: 20 },
      { id: "t4", label: "Highlight 3 temuan bisnis untuk presentasi manajemen", weight: 20 },
    ],
    rewardBadgeId: "a21",
  },
  {
    id: "PRJ-ADV-BUDGET-003",
    code: "ADV-03",
    title: "Budget vs Actual Variance Pack",
    level: "Advanced",
    pass: 80,
    durationMin: 120,
    skills: "INDEX/MATCH, Nested IF, PivotTable, Variance",
    brief: "Bandingkan realisasi biaya dengan anggaran per departemen, pisahkan Favorable vs Unfavorable Variance, dan siapkan ringkasan eksekutif.",
    tasks: [
      { id: "t1", label: "Mapping akun GL ke departemen dengan lookup presisi", weight: 25 },
      { id: "t2", label: "Hitung Variance (Rp) & Variance (%) dengan IFERROR", weight: 25 },
      { id: "t3", label: "Label Favorable/Unfavorable sesuai jenis akun (Rev/Cost)", weight: 25 },
      { id: "t4", label: "Rangkum deviasi terbesar >10% untuk review direksi", weight: 25 },
    ],
    rewardBadgeId: "a23",
  },
];

/** Distinct 340x520 SVG card frame architecture per rarity tier + unique Mythical animations */
function buildVerticalBadgeSVG(a: Achievement): string {
  const pts = RARITY_POINTS[a.rarity];
  const isMythic = a.rarity === "Mythical";
  const isLeg = a.rarity === "Legendary";
  const isIce = a.id === "a27";
  const title = a.title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const desc = a.desc.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  if (a.rarity === "Common") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="520" viewBox="0 0 340 520">
      <rect width="340" height="520" rx="26" fill="#CBD5E1"/>
      <rect x="6" y="6" width="328" height="508" rx="21" fill="#F8FAFC"/>
      <rect x="18" y="18" width="304" height="484" rx="14" fill="none" stroke="#94A3B8" stroke-width="1" stroke-dasharray="4 4"/>
      <text x="170" y="56" text-anchor="middle" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="800" letter-spacing="2.4">COMMON • ${pts} PTS</text>
      <circle cx="170" cy="162" r="56" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
      <text x="170" y="180" text-anchor="middle" font-size="50">${a.icon}</text>
      <text x="170" y="274" text-anchor="middle" fill="#0F172A" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title.slice(0, 26)}</text>
      <text x="170" y="300" text-anchor="middle" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${a.cat.toUpperCase()}</text>
      <foreignObject x="32" y="328" width="276" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#475569;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="48" y1="454" x2="292" y2="454" stroke="#CBD5E1"/>
      <text x="170" y="482" text-anchor="middle" fill="#94A3B8" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">EXCEL / GRID • STANDARD</text>
    </svg>`;
  }

  if (a.rarity === "Uncommon") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="520" viewBox="0 0 340 520">
      <defs>
        <linearGradient id="uncBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#062825"/><stop offset="100%" stop-color="#0D3B36"/></linearGradient>
        <linearGradient id="uncEdge" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34D399"/><stop offset="100%" stop-color="#14B8A6"/></linearGradient>
      </defs>
      <rect width="340" height="520" rx="26" fill="url(#uncEdge)"/>
      <rect x="6" y="6" width="328" height="508" rx="21" fill="url(#uncBg)"/>
      <path d="M22 52 V22 H52 M288 22 H318 V52 M22 468 V498 H52 M288 498 H318 V468" fill="none" stroke="#5EEAD4" stroke-width="2.5" stroke-linecap="round"/>
      <text x="170" y="56" text-anchor="middle" fill="#5EEAD4" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="800" letter-spacing="2.4">UNCOMMON • ${pts} PTS</text>
      <rect x="114" y="106" width="112" height="112" rx="26" transform="rotate(45 170 162)" fill="#14B8A6" fill-opacity="0.16" stroke="#5EEAD4" stroke-width="2"/>
      <text x="170" y="180" text-anchor="middle" font-size="50">${a.icon}</text>
      <text x="170" y="276" text-anchor="middle" fill="#ECFDF5" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title.slice(0, 26)}</text>
      <text x="170" y="302" text-anchor="middle" fill="#5EEAD4" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${a.cat.toUpperCase()}</text>
      <foreignObject x="32" y="328" width="276" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#CCFBF1;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="48" y1="454" x2="292" y2="454" stroke="#5EEAD4" stroke-opacity="0.35"/>
      <text x="170" y="482" text-anchor="middle" fill="#99F6E4" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">EXCEL / GRID • EMERALD FRAME</text>
    </svg>`;
  }

  if (a.rarity === "Rare") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="520" viewBox="0 0 340 520">
      <defs>
        <linearGradient id="rareBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0D1F4B"/><stop offset="100%" stop-color="#09132B"/></linearGradient>
        <linearGradient id="rareEdge" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#93C5FD"/><stop offset="50%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#60A5FA"/></linearGradient>
      </defs>
      <rect width="340" height="520" rx="28" fill="url(#rareEdge)"/>
      <rect x="6" y="6" width="328" height="508" rx="23" fill="url(#rareBg)"/>
      <rect x="16" y="16" width="308" height="488" rx="16" fill="none" stroke="#60A5FA" stroke-width="1.5" stroke-opacity="0.7"/>
      <polygon points="32,24 38,32 32,40 26,32" fill="#93C5FD"/>
      <polygon points="308,24 314,32 308,40 302,32" fill="#93C5FD"/>
      <polygon points="32,480 38,488 32,496 26,488" fill="#93C5FD"/>
      <polygon points="308,480 314,488 308,496 302,488" fill="#93C5FD"/>
      <text x="170" y="58" text-anchor="middle" fill="#93C5FD" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="800" letter-spacing="2.4">RARE • ${pts} PTS</text>
      <polygon points="170,96 226,128 226,192 170,224 114,192 114,128" fill="#2563EB" fill-opacity="0.22" stroke="#93C5FD" stroke-width="2.5"/>
      <text x="170" y="180" text-anchor="middle" font-size="50">${a.icon}</text>
      <text x="170" y="276" text-anchor="middle" fill="#EFF6FF" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title.slice(0, 26)}</text>
      <text x="170" y="302" text-anchor="middle" fill="#93C5FD" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${a.cat.toUpperCase()}</text>
      <foreignObject x="32" y="328" width="276" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#DBEAFE;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="56" y1="452" x2="284" y2="452" stroke="#60A5FA" stroke-opacity="0.45"/>
      <text x="170" y="482" text-anchor="middle" fill="#93C5FD" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">EXCEL / GRID • SAPPHIRE BEZEL</text>
    </svg>`;
  }

  if (a.rarity === "Epic") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="520" viewBox="0 0 340 520">
      <defs>
        <linearGradient id="epicBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22113B"/><stop offset="100%" stop-color="#120721"/></linearGradient>
        <linearGradient id="epicEdge" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F0ABFC"/><stop offset="50%" stop-color="#9333EA"/><stop offset="100%" stop-color="#C084FC"/></linearGradient>
        <radialGradient id="epicGlow" cx="50%" cy="32%" r="45%"><stop offset="0%" stop-color="#C084FC" stop-opacity="0.42"/><stop offset="100%" stop-color="#120721" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="340" height="520" rx="28" fill="url(#epicEdge)"/>
      <rect x="7" y="7" width="326" height="506" rx="22" fill="url(#epicBg)"/>
      <rect x="7" y="7" width="326" height="506" rx="22" fill="url(#epicGlow)"/>
      <path d="M18 60 L38 22 H302 L322 60 V460 L302 498 H38 L18 460 Z" fill="none" stroke="#D8B4FE" stroke-width="1.5" stroke-opacity="0.6"/>
      <circle cx="170" cy="24" r="5" fill="#F0ABFC"/>
      <text x="170" y="60" text-anchor="middle" fill="#E9D5FF" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="800" letter-spacing="2.6">EPIC • ${pts} PTS</text>
      <circle cx="170" cy="162" r="64" fill="none" stroke="#D8B4FE" stroke-width="1.2" stroke-dasharray="6 4"/>
      <circle cx="170" cy="162" r="54" fill="#9333EA" fill-opacity="0.25" stroke="#E879F9" stroke-width="2.5"/>
      <text x="170" y="180" text-anchor="middle" font-size="52">${a.icon}</text>
      <text x="170" y="276" text-anchor="middle" fill="#FAF5FF" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title.slice(0, 26)}</text>
      <text x="170" y="302" text-anchor="middle" fill="#D8B4FE" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${a.cat.toUpperCase()}</text>
      <foreignObject x="32" y="328" width="276" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#E9D5FF;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="48" y1="454" x2="292" y2="454" stroke="#E879F9" stroke-opacity="0.4"/>
      <text x="170" y="482" text-anchor="middle" fill="#D8B4FE" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">EXCEL / GRID • AMETHYST CREST</text>
    </svg>`;
  }

  if (isLeg) {
    // Rotating golden sunrays + gold dust motes + diagonal glossy gold foil sweep
    return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="520" viewBox="0 0 340 520">
      <defs>
        <linearGradient id="legEdge" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FDE68A"><animate attributeName="stop-color" values="#FDE68A;#B45309;#FEF08A;#FDE68A" dur="4s" repeatCount="indefinite"/></stop>
          <stop offset="50%" stop-color="#D97706"/>
          <stop offset="100%" stop-color="#FEF08A"><animate attributeName="stop-color" values="#FEF08A;#D97706;#FDE68A;#FEF08A" dur="4s" repeatCount="indefinite"/></stop>
        </linearGradient>
        <linearGradient id="legBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#311F04"/><stop offset="55%" stop-color="#1B1103"/><stop offset="100%" stop-color="#281803"/></linearGradient>
        <linearGradient id="goldSheen" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
          <stop offset="50%" stop-color="#FEF3C7" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="legClip"><rect x="8" y="8" width="324" height="504" rx="22"/></clipPath>
      </defs>
      <rect width="340" height="520" rx="28" fill="url(#legEdge)"/>
      <rect x="8" y="8" width="324" height="504" rx="22" fill="url(#legBg)"/>
      <g clip-path="url(#legClip)">
        <g transform="translate(170,162)">
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="22s" repeatCount="indefinite"/>
            <polygon points="0,0 -28,-220 28,-220" fill="#FDE68A" fill-opacity="0.09"/>
            <polygon points="0,0 160,-150 200,-95" fill="#FDE68A" fill-opacity="0.08"/>
            <polygon points="0,0 220,-28 220,28" fill="#FDE68A" fill-opacity="0.08"/>
            <polygon points="0,0 150,160 95,200" fill="#FDE68A" fill-opacity="0.07"/>
            <polygon points="0,0 -28,220 28,220" fill="#FDE68A" fill-opacity="0.09"/>
            <polygon points="0,0 -160,150 -200,95" fill="#FDE68A" fill-opacity="0.08"/>
            <polygon points="0,0 -220,-28 -220,28" fill="#FDE68A" fill-opacity="0.08"/>
            <polygon points="0,0 -150,-160 -95,-200" fill="#FDE68A" fill-opacity="0.07"/>
          </g>
        </g>
        <circle cx="52" cy="430" r="3" fill="#FEF08A"><animate attributeName="cy" values="465;85;465" dur="5.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.95;0" dur="5.8s" repeatCount="indefinite"/></circle>
        <circle cx="288" cy="410" r="2.8" fill="#FBBF24"><animate attributeName="cy" values="455;75;455" dur="4.9s" begin="-1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0" dur="4.9s" begin="-1.8s" repeatCount="indefinite"/></circle>
        <circle cx="115" cy="450" r="2.2" fill="#FDE68A"><animate attributeName="cy" values="475;140;475" dur="6.4s" begin="-3.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.85;0" dur="6.4s" begin="-3.2s" repeatCount="indefinite"/></circle>
        <rect x="-140" y="0" width="90" height="560" fill="url(#goldSheen)" transform="skewX(-22)">
          <animate attributeName="x" values="-180;520" dur="4.2s" repeatCount="indefinite"/>
        </rect>
      </g>
      <rect x="18" y="18" width="304" height="484" rx="16" fill="none" stroke="#FBBF24" stroke-width="1.4" stroke-opacity="0.7"/>
      <text x="170" y="56" text-anchor="middle" fill="#FDE68A" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="900" letter-spacing="2.8">★ LEGENDARY • ${pts} PTS ★</text>
      <circle cx="170" cy="162" r="68" fill="none" stroke="#FDE68A" stroke-width="1" stroke-dasharray="3 5" stroke-opacity="0.8"/>
      <circle cx="170" cy="162" r="56" fill="#D97706" fill-opacity="0.24" stroke="url(#legEdge)" stroke-width="3"/>
      <text x="170" y="181" text-anchor="middle" font-size="54">${a.icon}</text>
      <text x="170" y="276" text-anchor="middle" fill="#FEF3C7" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="900">${title.slice(0, 25)}</text>
      <rect x="88" y="290" width="164" height="22" rx="11" fill="#F59E0B" fill-opacity="0.22" stroke="#FBBF24" stroke-opacity="0.5"/>
      <text x="170" y="305" text-anchor="middle" fill="#FDE68A" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800">${a.cat.toUpperCase()}</text>
      <foreignObject x="32" y="328" width="276" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#FEF3C7;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="44" y1="454" x2="296" y2="454" stroke="#FBBF24" stroke-opacity="0.45"/>
      <text x="170" y="482" text-anchor="middle" fill="#FDE68A" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="800" letter-spacing="1.8">EXCEL / GRID • IMPERIAL GOLD</text>
    </svg>`;
  }

  // MYTHICAL: Animated iridescent holographic frame + title + unique elemental FX (Purple Flame vs Glitch Ice)
  const bg = isIce ? "#061524" : "#150726";
  const elementalFX = isIce
    ? `<g opacity="0.9">
        <polygon points="56,50 61,63 56,76 51,63" fill="#BAE6FD"><animateTransform attributeName="transform" type="translate" values="0 -20;0 460" dur="5.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.95;0" dur="5.6s" repeatCount="indefinite"/></polygon>
        <polygon points="282,90 288,105 282,120 276,105" fill="#38BDF8"><animateTransform attributeName="transform" type="translate" values="0 -30;0 410" dur="6.4s" begin="-2.1s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0" dur="6.4s" begin="-2.1s" repeatCount="indefinite"/></polygon>
        <rect x="18" y="102" width="120" height="3" fill="#22D3EE" opacity="0"><animate attributeName="opacity" values="0;0;0.95;0;0" dur="2.1s" repeatCount="indefinite"/></rect>
        <rect x="205" y="388" width="110" height="3" fill="#E0F2FE" opacity="0"><animate attributeName="opacity" values="0;0;0.9;0;0" dur="2.6s" begin="-0.8s" repeatCount="indefinite"/></rect>
        <path d="M16 16 L46 38 L24 62 M324 16 L294 38 L316 62 M16 504 L46 482 M324 504 L294 482" fill="none" stroke="#7DD3FC" stroke-width="2" stroke-opacity="0.75"/>
      </g>`
    : `<g>
        <path d="M72 496 Q60 450 82 418 Q90 448 104 434 Q112 468 96 496 Z" fill="#A855F7" opacity="0.55"><animate attributeName="opacity" values="0.35;0.75;0.35" dur="1.4s" repeatCount="indefinite"/></path>
        <path d="M236 496 Q226 462 246 426 Q258 450 268 416 Q284 456 266 496 Z" fill="#E879F9" opacity="0.48"><animate attributeName="opacity" values="0.3;0.7;0.3" dur="1.15s" begin="-0.4s" repeatCount="indefinite"/></path>
        <circle cx="80" cy="460" r="3.6" fill="#F5D0FE"><animate attributeName="cy" values="486;110;486" dur="3.9s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3.9s" repeatCount="indefinite"/></circle>
        <circle cx="258" cy="470" r="3.2" fill="#E879F9"><animate attributeName="cy" values="490;95;490" dur="3.4s" begin="-1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3.4s" begin="-1.3s" repeatCount="indefinite"/></circle>
        <circle cx="172" cy="480" r="2.8" fill="#C084FC"><animate attributeName="cy" values="496;160;496" dur="4.4s" begin="-2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0" dur="4.4s" begin="-2.2s" repeatCount="indefinite"/></circle>
      </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="520" viewBox="0 0 340 520">
    <defs>
      <linearGradient id="holo" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FF7CE5"><animate attributeName="stop-color" values="#FF7CE5;#38BDF8;#6EE7B7;#FDE047;#A855F7;#FF7CE5" dur="4s" repeatCount="indefinite"/></stop>
        <stop offset="50%" stop-color="#38BDF8"><animate attributeName="stop-color" values="#38BDF8;#6EE7B7;#FDE047;#A855F7;#FF7CE5;#38BDF8" dur="4s" repeatCount="indefinite"/></stop>
        <stop offset="100%" stop-color="#FDE047"><animate attributeName="stop-color" values="#FDE047;#A855F7;#FF7CE5;#38BDF8;#6EE7B7;#FDE047" dur="4s" repeatCount="indefinite"/></stop>
      </linearGradient>
      <linearGradient id="holoSheen" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
        <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="myClip"><rect x="8" y="8" width="324" height="504" rx="22"/></clipPath>
    </defs>
    <rect width="340" height="520" rx="28" fill="url(#holo)"/>
    <rect x="8" y="8" width="324" height="504" rx="22" fill="${bg}"/>
    <g clip-path="url(#myClip)">
      ${elementalFX}
      <rect x="-150" y="0" width="95" height="560" fill="url(#holoSheen)" transform="skewX(-24)">
        <animate attributeName="x" values="-180;520" dur="3.6s" repeatCount="indefinite"/>
      </rect>
    </g>
    <text x="170" y="56" text-anchor="middle" fill="url(#holo)" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="900" letter-spacing="2.6">◆ MYTHICAL • ${pts} PTS ◆</text>
    <circle cx="170" cy="160" r="68" fill="none" stroke="url(#holo)" stroke-width="1.2" stroke-dasharray="6 4"/>
    <circle cx="170" cy="160" r="56" fill="${isIce ? "#0284C7" : "#7E22CE"}" fill-opacity="0.28" stroke="url(#holo)" stroke-width="3"/>
    <text x="170" y="179" text-anchor="middle" font-size="56">${a.icon}</text>
    <text x="170" y="274" text-anchor="middle" fill="url(#holo)" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="900">${title.slice(0, 25)}</text>
    <text x="170" y="302" text-anchor="middle" fill="${isIce ? "#7DD3FC" : "#F0ABFC"}" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="800">${a.cat.toUpperCase()}</text>
    <foreignObject x="30" y="328" width="280" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#E2E8F0;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
    <line x1="44" y1="454" x2="296" y2="454" stroke="url(#holo)" stroke-opacity="0.55"/>
    <text x="170" y="482" text-anchor="middle" fill="${isIce ? "#7DD3FC" : "#E9D5FF"}" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="800" letter-spacing="1.7">${isIce ? "EXCLUSIVE • GLITCH ICE FRAME" : "EXCLUSIVE • PURPLE FLAME FRAME"}</text>
  </svg>`;
}

/** Real SVG animated avatar overlay for Mythical frames */
function AvatarWithFrame({
  initials,
  frame,
  size = "md",
}: {
  initials: string;
  frame: AvatarFrame;
  size?: "sm" | "lg";
}) {
  const dim = size === "lg" ? "w-20 h-20 text-xl" : "w-9 h-9 text-[11px]";
  const ring =
    frame === "frame-purple-flame"
      ? "frame-purple-flame"
      : frame === "frame-glitch-ice"
        ? "frame-glitch-ice"
        : "bg-slate-300 dark:bg-slate-700";

  return (
    <div className={`relative shrink-0 ${dim}`}>
      {frame === "frame-purple-flame" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10 overflow-visible">
          <path d="M50 2 C43 18 38 14 40 28 C47 22 54 22 60 28 C62 14 57 18 50 2 Z" fill="#C084FC" opacity="0.95">
            <animate attributeName="opacity" values="0.65;1;0.65" dur="0.9s" repeatCount="indefinite" />
          </path>
          <path d="M24 18 C19 28 16 26 20 38 C26 33 30 30 31 24 Z" fill="#A855F7" opacity="0.85">
            <animate attributeName="opacity" values="0.5;0.95;0.5" dur="0.75s" repeatCount="indefinite" />
          </path>
          <path d="M76 18 C81 28 84 26 80 38 C74 33 70 30 69 24 Z" fill="#E879F9" opacity="0.85">
            <animate attributeName="opacity" values="0.55;1;0.55" dur="1.05s" repeatCount="indefinite" />
          </path>
          <circle cx="36" cy="10" r="2.2" fill="#F5D0FE">
            <animate attributeName="cy" values="18;-6;18" dur="1.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;0" dur="1.6s" repeatCount="indefinite" />
          </circle>
          <circle cx="66" cy="12" r="2" fill="#E879F9">
            <animate attributeName="cy" values="20;-8;20" dur="1.9s" begin="-0.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;0" dur="1.9s" begin="-0.6s" repeatCount="indefinite" />
          </circle>
        </svg>
      )}
      {frame === "frame-glitch-ice" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10 overflow-visible">
          <polygon points="50,-2 55,10 50,18 45,10" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
          <polygon points="6,44 14,50 6,56 -2,50" fill="#7DD3FC" opacity="0.9" />
          <polygon points="94,44 102,50 94,56 86,50" fill="#7DD3FC" opacity="0.9" />
          <rect x="2" y="28" width="24" height="3" fill="#22D3EE" opacity="0">
            <animate attributeName="opacity" values="0;0;0.95;0;0" dur="2.1s" repeatCount="indefinite" />
          </rect>
          <rect x="74" y="68" width="24" height="3" fill="#E0F2FE" opacity="0">
            <animate attributeName="opacity" values="0;0;0.95;0;0" dur="2.5s" begin="-0.7s" repeatCount="indefinite" />
          </rect>
        </svg>
      )}
      <div className={`w-full h-full rounded-full p-[3px] flex items-center justify-center ${ring}`}>
        <div className="w-full h-full rounded-full bg-brand-light text-white font-black flex items-center justify-center">
          {initials}
        </div>
      </div>
    </div>
  );
}

export default function PlatformAppPage() {
  const [route, setRoute] = useState<RouteKey>("dashboard");
  const [dark, setDark] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState<string>("");

  // Session state
  const [user, setUser] = useState<StoredUser | null>(null);
  const [prog, setProg] = useState<UserProgress>(defaultProgress());
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signup");
  const [fullNameInput, setFullNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [editName, setEditName] = useState("");

  // Learn state
  const [activeModId, setActiveModId] = useState<string>("mod-1");
  const [activePartIdx, setActivePartIdx] = useState<number>(0);
  const [formula, setFormula] = useState("");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [simResult, setSimResult] = useState("");

  // Projects state
  const [projFilter, setProjFilter] = useState<"All" | "Intermediate" | "Advanced">("All");
  const [openProjectView, setOpenProjectView] = useState(false);

  // Achievements & 3D Tilt modal state
  const [achCat, setAchCat] = useState<string>("All");
  const [selectedAch, setSelectedAch] = useState<Achievement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number; active: boolean }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    active: false,
  });

  // Leaderboard state
  const [lbCat, setLbCat] = useState<string>("Project Performance");
  const [lbPeriod, setLbPeriod] = useState<string>("Monthly");

  // Load user & theme on mount
  useEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) === "dark") {
        setDark(true);
        document.documentElement.classList.add("dark");
      }
      const rawUser = localStorage.getItem(USER_KEY);
      if (rawUser) {
        const parsed: StoredUser = JSON.parse(rawUser);
        setUser(parsed);
        setEditName(parsed.name === "Tamu" ? "" : parsed.name);
        const rawProg = localStorage.getItem(progressKey(parsed.email));
        setProg(rawProg ? { ...defaultProgress(), ...JSON.parse(rawProg) } : defaultProgress());
      } else {
        const rawProg = localStorage.getItem(progressKey("guest"));
        setProg(rawProg ? { ...defaultProgress(), ...JSON.parse(rawProg) } : defaultProgress());
      }
    } catch {
      // ignore
    }
  }, []);

  // Save per-user progress automatically
  useEffect(() => {
    try {
      const key = progressKey(user?.email || "guest");
      localStorage.setItem(key, JSON.stringify(prog));
    } catch {
      // ignore
    }
  }, [prog, user]);

  // Live countdown ticker for active project when NOT paused
  useEffect(() => {
    if (!prog.activeProject || prog.activeProject.paused) return;
    const id = setInterval(() => {
      setProg((prev) => {
        if (!prev.activeProject || prev.activeProject.paused) return prev;
        return {
          ...prev,
          activeProject: {
            ...prev.activeProject,
            remainingSec: Math.max(0, prev.activeProject.remainingSec - 1),
          },
        };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [prog.activeProject?.id, prog.activeProject?.paused]);

  const isRegistered = user?.mode === "registered";
  const displayName = user?.name || "Tamu";
  const displayInitials = user?.initials || "TM";

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 3200);
  };

  const awardBadge = (badgeId: string) => {
    const a = ACHIEVEMENTS.find((x) => x.id === badgeId);
    if (!a) return;
    setProg((prev) => {
      if (prev.earnedBadgeIds.includes(badgeId)) return prev;
      return { ...prev, earnedBadgeIds: [...prev.earnedBadgeIds, badgeId] };
    });
    showToast(`🏆 Badge terbuka: ${a.title} (+${RARITY_POINTS[a.rarity]} pts)!`);
  };

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // ignore
    }
  };

  const openAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setAuthError("");
    setAuthOpen(true);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setAuthError("Masukkan alamat email yang valid ya.");
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError("Password minimal 6 karakter.");
      return;
    }

    let name = fullNameInput.trim();
    if (authMode === "signup") {
      if (name.length < 2) {
        setAuthError("Nama lengkap minimal 2 karakter.");
        return;
      }
    } else {
      name =
        user?.email === cleanEmail && user.name !== "Tamu"
          ? user.name
          : cleanEmail
              .split("@")[0]
              .replace(/[._-]+/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());
    }

    const nextUser: StoredUser = {
      name,
      email: cleanEmail,
      initials: getInitials(name),
      mode: "registered",
      createdAt: new Date().toISOString(),
    };
    setUser(nextUser);
    setEditName(name);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      const rawProg = localStorage.getItem(progressKey(cleanEmail));
      // Brand new user ALWAYS starts cleanly at 0 progress!
      const loaded: UserProgress = rawProg ? { ...defaultProgress(), ...JSON.parse(rawProg) } : defaultProgress();
      setProg(loaded);
    } catch {
      setProg(defaultProgress());
    }
    setAuthOpen(false);
    setPasswordInput("");
    showToast(`Selamat datang, ${name}! Progresmu dimulai dari nol.`);
  };

  const handleLogout = () => {
    setUser(null);
    setEditName("");
    setProg(defaultProgress());
    setOpenProjectView(false);
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      // ignore
    }
    showToast("Kamu sudah keluar. Sekarang dalam mode Tamu.");
  };

  const handleSaveName = () => {
    const clean = editName.trim();
    if (clean.length < 2) {
      showToast("Nama minimal 2 karakter ya.");
      return;
    }
    const nextUser: StoredUser = {
      name: clean,
      email: user?.email || "",
      initials: getInitials(clean),
      mode: "registered",
      createdAt: user?.createdAt || new Date().toISOString(),
    };
    setUser(nextUser);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } catch {
      // ignore
    }
    showToast(`Nama profil diperbarui menjadi ${clean}!`);
  };

  // Real calculated metrics (starts at 0 for brand new user!)
  const totalPartsCount = useMemo(() => MODULES.reduce((s, m) => s + m.parts.length, 0), []);
  const completedPartsCount = useMemo(
    () => Object.values(prog.completedModuleParts).reduce((s, arr) => s + arr.length, 0),
    [prog.completedModuleParts]
  );
  const learningPct = Math.round((completedPartsCount / Math.max(1, totalPartsCount)) * 100);
  const earnedList = useMemo(
    () => ACHIEVEMENTS.filter((a) => prog.earnedBadgeIds.includes(a.id)),
    [prog.earnedBadgeIds]
  );
  const earnedPoints = useMemo(
    () => earnedList.reduce((s, a) => s + RARITY_POINTS[a.rarity], 0),
    [earnedList]
  );
  const avgProjectScore = useMemo(() => {
    if (prog.completedProjects.length === 0) return null;
    const sum = prog.completedProjects.reduce((s, p) => s + p.score, 0);
    return Math.round((sum / prog.completedProjects.length) * 10) / 10;
  }, [prog.completedProjects]);
  const competencyBand =
    avgProjectScore === null
      ? "Belum Dinilai"
      : avgProjectScore >= 95
        ? "Expert"
        : avgProjectScore >= 85
          ? "Highly Proficient"
          : avgProjectScore >= 75
            ? "Proficient"
            : avgProjectScore >= 60
              ? "Intermediate"
              : "Developing";

  // Strictly enforce Mythical avatar frame unlock requirements
  const ownsPurpleFlame = prog.earnedBadgeIds.includes("a12");
  const ownsGlitchIce = prog.earnedBadgeIds.includes("a27");
  const effectiveFrame: AvatarFrame =
    prog.frame === "frame-purple-flame" && ownsPurpleFlame
      ? "frame-purple-flame"
      : prog.frame === "frame-glitch-ice" && ownsGlitchIce
        ? "frame-glitch-ice"
        : "default";

  // Learn helpers
  const activeMod = MODULES.find((m) => m.id === activeModId) || MODULES[0];
  const modDoneParts = prog.completedModuleParts[activeMod.id] || [];
  const scoreCap = [100, 90, 75, 60][Math.min(hintsUsed, 3)];

  const selectModule = (modId: string) => {
    setActiveModId(modId);
    setActivePartIdx(0);
    setFormula("");
    setHintsUsed(0);
    setSimResult("");
  };

  const markPartComplete = () => {
    setProg((prev) => {
      const existing = prev.completedModuleParts[activeMod.id] || [];
      if (existing.includes(activePartIdx)) return prev;
      const nextArr = [...existing, activePartIdx];
      return {
        ...prev,
        streakDays: Math.max(1, prev.streakDays),
        completedModuleParts: { ...prev.completedModuleParts, [activeMod.id]: nextArr },
      };
    });
    if (activePartIdx === activeMod.parts.length - 1 && !prog.earnedBadgeIds.includes("a3")) {
      awardBadge("a3");
    } else if (activePartIdx < activeMod.parts.length - 1) {
      setActivePartIdx((i) => i + 1);
    }
  };

  const checkFormula = () => {
    const norm = formula.trim().toUpperCase();
    const ok = activeMod.validPrefixes.some((p) => norm.startsWith(p));
    if (ok && norm.length > 10) {
      setSimResult(`✓ Formula valid! Skor latihan: ${scoreCap}/100 (${hintsUsed} hint digunakan).`);
      if (!prog.solvedModules.includes(activeMod.id)) {
        setProg((prev) => ({
          ...prev,
          streakDays: Math.max(1, prev.streakDays),
          solvedModules: [...prev.solvedModules, activeMod.id],
        }));
      }
      if (activeMod.rewardBadgeId && !prog.earnedBadgeIds.includes(activeMod.rewardBadgeId)) {
        awardBadge(activeMod.rewardBadgeId);
      }
    } else {
      setSimResult(`Coba awali dengan ${activeMod.validPrefixes.join(" atau ")} dan lengkapi argumennya.`);
    }
  };

  // Project helpers
  const filteredProjects = useMemo(
    () => PROJECTS.filter((p) => projFilter === "All" || p.level === projFilter),
    [projFilter]
  );
  const activeProjectDef = prog.activeProject
    ? PROJECTS.find((p) => p.id === prog.activeProject?.id) || null
    : null;
  const pausePenalty = prog.activeProject
    ? prog.activeProject.pauseCount <= 2
      ? 0
      : Math.min(prog.activeProject.pauseCount - 2, 5)
    : 0;

  const startProject = (p: ProjectDef) => {
    if (prog.activeProject && prog.activeProject.id !== p.id) {
      showToast("Batas maksimal 1 proyek In Progress. Selesaikan atau batalkan proyek aktif dulu ya!");
      return;
    }
    if (!prog.activeProject) {
      setProg((prev) => ({
        ...prev,
        activeProject: {
          id: p.id,
          startedAt: Date.now(),
          remainingSec: p.durationMin * 60,
          paused: false,
          pauseCount: 0,
          checkedTasks: [],
        },
      }));
    }
    setOpenProjectView(true);
  };

  const toggleProjectPause = () => {
    setProg((prev) => {
      if (!prev.activeProject) return prev;
      const goingToPause = !prev.activeProject.paused;
      return {
        ...prev,
        activeProject: {
          ...prev.activeProject,
          paused: goingToPause,
          pauseCount: goingToPause ? prev.activeProject.pauseCount + 1 : prev.activeProject.pauseCount,
        },
      };
    });
  };

  const toggleProjectTask = (taskId: string) => {
    setProg((prev) => {
      if (!prev.activeProject) return prev;
      const exists = prev.activeProject.checkedTasks.includes(taskId);
      return {
        ...prev,
        activeProject: {
          ...prev.activeProject,
          checkedTasks: exists
            ? prev.activeProject.checkedTasks.filter((t) => t !== taskId)
            : [...prev.activeProject.checkedTasks, taskId],
        },
      };
    });
  };

  const submitProject = () => {
    if (!prog.activeProject || !activeProjectDef) return;
    const rawScore = activeProjectDef.tasks.reduce(
      (s, t) => (prog.activeProject!.checkedTasks.includes(t.id) ? s + t.weight : s),
      0
    );
    const finalScore = Math.max(0, rawScore - pausePenalty);
    const passed = finalScore >= activeProjectDef.pass;
    setProg((prev) => ({
      ...prev,
      streakDays: Math.max(1, prev.streakDays),
      completedProjects: [
        ...prev.completedProjects.filter((x) => x.id !== activeProjectDef.id),
        { id: activeProjectDef.id, score: finalScore, completedAt: new Date().toISOString() },
      ],
      activeProject: null,
    }));
    setOpenProjectView(false);
    showToast(
      passed
        ? `🎉 ${activeProjectDef.title} lulus dengan skor ${finalScore}/100!`
        : `${activeProjectDef.title} disubmit (${finalScore}/100, passing ${activeProjectDef.pass}).`
    );
    if (passed && !prog.earnedBadgeIds.includes(activeProjectDef.rewardBadgeId)) {
      awardBadge(activeProjectDef.rewardBadgeId);
    }
  };

  const abandonProject = () => {
    setProg((prev) => ({ ...prev, activeProject: null }));
    setOpenProjectView(false);
    showToast("Proyek dibatalkan. Slot proyek aktif sudah kosong.");
  };

  // Achievements / Highlighted helpers
  const toggleHighlight = (id: string) => {
    if (!prog.earnedBadgeIds.includes(id)) {
      showToast("Badge ini masih terkunci — selesaikan modul/proyeknya dulu untuk memasang di Highlighted.");
      return;
    }
    if (prog.highlighted.includes(id)) {
      setProg((prev) => ({ ...prev, highlighted: prev.highlighted.filter((x) => x !== id) }));
      showToast("Badge dihapus dari Highlighted Profil.");
      return;
    }
    if (prog.highlighted.length >= MAX_HIGHLIGHTED_BADGES) {
      showToast(`Maksimal ${MAX_HIGHLIGHTED_BADGES} badge di Highlighted Profil. Hapus salah satu dulu ya!`);
      return;
    }
    setProg((prev) => ({ ...prev, highlighted: [...prev.highlighted, id] }));
    showToast(`Ditambahkan ke Highlighted (${prog.highlighted.length + 1}/${MAX_HIGHLIGHTED_BADGES}).`);
  };

  const downloadSvg = (a: Achievement) => {
    const blob = new Blob([buildVerticalBadgeSVG(a)], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `badge-vertical-${a.id}-${a.rarity.toLowerCase()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Kartu badge vertikal berhasil diunduh!");
  };

  const shareTextFor = (a: Achievement) =>
    `Baru meraih badge ${a.rarity} "${a.title}" (+${RARITY_POINTS[a.rarity]} pts) di Excel Competency Platform!`;

  const copyShareCaption = async (a: Achievement) => {
    try {
      await navigator.clipboard.writeText(shareTextFor(a));
    } catch {
      // noop
    }
    showToast("Caption disalin — siap ditempel di Instagram / TikTok!");
  };

  const filteredAch = useMemo(
    () => ACHIEVEMENTS.filter((a) => achCat === "All" || a.cat === achCat),
    [achCat]
  );

  // Real local leaderboard (NO fake prototype names!)
  const realLbRows = useMemo(() => {
    if (!prog.lbOptIn) return [];
    const scoreStr =
      lbCat === "Achievement Points"
        ? `${earnedPoints} pts`
        : lbCat === "Consistent Progress"
          ? `${prog.streakDays} hari`
          : lbCat === "Competency Mastery"
            ? avgProjectScore !== null
              ? `${avgProjectScore}`
              : "—"
            : lbCat === "Accuracy & Efficiency"
              ? `${prog.solvedModules.length}/${MODULES.length}`
              : avgProjectScore !== null
                ? `${avgProjectScore}`
                : "0";
    return [{ name: displayName, score: scoreStr, trend: "—", me: true, badges: prog.highlighted }];
  }, [prog.lbOptIn, lbCat, earnedPoints, prog.streakDays, avgProjectScore, prog.solvedModules.length, displayName, prog.highlighted]);

  const currentNavLabel = NAV_ITEMS.find((n) => n.key === route)?.label || route;

  return (
    <div className="min-h-screen flex overflow-x-hidden">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold shadow-2xl text-center sm:text-left">
          {toast}
        </div>
      )}

      {/* Mobile Overlay */}
      {mobileNav && (
        <div
          onClick={() => setMobileNav(false)}
          className="fixed inset-0 bg-black/45 backdrop-blur-[1px] z-30 lg:hidden"
        />
      )}

      {/* Persistent Responsive Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[80vw] max-w-[270px] lg:w-64 shrink-0 glass-card border-y-0 border-l-0 rounded-none flex flex-col transition-transform duration-200 ${
          mobileNav ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/70 dark:border-slate-700/60">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-light to-violetx-light text-white font-black flex items-center justify-center text-sm shadow-sm">
              E
            </div>
            <div>
              <div className="text-sm font-extrabold leading-none">EXCEL / GRID</div>
              <div className="text-[10px] text-slate-500">Baseline v1.0</div>
            </div>
          </Link>
          <button
            onClick={() => setMobileNav(false)}
            className="lg:hidden w-8 h-8 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 text-sm font-bold"
            aria-label="Tutup menu"
          >
            ✕
          </button>
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setRoute(item.key);
                setOpenProjectView(false);
                setMobileNav(false);
              }}
              className={`bouncy-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left ${
                route === item.key
                  ? "bg-brand-light text-white shadow-md"
                  : "hover:bg-indigo-50/70 dark:hover:bg-slate-800/70"
              }`}
            >
              <span className="w-5 text-center">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200/70 dark:border-slate-700/60 space-y-3">
          <div className="flex items-center gap-2.5">
            <AvatarWithFrame initials={displayInitials} frame={effectiveFrame} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold truncate">{displayName}</div>
              <div className="text-[10px] text-slate-500 truncate">
                {isRegistered ? user?.email || "Akun Terdaftar" : "Mode Tamu (Guest)"}
              </div>
            </div>
          </div>

          {isRegistered ? (
            <button
              onClick={handleLogout}
              className="bouncy-btn w-full py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
            >
              Keluar
            </button>
          ) : (
            <button
              onClick={() => {
                setMobileNav(false);
                openAuth("signup");
              }}
              className="bouncy-btn w-full py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-sm"
            >
              Masuk / Daftar Gratis
            </button>
          )}
          <Link
            href="/"
            className="block text-center text-[11px] font-semibold text-brand-light dark:text-brand-dark hover:underline"
          >
            ← Kembali ke Landing Page
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 glass-card border-x-0 border-t-0 rounded-none flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileNav(true)}
              aria-label="Buka menu"
              className="lg:hidden w-9 h-9 rounded-xl glass-card flex items-center justify-center text-sm font-bold shrink-0"
            >
              ☰
            </button>
            <div className="text-xs sm:text-sm font-extrabold text-slate-700 dark:text-slate-200 truncate">
              {currentNavLabel}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleDark}
              className="bouncy-btn px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold glass-card"
            >
              {dark ? "☀️" : "🌙"}
              <span className="hidden sm:inline ml-1">{dark ? "Light" : "Dark"}</span>
            </button>
            {isRegistered ? (
              <button
                onClick={() => setRoute("profile")}
                className="bouncy-btn inline-flex items-center gap-2 px-2.5 py-1 rounded-full glass-card text-xs font-bold"
              >
                <span className="w-6 h-6 rounded-full bg-brand-light text-white flex items-center justify-center text-[10px] font-black">
                  {displayInitials}
                </span>
                <span className="hidden sm:inline max-w-[120px] truncate">{displayName}</span>
              </button>
            ) : (
              <button
                onClick={() => openAuth("login")}
                className="bouncy-btn px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold bg-brand-light text-white shadow-sm"
              >
                Masuk
              </button>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* 1. DASHBOARD (Starts completely fresh at 0% for new users!) */}
          {route === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">
                  {isRegistered ? `Halo, ${displayName}!` : "Selamat datang!"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {completedPartsCount === 0 && prog.completedProjects.length === 0
                    ? "Akun baru siap dipakai! Mulai dari modul pertama atau buka simulasi proyek."
                    : "Progres belajar dipisahkan tegas dari penguasaan kompetensi (40/35/25)."}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-slate-500 font-semibold">Learning Progress</div>
                  <div className="text-2xl font-black mt-1">{learningPct}%</div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 mt-2 overflow-hidden">
                    <div className="h-full bg-brand-light transition-all" style={{ width: `${learningPct}%` }} />
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {completedPartsCount} / {totalPartsCount} bagian selesai
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-slate-500 font-semibold">Competency Progress</div>
                  <div className="text-2xl font-black mt-1 text-mint-light">
                    {avgProjectScore !== null ? `${competencyBand} · ${avgProjectScore}` : "Belum Dinilai"}
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 mt-2 overflow-hidden">
                    <div
                      className="h-full bg-mint-light transition-all"
                      style={{ width: `${avgProjectScore ?? 0}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {prog.completedProjects.length} proyek dinilai
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-slate-500 font-semibold">Proyek Aktif (maks 1)</div>
                  <div className="text-sm font-extrabold mt-2 truncate">
                    {activeProjectDef ? activeProjectDef.title : "Belum ada proyek aktif"}
                  </div>
                  <button
                    onClick={() => {
                      setRoute("projects");
                      if (activeProjectDef) setOpenProjectView(true);
                    }}
                    className="text-xs font-bold text-brand-light mt-1"
                  >
                    {activeProjectDef ? "Lanjutkan →" : "Pilih Proyek →"}
                  </button>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-slate-500 font-semibold">Achievement Points</div>
                  <div className="text-2xl font-black mt-1">{earnedPoints} pts</div>
                  <div className="text-xs text-slate-500">
                    {earnedList.length} / {ACHIEVEMENTS.length} badge terbuka
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h2 className="text-base font-extrabold">Langkah Berikutnya</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Pilih dari <strong>{MODULES.length} modul belajar</strong> (Intermediate &amp; Advanced) atau mulai salah satu dari <strong>{PROJECTS.length} simulasi proyek bisnis</strong>.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setRoute("learn")}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                    >
                      Buka Learn ({MODULES.length} Modul) →
                    </button>
                    <button
                      onClick={() => setRoute("projects")}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card"
                    >
                      Lihat {PROJECTS.length} Proyek
                    </button>
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">Badge Pilihanmu</h2>
                    <span className="text-[11px] font-bold text-brand-light">
                      {prog.highlighted.length} / {MAX_HIGHLIGHTED_BADGES}
                    </span>
                  </div>
                  {prog.highlighted.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Belum ada badge yang dipajang. Selesaikan modul atau proyek untuk membuka badge pertamamu!
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {prog.highlighted.map((id) => {
                        const a = ACHIEVEMENTS.find((x) => x.id === id);
                        if (!a) return null;
                        return (
                          <button
                            key={id}
                            onClick={() => setSelectedAch(a)}
                            className="bouncy-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                          >
                            <span>{a.icon}</span>
                            <span className="truncate max-w-[140px]">{a.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. LEARN (6 Modules × 9 Interactive Clickable Parts + Live Simulator) */}
          {route === "learn" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">Learn — {MODULES.length} Modul Kurikulum</h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Pilih modul di bawah, baca tiap bagiannya (1–9), lalu uji rumus di simulator.
                </p>
              </div>

              {/* Module Switcher Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {MODULES.map((m) => {
                  const done = (prog.completedModuleParts[m.id] || []).length;
                  const active = m.id === activeMod.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => selectModule(m.id)}
                      className={`bouncy-btn text-left p-4 rounded-2xl border transition ${
                        active
                          ? "bg-brand-light text-white border-brand-light shadow-lg"
                          : "glass-card border-transparent"
                      }`}
                    >
                      <div className={`text-[10px] font-extrabold uppercase tracking-wider ${active ? "text-indigo-100" : "text-brand-light"}`}>
                        {m.code} · {m.level} · {m.duration}
                      </div>
                      <div className="text-sm font-extrabold mt-1 leading-snug">{m.title}</div>
                      <div className={`text-[11px] mt-2 font-semibold ${active ? "text-indigo-100" : "text-slate-500"}`}>
                        {done} / {m.parts.length} bagian selesai
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Interactive Module Reader + Live Simulator */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Clickable 9 Parts Navigation */}
                <div className="lg:col-span-4 glass-card rounded-2xl p-4 space-y-1.5">
                  <div className="text-xs font-extrabold uppercase text-brand-light mb-2">
                    {activeMod.code} — Daftar Bagian (1–9)
                  </div>
                  {activeMod.parts.map((part, i) => {
                    const isDone = modDoneParts.includes(i);
                    const isCur = i === activePartIdx;
                    return (
                      <button
                        key={part.title}
                        onClick={() => setActivePartIdx(i)}
                        className={`w-full flex items-center justify-between gap-2 text-xs py-2 px-3 rounded-xl text-left transition ${
                          isCur
                            ? "bg-indigo-100 dark:bg-indigo-950/70 text-brand-light font-extrabold"
                            : "hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
                        }`}
                      >
                        <span className="truncate">{part.title}</span>
                        <span className={isDone ? "text-mint-light font-bold shrink-0" : "text-slate-400 shrink-0"}>
                          {isDone ? "✓" : "•"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Part Content + Formula Simulator */}
                <div className="lg:col-span-8 space-y-5">
                  <div className="glass-card rounded-2xl p-5 space-y-4">
                    <div className="text-xs font-bold text-brand-light">{activeMod.code} · {activeMod.parts[activePartIdx].title}</div>
                    <h2 className="text-lg font-black">{activeMod.title}</h2>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {activeMod.parts[activePartIdx].body}
                    </p>
                    <div className="p-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60 text-xs">
                      <strong>Tips:</strong> {activeMod.parts[activePartIdx].tip}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <button
                        disabled={activePartIdx === 0}
                        onClick={() => setActivePartIdx((i) => Math.max(0, i - 1))}
                        className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card disabled:opacity-40"
                      >
                        ← Sebelumnya
                      </button>
                      <button
                        onClick={markPartComplete}
                        className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                      >
                        {modDoneParts.includes(activePartIdx)
                          ? activePartIdx < activeMod.parts.length - 1
                            ? "Lanjut →"
                            : "Sudah Selesai ✓"
                          : "Tandai Selesai & Lanjut →"}
                      </button>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-extrabold">Live Formula Simulator — {activeMod.code}</h3>
                      {prog.solvedModules.includes(activeMod.id) && (
                        <span className="text-[11px] font-bold text-mint-light">✓ Terjawab</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{activeMod.taskPrompt}</p>
                    <input
                      value={formula}
                      onChange={(e) => setFormula(e.target.value)}
                      placeholder="Ketik rumus Excel di sini, contoh: =XLOOKUP(...)"
                      className="w-full px-3.5 py-2.5 rounded-xl font-mono text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={checkFormula}
                        className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                      >
                        Cek Formula
                      </button>
                      <button
                        onClick={() => setHintsUsed((h) => Math.min(h + 1, 3))}
                        disabled={hintsUsed >= 3}
                        className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card disabled:opacity-50"
                      >
                        Buka Hint ({hintsUsed}/3)
                      </button>
                      <span className="text-xs font-bold text-slate-500">Batas skor: {scoreCap}/100</span>
                    </div>
                    {simResult && <div className="text-xs font-bold text-mint-light">{simResult}</div>}
                    {hintsUsed > 0 && (
                      <div className="space-y-1.5">
                        {activeMod.hints.slice(0, hintsUsed).map((h) => (
                          <div
                            key={h}
                            className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs"
                          >
                            {h}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. PROJECT SIMULATION (6 Projects + Working Workspace + Live Countdown Timer + Real Pause/Resume) */}
          {route === "projects" && (
            <div className="space-y-6">
              {openProjectView && activeProjectDef && prog.activeProject ? (
                <div className="space-y-5">
                  <button
                    onClick={() => setOpenProjectView(false)}
                    className="text-xs font-bold text-brand-light hover:underline"
                  >
                    ← Kembali ke Katalog Proyek
                  </button>

                  <div className="glass-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-brand-light">
                        {activeProjectDef.code} · {activeProjectDef.level} · Pass {activeProjectDef.pass}
                      </div>
                      <h1 className="text-xl font-black mt-0.5">{activeProjectDef.title}</h1>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
                        {activeProjectDef.brief}
                      </p>
                    </div>

                    <div className="shrink-0 text-left md:text-right space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500">Sisa Waktu Pengerjaan</div>
                      <div className={`text-3xl font-black font-mono ${prog.activeProject.paused ? "text-amber-500" : "text-brand-light"}`}>
                        {formatTimer(prog.activeProject.remainingSec)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Jeda: {prog.activeProject.pauseCount} (2 gratis · penalti -{pausePenalty} pt)
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={toggleProjectPause}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card"
                    >
                      {prog.activeProject.paused ? "▶ Lanjutkan Timer" : "⏸ Jeda (Pause)"}
                    </button>
                    <button
                      onClick={abandonProject}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold text-rose-500 border border-rose-300 dark:border-rose-800"
                    >
                      Batalkan Proyek
                    </button>
                  </div>

                  <div className="glass-card rounded-2xl p-5 space-y-3">
                    <h2 className="text-base font-extrabold">Checklist Pengerjaan (Rubrik 40/25/20/15)</h2>
                    <div className="space-y-2">
                      {activeProjectDef.tasks.map((t) => {
                        const checked = prog.activeProject!.checkedTasks.includes(t.id);
                        return (
                          <label
                            key={t.id}
                            className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                              checked
                                ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700"
                                : "bg-white/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleProjectTask(t.id)}
                              />
                              <span className="text-xs sm:text-sm font-semibold">{t.label}</span>
                            </div>
                            <span className="text-xs font-bold text-slate-500 shrink-0">{t.weight} pts</span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
                      <div className="text-xs font-semibold text-slate-500">
                        Estimasi skor sementara:{" "}
                        <strong className="text-slate-900 dark:text-white">
                          {Math.max(
                            0,
                            activeProjectDef.tasks.reduce(
                              (s, t) => (prog.activeProject!.checkedTasks.includes(t.id) ? s + t.weight : s),
                              0
                            ) - pausePenalty
                          )}
                          /100
                        </strong>
                      </div>
                      <button
                        onClick={submitProject}
                        className="bouncy-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-md"
                      >
                        Submit &amp; Nilai Proyek →
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black">Project Simulation ({PROJECTS.length} Proyek)</h1>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        Maksimal 1 proyek aktif bersamaan · Timer live + Pause/Resume · Rubrik 40/25/20/15.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {(["All", "Intermediate", "Advanced"] as const).map((lv) => (
                        <button
                          key={lv}
                          onClick={() => setProjFilter(lv)}
                          className={`bouncy-btn px-3 py-1.5 rounded-full text-xs font-bold ${
                            projFilter === lv ? "bg-brand-light text-white" : "glass-card"
                          }`}
                        >
                          {lv}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredProjects.map((p) => {
                      const isActive = prog.activeProject?.id === p.id;
                      const doneRec = prog.completedProjects.find((x) => x.id === p.id);
                      const blocked = Boolean(prog.activeProject && !isActive);
                      return (
                        <div key={p.id} className="glass-card rounded-2xl p-5 flex flex-col gap-2.5">
                          <div className="flex justify-between items-center text-[11px] font-bold">
                            <span className="text-brand-light">
                              {p.code} · {p.level} · {p.durationMin} mnt
                            </span>
                            <span className={isActive ? "text-amber-500" : doneRec ? "text-mint-light" : "text-slate-400"}>
                              {isActive ? "In Progress" : doneRec ? `Lulus ${doneRec.score}` : "Tersedia"}
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold leading-snug">{p.title}</h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300 flex-1">{p.brief}</p>
                          <div className="text-[11px] font-semibold text-slate-500">{p.skills}</div>
                          <button
                            onClick={() => startProject(p)}
                            disabled={blocked}
                            className={`bouncy-btn mt-1 py-2 px-4 rounded-xl text-xs font-bold ${
                              isActive
                                ? "bg-brand-light text-white"
                                : blocked
                                  ? "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                                  : "bg-gradient-to-r from-brand-light to-violetx-light text-white"
                            }`}
                          >
                            {isActive
                              ? "Buka Workspace Proyek →"
                              : blocked
                                ? "Terkunci (1 Proyek Aktif)"
                                : doneRec
                                  ? "Ulangi Proyek"
                                  : "Mulai Proyek →"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 4. ACHIEVEMENTS (Distinct per-rarity frames, glossy hover, Mythical animations) */}
          {route === "achievements" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black">Koleksi 29 Achievement Witty</h1>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {earnedList.length} / {ACHIEVEMENTS.length} terbuka · {earnedPoints} pts · Klik kartu untuk preview 3D tilt, Download &amp; Share.
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-light border border-indigo-200/70">
                  Highlighted: {prog.highlighted.length} / {MAX_HIGHLIGHTED_BADGES}
                </span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                {["All", ...ACHIEVEMENT_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setAchCat(cat)}
                    className={`bouncy-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${
                      achCat === cat ? "bg-brand-light text-white" : "glass-card"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAch.map((a) => {
                  const isEarned = prog.earnedBadgeIds.includes(a.id);
                  const outerClass =
                    a.rarity === "Mythical"
                      ? "mythic-holo-border rounded-2xl p-[2.5px] transition-transform duration-200 hover:-translate-y-1.5"
                      : a.rarity === "Legendary"
                        ? "legendary-foil-border rounded-2xl p-[2.5px] transition-transform duration-200 hover:-translate-y-1.5"
                        : a.rarity === "Epic"
                          ? "rounded-2xl p-[2px] bg-gradient-to-br from-purple-400 via-fuchsia-500 to-purple-700 transition-transform duration-200 hover:-translate-y-1"
                          : a.rarity === "Rare"
                            ? "rounded-2xl p-[2px] bg-gradient-to-br from-sky-300 via-blue-500 to-indigo-600 transition-transform duration-200 hover:-translate-y-1"
                            : a.rarity === "Uncommon"
                              ? "rounded-2xl p-[1.5px] bg-gradient-to-br from-emerald-300 to-teal-500 transition-transform duration-200 hover:-translate-y-1"
                              : "rounded-2xl p-[1px] bg-slate-300/80 dark:bg-slate-700 transition-transform duration-200 hover:-translate-y-1";
                  return (
                    <div key={a.id} className={outerClass}>
                      <div className="bg-white/95 dark:bg-[#0F172A] rounded-[14px] p-4 h-full flex flex-col gap-2">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span>
                            {a.rarity} · {RARITY_POINTS[a.rarity]} pts
                          </span>
                          <span className={isEarned ? "text-mint-light" : "text-slate-400"}>
                            {isEarned ? "Earned ✓" : "Locked 🔒"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-lg shrink-0">
                            {a.icon}
                          </span>
                          <h3 className={`text-sm font-extrabold leading-snug ${a.rarity === "Mythical" ? "holo-text" : ""}`}>
                            {a.title}
                          </h3>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 flex-1">{a.desc}</p>
                        <button
                          onClick={() => {
                            setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
                            setSelectedAch(a);
                          }}
                          className="bouncy-btn py-1.5 px-3 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600"
                        >
                          Lihat Kartu Vertikal
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. LEADERBOARD (ZERO fake prototype users!) */}
          {route === "leaderboard" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">Leaderboard (5 Kategori)</h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Tidak ada data user palsu. Peringkat hanya menampilkan peserta asli yang sudah terdaftar.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                  {LEADERBOARD_CATEGORIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setLbCat(c)}
                      className={`bouncy-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${
                        lbCat === c ? "bg-brand-light text-white" : "glass-card"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <select
                  value={lbPeriod}
                  onChange={(e) => setLbPeriod(e.target.value)}
                  className="self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-bold glass-card"
                >
                  {["Weekly", "Monthly", "All-Time"].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="glass-card rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-xs sm:text-sm">
                    <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-700">
                      <tr className="text-left">
                        <th className="px-4 py-3">Rank</th>
                        <th className="px-4 py-3">Learner</th>
                        <th className="px-4 py-3">Highlighted Badge (maks 3)</th>
                        <th className="px-4 py-3 text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
                      {realLbRows.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-500">
                            Kamu sedang mematikan opt-in Leaderboard.
                          </td>
                        </tr>
                      ) : (
                        realLbRows.map((r, i) => (
                          <tr key={r.name} className="bg-indigo-50/60 dark:bg-indigo-950/30 font-semibold">
                            <td className="px-4 py-3">#{String(i + 1).padStart(2, "0")}</td>
                            <td className="px-4 py-3">
                              {maskDisplayName(r.name, true)}
                              {!isRegistered && (
                                <span className="ml-1.5 text-[10px] font-bold text-slate-400">(Tamu)</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {r.badges.length === 0 ? (
                                <span className="text-[11px] text-slate-400">Belum ada badge dipajang</span>
                              ) : (
                                <div className="flex gap-1.5">
                                  {r.badges.map((id) => {
                                    const a = ACHIEVEMENTS.find((x) => x.id === id);
                                    if (!a) return null;
                                    return (
                                      <button
                                        key={id}
                                        onClick={() => setSelectedAch(a)}
                                        title={a.title}
                                        className="bouncy-btn px-2 py-0.5 rounded-full text-xs border border-slate-300 dark:border-slate-600 bg-white/80 dark:bg-slate-800"
                                      >
                                        {a.icon}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right font-bold">{r.score}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="p-4 border-t border-slate-200/70 dark:border-slate-700/60 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prog.lbOptIn}
                      onChange={(e) => setProg((prev) => ({ ...prev, lbOptIn: e.target.checked }))}
                    />
                    <span>Tampilkan saya di Leaderboard (opt-in)</span>
                  </label>
                  <span className="text-slate-500">
                    Menunggu koneksi database online (Supabase) untuk peserta lain · Periode: {lbPeriod}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 6. PROFILE & PRIVACY (Mythical avatar frames STRICTLY locked until earned!) */}
          {route === "profile" && (
            <div className="space-y-6">
              <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <AvatarWithFrame initials={displayInitials} frame={effectiveFrame} size="lg" />
                  <div className="min-w-0">
                    <h1 className="text-lg sm:text-xl font-black truncate">{displayName}</h1>
                    <p className="text-xs text-slate-500 truncate">
                      {isRegistered ? user?.email : "Mode Tamu — isi namamu di bawah atau daftar gratis"}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Frame aktif: <strong>{effectiveFrame}</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Strictly Locked Exclusive Avatar Frames */}
              <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div>
                  <h2 className="text-base font-extrabold">Avatar Frame Eksklusif</h2>
                  <p className="text-xs text-slate-500">
                    Frame animasi hanya terbuka otomatis bila kamu sudah meraih badge Mythical yang sesuai.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      key: "default" as AvatarFrame,
                      label: "Default Frame",
                      unlocked: true,
                      req: "Tersedia untuk semua akun",
                    },
                    {
                      key: "frame-purple-flame" as AvatarFrame,
                      label: "Purple Flame 🔥",
                      unlocked: ownsPurpleFlame,
                      req: 'Raih Mythical "Kembaran Albert Einstein"',
                    },
                    {
                      key: "frame-glitch-ice" as AvatarFrame,
                      label: "Glitch Ice 🧊",
                      unlocked: ownsGlitchIce,
                      req: 'Raih Mythical "Penguasa Tahta Excel"',
                    },
                  ].map((f) => (
                    <button
                      key={f.key}
                      disabled={!f.unlocked}
                      onClick={() => {
                        setProg((prev) => ({ ...prev, frame: f.key }));
                        showToast(`Avatar frame diubah ke ${f.label}.`);
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition ${
                        effectiveFrame === f.key
                          ? "border-brand-light bg-indigo-50/70 dark:bg-indigo-950/40"
                          : f.unlocked
                            ? "border-slate-200 dark:border-slate-700 hover:border-brand-light"
                            : "border-slate-200 dark:border-slate-800 opacity-55 cursor-not-allowed bg-slate-100/60 dark:bg-slate-900/40"
                      }`}
                    >
                      <div className="text-xs font-extrabold flex items-center justify-between">
                        <span>{f.label}</span>
                        <span>{f.unlocked ? (effectiveFrame === f.key ? "Aktif" : "Terbuka") : "🔒"}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">{f.req}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                <h2 className="text-base font-extrabold">Identitas Tampilan</h2>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Masukkan namamu sendiri..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                  <button
                    onClick={handleSaveName}
                    className="bouncy-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-light text-white shrink-0"
                  >
                    Simpan Nama
                  </button>
                </div>
                {isRegistered && (
                  <button onClick={handleLogout} className="text-xs font-bold text-rose-500 hover:underline">
                    Keluar dari akun ({user?.email})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                  <h2 className="text-base font-extrabold">Lingkungan Excel</h2>
                  <select
                    value={prog.excelVer}
                    onChange={(e) => setProg((prev) => ({ ...prev, excelVer: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-sm glass-card"
                  >
                    {["Microsoft 365", "Excel 2021", "Excel 2019", "Excel 2016 / Older"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-500">
                    Retensi akun tidak aktif: <strong>2 tahun</strong> dengan notifikasi <strong>90 hari sebelumnya</strong>.
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-2.5">
                  <h2 className="text-base font-extrabold">4 Consent Opsional (Default OFF)</h2>
                  {[
                    ["learning", "Learning & Assessment Data"],
                    ["project", "Project Submission & Workbook Data"],
                    ["ai", "AI Interaction & Feedback Data"],
                    ["analytics", "Usage & Platform Analytics"],
                  ].map(([k, label]) => (
                    <label key={k} className="flex items-center gap-2.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prog.consents[k as keyof typeof prog.consents]}
                        onChange={(e) =>
                          setProg((prev) => ({
                            ...prev,
                            consents: { ...prev.consents, [k]: e.target.checked },
                          }))
                        }
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Login / Sign Up Modal */}
      {authOpen && (
        <div
          onClick={() => setAuthOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black">
                  {authMode === "signup" ? "Buat Akun Baru" : "Masuk ke Akun"}
                </h2>
                <p className="text-xs text-slate-500">
                  Akun baru dimulai bersih dari 0% progres.
                </p>
              </div>
              <button
                onClick={() => setAuthOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => { setAuthMode("signup"); setAuthError(""); }}
                className={`py-2 rounded-lg text-xs font-bold ${
                  authMode === "signup" ? "bg-white dark:bg-slate-900 shadow-sm text-brand-light" : "text-slate-500"
                }`}
              >
                Daftar Gratis
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode("login"); setAuthError(""); }}
                className={`py-2 rounded-lg text-xs font-bold ${
                  authMode === "login" ? "bg-white dark:bg-slate-900 shadow-sm text-brand-light" : "text-slate-500"
                }`}
              >
                Masuk
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === "signup" && (
                <div className="space-y-1">
                  <label className="text-xs font-bold">Nama Lengkap</label>
                  <input
                    type="text"
                    value={fullNameInput}
                    onChange={(e) => setFullNameInput(e.target.value)}
                    placeholder="Masukkan namamu"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-bold">Email</label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold">Password</label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                />
              </div>
              {authError && <p className="text-xs font-semibold text-rose-500">{authError}</p>}
              <button
                type="submit"
                className="bouncy-btn w-full py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-md"
              >
                {authMode === "signup" ? "Daftar & Mulai dari 0% →" : "Masuk →"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Vertical Badge Card Modal with 3D Tilt, Glossy Glare & Real Social Share Links */}
      {selectedAch && (
        <div
          onClick={() => setSelectedAch(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto p-5 space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold">Kartu Badge Vertikal</h3>
              <button onClick={() => setSelectedAch(null)} className="w-8 h-8 rounded-lg font-bold">
                ✕
              </button>
            </div>

            {/* 3D Tilt Parallax + Moving Glossy Glare */}
            <div className="flex justify-center" style={{ perspective: "900px" }}>
              <div
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width;
                  const y = (e.clientY - rect.top) / rect.height;
                  setTilt({
                    rx: (0.5 - y) * 16,
                    ry: (x - 0.5) * 18,
                    gx: x * 100,
                    gy: y * 100,
                    active: true,
                  });
                }}
                onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.active ? 1.03 : 1})`,
                  transition: tilt.active ? "transform 0.08s ease-out" : "transform 0.35s cubic-bezier(0.34,1.56,0.64,1)",
                  transformStyle: "preserve-3d",
                }}
                className="relative w-full max-w-[260px] rounded-[24px] overflow-hidden shadow-2xl cursor-pointer [&>svg]:w-full [&>svg]:h-auto"
              >
                <div dangerouslySetInnerHTML={{ __html: buildVerticalBadgeSVG(selectedAch) }} />
                <div
                  className="pointer-events-none absolute inset-0 rounded-[24px]"
                  style={{
                    opacity: tilt.active ? 0.55 : 0,
                    transition: "opacity 0.2s ease",
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.65), rgba(255,255,255,0.08) 42%, transparent 70%)`,
                  }}
                />
              </div>
            </div>

            <button
              onClick={() => toggleHighlight(selectedAch.id)}
              disabled={!prog.earnedBadgeIds.includes(selectedAch.id)}
              className="bouncy-btn w-full py-2 rounded-xl text-xs font-bold border border-brand-light text-brand-light disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {!prog.earnedBadgeIds.includes(selectedAch.id)
                ? "🔒 Badge Masih Terkunci"
                : prog.highlighted.includes(selectedAch.id)
                  ? "✓ Hapus dari Highlighted"
                  : prog.highlighted.length >= MAX_HIGHLIGHTED_BADGES
                    ? "Slot Penuh (Maks 3/3)"
                    : `+ Add to Highlighted (${prog.highlighted.length}/3)`}
            </button>

            <button
              onClick={() => downloadSvg(selectedAch)}
              className="bouncy-btn w-full py-2.5 rounded-xl text-xs font-bold bg-brand-light text-white shadow-md"
            >
              Download Card (SVG)
            </button>

            {/* Real Social Share Targets */}
            <div className="space-y-2 pt-1 border-t border-slate-200/70 dark:border-slate-700/60">
              <div className="text-[11px] font-bold text-slate-500">Bagikan langsung ke media sosial:</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold">
                <a
                  href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareTextFor(selectedAch))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bouncy-btn py-2 px-2 rounded-xl text-center bg-[#0A66C2] text-white"
                >
                  LinkedIn
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTextFor(selectedAch))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bouncy-btn py-2 px-2 rounded-xl text-center bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                >
                  X / Twitter
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareTextFor(selectedAch))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bouncy-btn py-2 px-2 rounded-xl text-center bg-[#25D366] text-white"
                >
                  WhatsApp
                </a>
                <button
                  onClick={() => copyShareCaption(selectedAch)}
                  className="bouncy-btn py-2 px-2 rounded-xl text-center glass-card"
                >
                  Salin Caption
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
