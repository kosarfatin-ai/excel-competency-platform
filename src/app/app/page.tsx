"use client";

import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENTS,
  LEADERBOARD_CATEGORIES,
  MAX_HIGHLIGHTED_BADGES,
  RARITY_POINTS,
  maskDisplayName,
  type Achievement,
  type AvatarFrameId,
} from "@/data/platformData";
import {
  EXERCISE_CASES,
  evaluateExerciseFormula,
  type FormulaDiagnosis,
} from "@/data/learnExercises";
import { generateProjectPack } from "@/data/projectGenerator";
import { consumeOAuthSession } from "@/lib/supabaseClient";
import {
  CURRICULUM_MODULES,
  CURRICULUM_CATEGORIES,
  LEGACY_MODULE_MAP,
  getMissingRequiredPrereqs,
  isModuleAvailable,
  buildMasteryAssessment,
  buildChallengeAssessment,
  type CurriculumModule,
} from "@/data/curriculumCatalog";
import {
  SCENARIO_CATEGORIES,
  SCENARIO_BLUEPRINTS,
  SCENARIO_VARIATIONS_COUNT,
  SCENARIO_LIBRARY_VERSION,
  SCENARIO_RELEASE_STATUS,
  computeSemanticFingerprint,
  buildScenarioInstanceManifest,
  generateScenarioCsvSample,
  type ScenarioBlueprint,
} from "@/data/scenarioLibrary";
import {
  EXPANSION_ACHIEVEMENTS,
  EXPANSION_SUMMARY,
  CORE_SIX_MODULE_IDS,
  FULL_CURRICULUM_MODULE_COUNT,
} from "@/data/achievementExpansion";

const CORE_EXERCISE_MAP: Record<string, string> = {
  M05: "mod-1",
  M03: "mod-2",
  M04: "mod-3",
  M06: "mod-4",
  M13: "mod-5",
  M12: "mod-6",
};

type RouteKey = "dashboard" | "competencies" | "learn" | "projects" | "achievements" | "leaderboard" | "profile";
type AvatarFrame = "default" | AvatarFrameId;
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
  formulaInputs: Record<string, string>;
  verifiedTasks: string[];
  uploadedFileName?: string;
  validationStatus?: "pass" | "minor" | "major" | "critical";
  aiDeclared?: boolean;
  aiNote?: string;
  attemptNumber?: number;
}

interface UserProgress {
  completedModuleParts: Record<string, number[]>;
  solvedModules: string[];
  completedLearnIds: string[];
  masteredModuleIds: string[];
  legacyHistory?: Record<string, string[]>;
  completedProjects: { id: string; score: number; completedAt: string }[];
  earnedBadgeIds: string[];
  highlighted: string[];
  frame: AvatarFrame;
  excelVer: string;
  consents: { learning: boolean; project: boolean; ai: boolean; analytics: boolean };
  lbOptIn: boolean;
  activeProject: ActiveProjectSession | null;
  streakDays: number;
  scenarioHistory?: {
    instanceId: string;
    blueprintId: string;
    variationId: string | null;
    fingerprint: string;
    seed: string;
    startedAt: string;
    status: "Started" | "Practiced";
  }[];
  completedBlueprintIds?: string[];
  frameEquipHistory?: { frameId: string; date: string }[];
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
    completedLearnIds: [],
    masteredModuleIds: [],
    legacyHistory: {},
    completedProjects: [],
    earnedBadgeIds: [],
    highlighted: [],
    frame: "default",
    excelVer: "Microsoft 365",
    consents: { learning: false, project: false, ai: false, analytics: false },
    lbOptIn: true,
    activeProject: null,
    streakDays: 0,
    scenarioHistory: [],
    completedBlueprintIds: [],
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
  { key: "competencies", label: "My Competencies", icon: "📈" },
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


interface ProjectLabData {
  stakeholder: string;
  sheets: string[];
  headers: string[];
  rows: string[][];
  csvFile: string;
  taskFormulas: Record<string, { prompt: string; prefixes: string[]; example: string }>;
}

const PROJECT_LAB: Record<string, ProjectLabData> = {
  "PRJ-INT-RETAIL-001": {
    stakeholder: "VP Commercial Operations (Multi-City Retail)",
    sheets: ["01_Sales_Log (60 rows)", "02_Product_Master (12 SKUs)", "03_Regional_Summary", "04_Executive_Brief"],
    headers: ["Order_ID", "City", "SKU", "Qty", "Unit_Price", "Status"],
    rows: [
      ["ORD-101", "Jakarta", "SKU-A1", "12", "?", "Cek Formula"],
      ["ORD-102", "Bandung", "SKU-B4", "8", "?", "Cek Formula"],
      ["ORD-103", "Surabaya", "SKU-C2", "20", "?", "Cek Formula"],
      ["ORD-104", "Medan", "SKU-A1", "5", "?", "Cek Formula"],
    ],
    csvFile: "Order_ID,City,SKU,Qty,Discount_Pct\nORD-101,Jakarta,SKU-A1,12,0.05\nORD-102,Bandung,SKU-B4,8,0.00\nORD-103,Surabaya,SKU-C2,20,0.10\nORD-104,Medan,SKU-A1,5,0.00",
    taskFormulas: {
      t1: { prompt: "Ambil Unit Price dari 02_Product_Master berdasarkan SKU di C5", prefixes: ["=XLOOKUP(", "=VLOOKUP("], example: "=XLOOKUP(C5,'02_Product_Master'!$A$2:$A$13,'02_Product_Master'!$C$2:$C$13,0)" },
      t2: { prompt: "Hitung Gross Profit aman dari error (Revenue - COGS)", prefixes: ["=IFERROR(", "=E5-F5", "=(D5*E5)"], example: "=IFERROR((D5*E5)-(D5*F5),0)" },
      t3: { prompt: "Total Revenue khusus wilayah Jakarta", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(G$2:G$61,B$2:B$61,\"Jakarta\")" },
      t4: { prompt: "Tandai High Value jika Revenue >= 3000000", prefixes: ["=IF("], example: "=IF(G5>=3000000,\"High Value\",\"Standard\")" },
    },
  },
  "PRJ-INT-HR-002": {
    stakeholder: "HR Operations Lead (Monthly Payroll Audit)",
    sheets: ["01_Raw_Attendance (120 rows)", "02_Divisions_Clean", "03_Overtime_Calc", "04_Audit_Summary"],
    headers: ["Emp_ID", "Dept_Raw", "Late_Min", "OT_Hours", "Status"],
    rows: [
      ["EMP-011", "  finance ", "0", "3.5", "Bersihkan"],
      ["EMP-012", "MARKETING  ", "18", "0.0", "Telat"],
      ["EMP-013", "  ops   ", "5", "4.0", "Bersihkan"],
    ],
    csvFile: "Emp_ID,Dept_Raw,Present_Days,Late_Min,OT_Hours\nEMP-011,  finance ,22,0,3.5\nEMP-012,MARKETING  ,21,18,0.0\nEMP-013,  ops   ,22,5,4.0",
    taskFormulas: {
      t1: { prompt: "Bersihkan spasi & kapitalisasi nama departemen di B5", prefixes: ["=PROPER(TRIM(", "=TRIM("], example: "=PROPER(TRIM(B5))" },
      t2: { prompt: "Hitung jumlah karyawan telat (>10 menit) di divisi Finance", prefixes: ["=COUNTIFS(", "=COUNTIF("], example: "=COUNTIFS(B$2:B$121,\"Finance\",C$2:C$121,\">10\")" },
      t3: { prompt: "Status lembur otomatis jika OT_Hours >= 2", prefixes: ["=IF(", "=IFS("], example: "=IF(D5>=2,\"Bayar Lembur\",\"Reguler\")" },
      t4: { prompt: "Total jam lembur per divisi", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(D$2:D$121,B$2:B$121,\"Finance\")" },
    },
  },
  "PRJ-INT-INV-003": {
    stakeholder: "Supply Chain Manager (Multi-SKU Warehouse)",
    sheets: ["01_Stock_Movement", "02_SKU_Master", "03_Reorder_Monitor", "04_Summary"],
    headers: ["SKU", "Stock_In", "Stock_Out", "Safety_Stock", "Alert"],
    rows: [
      ["SKU-101", "120", "110", "25", "Kritis?"],
      ["SKU-102", "200", "90", "30", "Aman?"],
      ["SKU-103", "80", "75", "15", "Kritis?"],
    ],
    csvFile: "SKU,Opening,Stock_In,Stock_Out,Safety_Stock\nSKU-101,10,120,110,25\nSKU-102,20,200,90,30\nSKU-103,5,80,75,15",
    taskFormulas: {
      t1: { prompt: "Ambil Safety Stock dari 02_SKU_Master berdasarkan SKU di A5", prefixes: ["=XLOOKUP(", "=VLOOKUP("], example: "=XLOOKUP(A5,'02_SKU_Master'!$A$2:$A$50,'02_SKU_Master'!$D$2:$D$50,0)" },
      t2: { prompt: "Total barang keluar untuk SKU-101", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(C$2:C$100,A$2:A$100,\"SKU-101\")" },
      t3: { prompt: "Buat label 'Reorder Now' jika Stok Akhir <= Safety Stock", prefixes: ["=IF("], example: "=IF(E5<=D5,\"Reorder Now\",\"OK\")" },
      t4: { prompt: "Hitung nilai persediaan aman error", prefixes: ["=IFERROR(", "=E5*"], example: "=IFERROR(E5*F5,0)" },
    },
  },
  "PRJ-ADV-FREIGHT-001": {
    stakeholder: "Regional Logistics Director (SLA & Margin Review)",
    sheets: ["01_Shipments (72 rows)", "02_Rate_Matrix (2D)", "03_SLA_Analysis", "04_Pivot_Summary"],
    headers: ["Ship_ID", "Origin", "Dest", "Service_Code", "Delay_Hrs"],
    rows: [
      ["SHP-201", "Jakarta", "Surabaya", "FREIGHT-EXP-01", "0"],
      ["SHP-202", "Bandung", "Medan", "FREIGHT-COLD-04", "14"],
      ["SHP-203", "Surabaya", "Jakarta", "FREIGHT-STD-02", "3"],
    ],
    csvFile: "Ship_ID,Origin,Dest,Service_Code,Weight_Kg,Delay_Hrs\nSHP-201,Jakarta,Surabaya,FREIGHT-EXP-01,120,0\nSHP-202,Bandung,Medan,FREIGHT-COLD-04,80,14\nSHP-203,Surabaya,Jakarta,FREIGHT-STD-02,200,3",
    taskFormulas: {
      t1: { prompt: "Two-Way lookup tarif berdasarkan Origin (B5) & Dest (C5)", prefixes: ["=IFERROR(INDEX(", "=INDEX("], example: "=IFERROR(INDEX('02_Rate_Matrix'!$B$2:$E$5,MATCH(B5,'02_Rate_Matrix'!$A$2:$A$5,0),MATCH(C5,'02_Rate_Matrix'!$B$1:$E$1,0)),0)" },
      t2: { prompt: "Hitung jumlah pengiriman layanan wildcard *EXP*", prefixes: ["=COUNTIFS(", "=COUNTIF("], example: "=COUNTIFS(D$2:D$73,\"*EXP*\")" },
      t3: { prompt: "Klasifikasi Critical Delay jika Delay_Hrs >= 12", prefixes: ["=IF("], example: "=IF(F5>=12,\"Critical Delay\",\"On SLA\")" },
      t4: { prompt: "Total biaya pengiriman layanan *COLD*", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(G$2:G$73,D$2:D$73,\"*COLD*\")" },
    },
  },
  "PRJ-ADV-SAAS-002": {
    stakeholder: "Head of Finance & Growth (B2B SaaS Board Pack)",
    sheets: ["01_Subscriptions", "02_MRR_Bridge", "03_Cohort_Matrix", "04_Board_Summary"],
    headers: ["Cust_ID", "Cohort_Month", "Plan", "MRR_Prev", "MRR_Curr"],
    rows: [
      ["C-001", "2026-01", "Pro", "1500000", "2000000"],
      ["C-002", "2026-01", "Starter", "500000", "0"],
      ["C-003", "2026-02", "Enterprise", "5000000", "5000000"],
    ],
    csvFile: "Cust_ID,Cohort_Month,Plan,MRR_Prev,MRR_Curr\nC-001,2026-01,Pro,1500000,2000000\nC-002,2026-01,Starter,500000,0\nC-003,2026-02,Enterprise,5000000,5000000",
    taskFormulas: {
      t1: { prompt: "Klasifikasi MRR Movement (Expansion / Churn / Retained)", prefixes: ["=IF(", "=IFS("], example: "=IF(E5=0,\"Churn\",IF(E5>D5,\"Expansion\",\"Retained\"))" },
      t2: { prompt: "Total Expansion MRR bulan berjalan", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(F$2:F$200,G$2:G$200,\"Expansion\")" },
      t3: { prompt: "Hitung Churn Rate aman dari #DIV/0!", prefixes: ["=IFERROR("], example: "=IFERROR(SUMIFS(D$2:D$200,G$2:G$200,\"Churn\")/SUM(D$2:D$200),0)" },
      t4: { prompt: "Ambil nilai retensi Cohort via INDEX/MATCH", prefixes: ["=INDEX(", "=IFERROR(INDEX("], example: "=INDEX($B$2:$M$13,MATCH(A5,$A$2:$A$13,0),MATCH(B5,$B$1:$M$1,0))" },
    },
  },
  "PRJ-ADV-BUDGET-003": {
    stakeholder: "CFO Office (Quarterly Variance Pack)",
    sheets: ["01_GL_Actuals", "02_Budget_Plan", "03_Variance_Report", "04_Exec_Highlights"],
    headers: ["GL_Code", "Dept", "Type", "Budget", "Actual"],
    rows: [
      ["GL-401", "Sales", "Revenue", "500000000", "540000000"],
      ["GL-602", "Marketing", "Cost", "120000000", "138000000"],
      ["GL-610", "IT", "Cost", "80000000", "74000000"],
    ],
    csvFile: "GL_Code,Dept,Type,Budget,Actual\nGL-401,Sales,Revenue,500000000,540000000\nGL-602,Marketing,Cost,120000000,138000000\nGL-610,IT,Cost,80000000,74000000",
    taskFormulas: {
      t1: { prompt: "Lookup nama Departemen dari GL_Code di A5", prefixes: ["=INDEX(", "=XLOOKUP(", "=VLOOKUP("], example: "=XLOOKUP(A5,'02_Budget_Plan'!$A$2:$A$50,'02_Budget_Plan'!$B$2:$B$50,\"-\")" },
      t2: { prompt: "Hitung Variance (%) aman dari #DIV/0!", prefixes: ["=IFERROR("], example: "=IFERROR((E5-D5)/D5,0)" },
      t3: { prompt: "Label Favorable/Unfavorable tergantung Type (Revenue vs Cost)", prefixes: ["=IF("], example: "=IF(C5=\"Revenue\",IF(E5>=D5,\"Favorable\",\"Unfavorable\"),IF(E5<=D5,\"Favorable\",\"Unfavorable\"))" },
      t4: { prompt: "Total deviasi biaya Unfavorable", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(F$2:F$100,G$2:G$100,\"Unfavorable\")" },
    },
  },
};

const MASTERY_QUIZ = [
  { id: "q1", part: "Knowledge", q: "Keunggulan utama XLOOKUP dibanding VLOOKUP adalah...", opts: ["Bisa mencari ke arah kiri tanpa memindah kolom", "Hanya bisa dipakai di Excel 2010", "Otomatis menghapus duplikat"], ans: 0 },
  { id: "q2", part: "Formula Interpretation", q: "Apa fungsi argumen terakhir 0 atau FALSE pada MATCH(val, rng, 0)?", opts: ["Urutan menurun", "Exact match (cocok persis)", "Pencarian wildcard saja"], ans: 1 },
  { id: "q3", part: "Practical Exercise", q: "Untuk menghitung total penjualan hanya di Jakarta DAN kategori Elektronik, fungsi yang paling tepat adalah...", opts: ["SUMIF", "SUMIFS", "COUNTIF"], ans: 1 },
  { id: "q4", part: "Error ID", q: "Error #DIV/0! paling rapi ditangani dengan membungkus rumus memakai...", opts: ["TRIM()", "IFERROR()", "PROPER()"], ans: 1 },
];

const CHALLENGE_QUIZ = [
  { id: "c1", q: "Two-Way INDEX/MATCH yang dinamis untuk baris B5 & kolom C5 membutuhkan berapa fungsi MATCH?", opts: ["1 MATCH", "2 MATCH (baris & kolom)", "Tidak perlu MATCH"], ans: 1 },
  { id: "c2", q: "Pada SUMIFS(sum_range, criteria_range1, criteria1), jika ukuran range tidak sama akan muncul error...", opts: ["#VALUE!", "#NAME?", "#REF!"], ans: 0 },
  { id: "c3", q: "Wildcard untuk mencocokkan teks yang mengandung kata EXP di mana saja adalah...", opts: ["?EXP?", "*EXP*", "~EXP~"], ans: 1 },
];

function FuncelLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" className={className} role="img" aria-label="FUNCEL logo">
      <defs>
        <linearGradient id="funcelBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
        <linearGradient id="funcelSpark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="30" fill="url(#funcelBg)" />
      <g stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="2">
        <line x1="6" y1="44" x2="122" y2="44" />
        <line x1="6" y1="84" x2="122" y2="84" />
        <line x1="44" y1="6" x2="44" y2="122" />
        <line x1="84" y1="6" x2="84" y2="122" />
      </g>
      <rect x="86" y="20" width="22" height="18" rx="6" fill="url(#funcelSpark)" opacity="0.92" />
      <path d="M36 28 H90 C94.4 28 98 31.6 98 36 V40 C98 44.4 94.4 48 90 48 H54 V62 H82 C86.4 62 90 65.6 90 70 V72 C90 76.4 86.4 80 82 80 H54 V96 C54 100.4 50.4 104 46 104 H42 C37.6 104 34 100.4 34 96 V36 C34 31.6 37.6 28 42 28 Z" fill="#FFFFFF" />
      <circle cx="88" cy="96" r="8" fill="#34D399" />
    </svg>
  );
}

/** Distinct 340x520 SVG card frame architecture per rarity tier + locked overlay + unique animations */
function buildVerticalBadgeSVG(a: Achievement, isLocked = false): string {
  const pts = RARITY_POINTS[a.rarity];
  const isMythic = a.rarity === "Mythical";
  const isLeg = a.rarity === "Legendary";
  const isIce = a.id === "a27";
  const title = a.title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const desc = a.desc.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const lockedStamp = isLocked
    ? `<g>
        <rect x="0" y="0" width="340" height="520" rx="28" fill="#0B1220" fill-opacity="0.28"/>
        <g transform="rotate(-24 170 260)">
          <rect x="-24" y="216" width="388" height="86" fill="#0F172A" fill-opacity="0.76"/>
          <line x1="-24" y1="224" x2="364" y2="224" stroke="#E2E8F0" stroke-opacity="0.85" stroke-width="2.5" stroke-dasharray="10 6"/>
          <line x1="-24" y1="294" x2="364" y2="294" stroke="#E2E8F0" stroke-opacity="0.85" stroke-width="2.5" stroke-dasharray="10 6"/>
          <text x="170" y="272" text-anchor="middle" fill="#F8FAFC" fill-opacity="0.96" font-family="Inter,Arial,sans-serif" font-size="40" font-weight="900" letter-spacing="8">LOCKED</text>
        </g>
      </g>`
    : "";
  const iconAlpha = isLocked ? ' opacity="0.62"' : "";

  if (a.rarity === "Common") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="520" viewBox="0 0 340 520">
      <rect width="340" height="520" rx="26" fill="#CBD5E1"/>
      <rect x="6" y="6" width="328" height="508" rx="21" fill="#F8FAFC"/>
      <rect x="18" y="18" width="304" height="484" rx="14" fill="none" stroke="#94A3B8" stroke-width="1" stroke-dasharray="4 4"/>
      <text x="170" y="56" text-anchor="middle" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="800" letter-spacing="2.4">COMMON • ${pts} PTS</text>
      <circle cx="170" cy="162" r="56" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
      <text x="170" y="180" text-anchor="middle" font-size="50"${iconAlpha}>${a.icon}</text>
      <text x="170" y="274" text-anchor="middle" fill="#0F172A" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title.slice(0, 26)}</text>
      <text x="170" y="300" text-anchor="middle" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${a.cat.toUpperCase()}</text>
      <foreignObject x="32" y="328" width="276" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#475569;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="48" y1="454" x2="292" y2="454" stroke="#CBD5E1"/>
      ${lockedStamp}
      <text x="170" y="482" text-anchor="middle" fill="#94A3B8" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">FUNCEL • STANDARD</text>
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
      <text x="170" y="180" text-anchor="middle" font-size="50"${iconAlpha}>${a.icon}</text>
      <text x="170" y="276" text-anchor="middle" fill="#ECFDF5" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title.slice(0, 26)}</text>
      <text x="170" y="302" text-anchor="middle" fill="#5EEAD4" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${a.cat.toUpperCase()}</text>
      <foreignObject x="32" y="328" width="276" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#CCFBF1;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="48" y1="454" x2="292" y2="454" stroke="#5EEAD4" stroke-opacity="0.35"/>
      ${lockedStamp}
      <text x="170" y="482" text-anchor="middle" fill="#99F6E4" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">FUNCEL • EMERALD FRAME</text>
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
      <text x="170" y="180" text-anchor="middle" font-size="50"${iconAlpha}>${a.icon}</text>
      <text x="170" y="276" text-anchor="middle" fill="#EFF6FF" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title.slice(0, 26)}</text>
      <text x="170" y="302" text-anchor="middle" fill="#93C5FD" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${a.cat.toUpperCase()}</text>
      <foreignObject x="32" y="328" width="276" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#DBEAFE;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="56" y1="452" x2="284" y2="452" stroke="#60A5FA" stroke-opacity="0.45"/>
      ${lockedStamp}
      <text x="170" y="482" text-anchor="middle" fill="#93C5FD" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">FUNCEL • SAPPHIRE BEZEL</text>
    </svg>`;
  }

  if (a.rarity === "Epic") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 520" class="w-full h-auto block overflow-visible">
      <defs>
        <linearGradient id="epicBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#281247"/><stop offset="100%" stop-color="#11061F"/></linearGradient>
        <linearGradient id="epicEdge" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F5D0FE"/><stop offset="50%" stop-color="#9333EA"/><stop offset="100%" stop-color="#C084FC"/></linearGradient>
        <radialGradient id="epicGlow" cx="50%" cy="32%" r="45%"><stop offset="0%" stop-color="#C084FC" stop-opacity="0.38"/><stop offset="100%" stop-color="#120721" stop-opacity="0"/></radialGradient>
      </defs>
      <path d="M170 4 L298 46 Q326 56 326 88 V474 Q326 506 294 508 H46 Q14 506 14 474 V88 Q14 56 42 46 Z" fill="url(#epicEdge)"/>
      <path d="M170 12 L292 52 Q318 60 318 90 V470 Q318 498 290 500 H50 Q22 498 22 470 V90 Q22 60 48 52 Z" fill="url(#epicBg)"/>
      <path d="M170 12 L292 52 Q318 60 318 90 V470 Q318 498 290 500 H50 Q22 498 22 470 V90 Q22 60 48 52 Z" fill="url(#epicGlow)"/>
      <polygon points="170,12 182,28 170,40 158,28" fill="#F5D0FE" stroke="#A855F7" stroke-width="1.5"/>
      <text x="170" y="72" text-anchor="middle" fill="#E9D5FF" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="800" letter-spacing="2.4">EPIC • ${pts} PTS</text>
      <circle cx="170" cy="170" r="62" fill="none" stroke="#D8B4FE" stroke-width="1.2" stroke-dasharray="6 4"/>
      <circle cx="170" cy="170" r="52" fill="#9333EA" fill-opacity="0.26" stroke="#E879F9" stroke-width="2.5"/>
      <text x="170" y="188" text-anchor="middle" font-size="50"${iconAlpha}>${a.icon}</text>
      <text x="170" y="278" text-anchor="middle" fill="#FAF5FF" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title.slice(0, 26)}</text>
      <text x="170" y="304" text-anchor="middle" fill="#D8B4FE" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${a.cat.toUpperCase()}</text>
      <foreignObject x="36" y="330" width="268" height="96"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#E9D5FF;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="52" y1="452" x2="288" y2="452" stroke="#E879F9" stroke-opacity="0.4"/>
      ${lockedStamp}
      <text x="170" y="478" text-anchor="middle" fill="#D8B4FE" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">FUNCEL • AMETHYST CREST</text>
    </svg>`;
  }

  if (isLeg) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 520" class="w-full h-auto block overflow-visible">
      <defs>
        <linearGradient id="legEdge" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FEF08A"><animate attributeName="stop-color" values="#FEF08A;#B45309;#FDE68A;#FEF08A" dur="5s" repeatCount="indefinite"/></stop>
          <stop offset="50%" stop-color="#D97706"/>
          <stop offset="100%" stop-color="#FDE68A"><animate attributeName="stop-color" values="#FDE68A;#D97706;#FEF08A;#FDE68A" dur="5s" repeatCount="indefinite"/></stop>
        </linearGradient>
        <linearGradient id="legBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#352205"/><stop offset="55%" stop-color="#1A1003"/><stop offset="100%" stop-color="#291904"/></linearGradient>
        <linearGradient id="goldSheen" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
          <stop offset="50%" stop-color="#FEF3C7" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="legOctClip">
          <path d="M72 34 H134 L170 8 L206 34 H268 L314 78 V438 L268 486 H204 L170 508 L136 486 H72 L26 438 V78 Z"/>
        </clipPath>
      </defs>
      <path d="M4 176 L26 154 V212 L8 228 Z" fill="url(#legEdge)"/>
      <path d="M336 176 L314 154 V212 L332 228 Z" fill="url(#legEdge)"/>
      <path d="M68 26 H132 L170 0 L208 26 H272 L322 74 V442 L272 494 H206 L170 518 L134 494 H68 L18 442 V74 Z" fill="url(#legEdge)"/>
      <path d="M72 34 H134 L170 8 L206 34 H268 L314 78 V438 L268 486 H204 L170 508 L136 486 H72 L26 438 V78 Z" fill="url(#legBg)"/>
      <g clip-path="url(#legOctClip)">
        <g transform="translate(170,170)">
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="28s" repeatCount="indefinite"/>
            <polygon points="0,0 -26,-230 26,-230" fill="#FDE68A" fill-opacity="0.08"/>
            <polygon points="0,0 165,-155 205,-100" fill="#FDE68A" fill-opacity="0.07"/>
            <polygon points="0,0 230,-26 230,26" fill="#FDE68A" fill-opacity="0.07"/>
            <polygon points="0,0 155,165 100,205" fill="#FDE68A" fill-opacity="0.06"/>
            <polygon points="0,0 -26,230 26,230" fill="#FDE68A" fill-opacity="0.08"/>
            <polygon points="0,0 -165,155 -205,100" fill="#FDE68A" fill-opacity="0.07"/>
            <polygon points="0,0 -230,-26 -230,26" fill="#FDE68A" fill-opacity="0.07"/>
            <polygon points="0,0 -155,-165 -100,-205" fill="#FDE68A" fill-opacity="0.06"/>
          </g>
        </g>
        <circle cx="62" cy="410" r="2.6" fill="#FEF08A"><animate attributeName="cy" values="450;90;450" dur="6.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.85;0" dur="6.2s" repeatCount="indefinite"/></circle>
        <circle cx="278" cy="390" r="2.4" fill="#FBBF24"><animate attributeName="cy" values="440;80;440" dur="5.4s" begin="-2.1s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.8;0" dur="5.4s" begin="-2.1s" repeatCount="indefinite"/></circle>
        <rect x="-150" y="0" width="80" height="560" fill="url(#goldSheen)" transform="skewX(-22)">
          <animate attributeName="x" values="-180;520" dur="5s" repeatCount="indefinite"/>
        </rect>
      </g>
      <path d="M78 44 H136 L170 20 L204 44 H262 L302 82 V434 L262 476 H202 L170 496 L138 476 H78 L38 434 V82 Z" fill="none" stroke="#FBBF24" stroke-width="1.3" stroke-opacity="0.72"/>
      <polygon points="154,28 170,12 186,28 170,38" fill="#FEF08A" stroke="#B45309" stroke-width="1.5"/>
      <text x="170" y="72" text-anchor="middle" fill="#FDE68A" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="900" letter-spacing="2.4">★ LEGENDARY • ${pts} PTS ★</text>
      <circle cx="170" cy="170" r="66" fill="none" stroke="#FDE68A" stroke-width="1" stroke-dasharray="3 5" stroke-opacity="0.75"/>
      <circle cx="170" cy="170" r="54" fill="#D97706" fill-opacity="0.24" stroke="url(#legEdge)" stroke-width="3"/>
      <text x="170" y="188" text-anchor="middle" font-size="52"${iconAlpha}>${a.icon}</text>
      <text x="170" y="278" text-anchor="middle" fill="#FEF3C7" font-family="Inter,Arial,sans-serif" font-size="19.5" font-weight="900">${title.slice(0, 25)}</text>
      <rect x="88" y="292" width="164" height="22" rx="11" fill="#F59E0B" fill-opacity="0.22" stroke="#FBBF24" stroke-opacity="0.5"/>
      <text x="170" y="307" text-anchor="middle" fill="#FDE68A" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800">${a.cat.toUpperCase()}</text>
      <foreignObject x="42" y="330" width="256" height="94"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#FEF3C7;font-family:Inter,Arial,sans-serif;font-size:12.5px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="60" y1="444" x2="280" y2="444" stroke="#FBBF24" stroke-opacity="0.45"/>
      ${lockedStamp}
      <text x="170" y="468" text-anchor="middle" fill="#FDE68A" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="800" letter-spacing="1.6">FUNCEL • IMPERIAL GOLD</text>
    </svg>`;
  }

  const bg = isIce ? "#061524" : "#150726";
  const outerFins = isIce
    ? `<g opacity="0.95">
        <polygon points="170,-4 188,20 170,38 152,20" fill="#BAE6FD" stroke="#38BDF8" stroke-width="1.5"/>
        <polygon points="2,140 28,118 28,196 4,178" fill="#7DD3FC" fill-opacity="0.85"/>
        <polygon points="338,140 312,118 312,196 336,178" fill="#7DD3FC" fill-opacity="0.85"/>
        <polygon points="6,320 26,304 26,366 10,350" fill="#38BDF8" fill-opacity="0.7"/>
        <polygon points="334,320 314,304 314,366 330,350" fill="#38BDF8" fill-opacity="0.7"/>
      </g>`
    : `<g opacity="0.98">
        <path d="M170 -14 C154 12 142 18 152 38 C162 24 178 24 188 38 C198 18 186 12 170 -14 Z" fill="#A855F7">
          <animate attributeName="d" dur="0.72s" repeatCount="indefinite" values="M170 -14 C154 12 142 18 152 38 C162 24 178 24 188 38 C198 18 186 12 170 -14 Z;M164 -20 C150 6 146 20 153 38 C164 22 178 26 188 38 C196 14 182 6 164 -20 Z;M176 -16 C156 10 143 16 152 38 C163 26 177 22 187 38 C200 18 188 8 176 -16 Z;M170 -14 C154 12 142 18 152 38 C162 24 178 24 188 38 C198 18 186 12 170 -14 Z"/>
        </path>
        <path d="M170 -2 C161 14 156 22 162 34 C166 26 174 26 178 34 C184 22 179 14 170 -2 Z" fill="#F5D0FE">
          <animate attributeName="d" dur="0.54s" repeatCount="indefinite" values="M170 -2 C161 14 156 22 162 34 C166 26 174 26 178 34 C184 22 179 14 170 -2 Z;M166 -8 C159 12 157 22 163 34 C167 24 173 28 177 34 C182 18 176 10 166 -8 Z;M174 -6 C162 12 157 20 162 34 C167 26 175 24 179 34 C185 20 180 12 174 -6 Z;M170 -2 C161 14 156 22 162 34 C166 26 174 26 178 34 C184 22 179 14 170 -2 Z"/>
          <animate attributeName="opacity" values="0.72;1;0.82;0.72" dur="0.65s" repeatCount="indefinite"/>
        </path>
        <path d="M2 162 L28 128 L30 206 L6 226 Z" fill="url(#holo)" opacity="0.88">
          <animateTransform attributeName="transform" type="translate" values="0 0;-2 -5;0 0" dur="1.8s" repeatCount="indefinite"/>
        </path>
        <path d="M338 162 L312 128 L310 206 L334 226 Z" fill="url(#holo)" opacity="0.88">
          <animateTransform attributeName="transform" type="translate" values="0 0;2 -5;0 0" dur="1.8s" begin="-0.9s" repeatCount="indefinite"/>
        </path>
      </g>`;

  const elementalFX = isIce
    ? `<g opacity="0.88">
        <polygon points="68,66 73,79 68,92 63,79" fill="#BAE6FD"><animateTransform attributeName="transform" type="translate" values="0 -10;0 380" dur="5.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0" dur="5.8s" repeatCount="indefinite"/></polygon>
        <polygon points="272,90 278,105 272,120 266,105" fill="#38BDF8"><animateTransform attributeName="transform" type="translate" values="0 -20;0 350" dur="6.6s" begin="-2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.85;0" dur="6.6s" begin="-2s" repeatCount="indefinite"/></polygon>
        <rect x="34" y="114" width="110" height="2.5" fill="#22D3EE" opacity="0"><animate attributeName="opacity" values="0;0;0.85;0;0" dur="2.3s" repeatCount="indefinite"/></rect>
        <rect x="196" y="380" width="108" height="2.5" fill="#E0F2FE" opacity="0"><animate attributeName="opacity" values="0;0;0.85;0;0" dur="2.8s" begin="-0.9s" repeatCount="indefinite"/></rect>
      </g>`
    : `<g>
        <path d="M52 504 Q38 432 68 380 Q80 424 102 362 Q120 416 142 392 Q156 446 130 504 Z" fill="#7E22CE" opacity="0.62">
          <animate attributeName="d" dur="0.95s" repeatCount="indefinite" values="M52 504 Q38 432 68 380 Q80 424 102 362 Q120 416 142 392 Q156 446 130 504 Z;M52 504 Q44 416 74 358 Q88 418 96 340 Q118 408 136 376 Q160 434 130 504 Z;M52 504 Q34 422 62 368 Q82 414 108 352 Q124 412 146 384 Q158 442 130 504 Z;M52 504 Q38 432 68 380 Q80 424 102 362 Q120 416 142 392 Q156 446 130 504 Z"/>
        </path>
        <path d="M210 504 Q194 440 220 382 Q234 422 252 354 Q270 418 286 386 Q304 442 282 504 Z" fill="#9333EA" opacity="0.6">
          <animate attributeName="d" dur="0.88s" begin="-0.35s" repeatCount="indefinite" values="M210 504 Q194 440 220 382 Q234 422 252 354 Q270 418 286 386 Q304 442 282 504 Z;M210 504 Q198 424 226 364 Q240 416 246 336 Q266 408 282 374 Q306 432 282 504 Z;M210 504 Q190 432 214 374 Q236 420 258 344 Q272 414 290 382 Q302 440 282 504 Z;M210 504 Q194 440 220 382 Q234 422 252 354 Q270 418 286 386 Q304 442 282 504 Z"/>
        </path>
        <path d="M124 510 Q114 446 142 394 Q156 434 172 368 Q188 430 206 392 Q226 444 212 510 Z" fill="#C084FC" opacity="0.54">
          <animate attributeName="d" dur="0.76s" begin="-0.15s" repeatCount="indefinite" values="M124 510 Q114 446 142 394 Q156 434 172 368 Q188 430 206 392 Q226 444 212 510 Z;M124 510 Q118 428 146 376 Q160 426 168 342 Q186 420 202 380 Q228 434 212 510 Z;M124 510 Q112 436 138 386 Q154 428 176 356 Q190 424 210 386 Q224 440 212 510 Z;M124 510 Q114 446 142 394 Q156 434 172 368 Q188 430 206 392 Q226 444 212 510 Z"/>
        </path>
        <path d="M144 504 Q142 458 162 426 Q170 452 178 416 Q194 452 192 504 Z" fill="#F5D0FE" opacity="0.52">
          <animate attributeName="d" dur="0.62s" repeatCount="indefinite" values="M144 504 Q142 458 162 426 Q170 452 178 416 Q194 452 192 504 Z;M144 504 Q140 442 158 410 Q170 444 174 398 Q192 440 192 504 Z;M144 504 Q146 448 166 416 Q170 446 182 406 Q196 446 192 504 Z;M144 504 Q142 458 162 426 Q170 452 178 416 Q194 452 192 504 Z"/>
          <animate attributeName="opacity" values="0.32;0.7;0.38;0.32" dur="0.68s" repeatCount="indefinite"/>
        </path>
        <circle cx="80" cy="430" r="3.4" fill="#F5D0FE"><animate attributeName="cy" values="475;88;475" dur="2.9s" repeatCount="indefinite"/><animate attributeName="cx" values="80;94;72;80" dur="2.9s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.95;0" dur="2.9s" repeatCount="indefinite"/></circle>
        <circle cx="136" cy="450" r="2.8" fill="#E879F9"><animate attributeName="cy" values="480;110;480" dur="2.4s" begin="-0.7s" repeatCount="indefinite"/><animate attributeName="cx" values="136;122;148;136" dur="2.4s" begin="-0.7s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.95;0" dur="2.4s" begin="-0.7s" repeatCount="indefinite"/></circle>
        <circle cx="204" cy="445" r="3.0" fill="#FDE68A"><animate attributeName="cy" values="478;104;478" dur="2.7s" begin="-1.2s" repeatCount="indefinite"/><animate attributeName="cx" values="204;218;194;204" dur="2.7s" begin="-1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0" dur="2.7s" begin="-1.2s" repeatCount="indefinite"/></circle>
        <circle cx="258" cy="440" r="3.2" fill="#E879F9"><animate attributeName="cy" values="472;86;472" dur="2.6s" begin="-0.4s" repeatCount="indefinite"/><animate attributeName="cx" values="258;242;268;258" dur="2.6s" begin="-0.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.95;0" dur="2.6s" begin="-0.4s" repeatCount="indefinite"/></circle>
        <circle cx="168" cy="460" r="2.4" fill="#FFFFFF"><animate attributeName="cy" values="485;135;485" dur="2.1s" begin="-1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0" dur="2.1s" begin="-1.5s" repeatCount="indefinite"/></circle>
      </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 520" class="w-full h-auto block overflow-visible">
    <defs>
      <linearGradient id="holo" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FF7CE5"><animate attributeName="stop-color" values="#FF7CE5;#38BDF8;#6EE7B7;#FDE047;#A855F7;#FF7CE5" dur="4.5s" repeatCount="indefinite"/></stop>
        <stop offset="50%" stop-color="#38BDF8"><animate attributeName="stop-color" values="#38BDF8;#6EE7B7;#FDE047;#A855F7;#FF7CE5;#38BDF8" dur="4.5s" repeatCount="indefinite"/></stop>
        <stop offset="100%" stop-color="#FDE047"><animate attributeName="stop-color" values="#FDE047;#A855F7;#FF7CE5;#38BDF8;#6EE7B7;#FDE047" dur="4.5s" repeatCount="indefinite"/></stop>
      </linearGradient>
      <linearGradient id="holoSheen" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
        <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="myShieldClip">
        <path d="M170 14 L306 66 V406 L170 502 L34 406 V66 Z"/>
      </clipPath>
    </defs>
    ${outerFins}
    <path d="M170 4 L316 60 V412 L170 514 L24 412 V60 Z" fill="url(#holo)"/>
    <path d="M170 14 L306 66 V406 L170 502 L34 406 V66 Z" fill="${bg}"/>
    <g clip-path="url(#myShieldClip)">
      ${elementalFX}
      <rect x="-150" y="0" width="84" height="560" fill="url(#holoSheen)" transform="skewX(-24)">
        <animate attributeName="x" values="-180;520" dur="4.4s" repeatCount="indefinite"/>
      </rect>
    </g>
    <path d="M170 24 L296 72 V400 L170 490 L44 400 V72 Z" fill="none" stroke="url(#holo)" stroke-width="1.3" stroke-opacity="0.65"/>
    <text x="170" y="76" text-anchor="middle" fill="url(#holo)" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="900" letter-spacing="2.4">◆ MYTHICAL • ${pts} PTS ◆</text>
    <polygon points="170,104 226,136 226,198 170,230 114,198 114,136" fill="${isIce ? "#0284C7" : "#7E22CE"}" fill-opacity="0.28" stroke="url(#holo)" stroke-width="2.5"/>
    <text x="170" y="185" text-anchor="middle" font-size="52"${iconAlpha}>${a.icon}</text>
    <text x="170" y="274" text-anchor="middle" fill="url(#holo)" font-family="Inter,Arial,sans-serif" font-size="19.5" font-weight="900">${title.slice(0, 25)}</text>
    <text x="170" y="300" text-anchor="middle" fill="${isIce ? "#7DD3FC" : "#F0ABFC"}" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800">${a.cat.toUpperCase()}</text>
    <foreignObject x="44" y="324" width="252" height="90"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#E2E8F0;font-family:Inter,Arial,sans-serif;font-size:12.5px;line-height:1.42;text-align:center;">${desc}</div></foreignObject>
    <line x1="76" y1="426" x2="264" y2="426" stroke="url(#holo)" stroke-opacity="0.5"/>
    ${lockedStamp}
    <text x="170" y="452" text-anchor="middle" fill="${isIce ? "#7DD3FC" : "#E9D5FF"}" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="800" letter-spacing="1.4">${isIce ? "FUNCEL • GLITCH ICE" : "FUNCEL • PURPLE FLAME"}</text>
  </svg>`;
}

const BadgeCardStage = memo(function BadgeCardStage({ badge, isLocked = false }: { badge: Achievement; isLocked?: boolean }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const svgHtml = useMemo(() => buildVerticalBadgeSVG(badge, isLocked), [badge, isLocked]);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    const gl = glareRef.current;
    if (!el || !gl) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 14;
    const ry = (x - 0.5) * 16;
    el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
    gl.style.opacity = "0.22";
    gl.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.55), rgba(255,255,255,0.06) 40%, transparent 64%)`;
  };

  const handleLeave = () => {
    const el = cardRef.current;
    const gl = glareRef.current;
    if (el) el.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
    if (gl) gl.style.opacity = "0";
  };

  return (
    <div className="flex justify-center py-2" style={{ perspective: "950px" }}>
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ transformStyle: "preserve-3d", transition: "transform 0.16s ease-out" }}
        className="relative w-full max-w-[280px] sm:max-w-[300px] cursor-pointer overflow-visible drop-shadow-2xl"
      >
        <div
          className={`w-full [&>svg]:w-full [&>svg]:h-auto [&>svg]:block transition-opacity duration-200 ${
            isLocked ? "opacity-75 saturate-[0.55]" : ""
          }`}
          dangerouslySetInnerHTML={{ __html: svgHtml }}
        />
        <div
          ref={glareRef}
          className="pointer-events-none absolute inset-0 rounded-[28px]"
          style={{ opacity: 0, transition: "opacity 0.25s ease", mixBlendMode: "screen" }}
        />
      </div>
    </div>
  );
});

/** Real SVG animated avatar overlay for Mythical frames */
function AvatarWithFrame({
  initials,
  frame,
  size = "sm",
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
        : frame === "frame-gold-halo"
          ? "bg-gradient-to-tr from-amber-500 via-yellow-100 to-amber-600 shadow-sm shadow-amber-400/40"
          : frame === "frame-amber-prism"
            ? "bg-gradient-to-br from-emerald-500 via-teal-200 to-cyan-600 shadow-sm shadow-teal-400/40"
            : frame === "frame-solar-gleam"
              ? "bg-gradient-to-tr from-rose-500 via-orange-200 to-pink-500 shadow-sm shadow-rose-400/40"
              : "bg-slate-300 dark:bg-slate-700";

  return (
    <div className={`relative shrink-0 ${dim}`}>
      {frame === "frame-gold-halo" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] pointer-events-none z-10 overflow-visible">
          <g transform="translate(50,50)">
            <g>
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="12s" repeatCount="indefinite" />
              <circle r="48" fill="none" stroke="#FDE68A" strokeWidth="1.6" strokeDasharray="8 6" opacity="0.9" />
              <circle cx="0" cy="-48" r="2.8" fill="#FEF9C3" />
            </g>
          </g>
        </svg>
      )}
      {frame === "frame-amber-prism" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] pointer-events-none z-10 overflow-visible">
          <circle cx="50" cy="50" r="47.5" fill="none" stroke="#5EEAD4" strokeWidth="1" opacity="0.55" />
          <polygon points="50,-2 54,4.5 50,11 46,4.5" fill="#99F6E4">
            <animate attributeName="opacity" values="0.35;1;0.35" dur="2.1s" repeatCount="indefinite" />
          </polygon>
          <polygon points="50,89 54,95.5 50,102 46,95.5" fill="#14B8A6">
            <animate attributeName="opacity" values="0.35;1;0.35" dur="2.1s" begin="-1.05s" repeatCount="indefinite" />
          </polygon>
          <polygon points="0,50 5.5,46 11,50 5.5,54" fill="#2DD4BF">
            <animate attributeName="opacity" values="0.3;0.95;0.3" dur="2.4s" begin="-0.5s" repeatCount="indefinite" />
          </polygon>
          <polygon points="89,50 94.5,46 100,50 94.5,54" fill="#67E8F9">
            <animate attributeName="opacity" values="0.3;0.95;0.3" dur="2.4s" begin="-1.7s" repeatCount="indefinite" />
          </polygon>
        </svg>
      )}
      {frame === "frame-solar-gleam" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] pointer-events-none z-10 overflow-visible">
          <circle cx="50" cy="50" r="47.5" fill="none" stroke="#FDA4AF" strokeWidth="1.4">
            <animate attributeName="opacity" values="0.22;0.82;0.22" dur="2.8s" repeatCount="indefinite" />
          </circle>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0" dur="2.2s" repeatCount="indefinite" />
            <path d="M41 5 L44 -1.5 L50 3 L56 -1.5 L59 5 Z" fill="#FDBA74" stroke="#E11D48" strokeWidth="0.9" />
          </g>
        </svg>
      )}
      {frame === "frame-purple-flame" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10 overflow-visible">
          <path d="M50 -4 C41 14 35 16 40 30 C47 22 54 22 60 30 C65 16 59 14 50 -4 Z" fill="#A855F7" opacity="0.95">
            <animate attributeName="d" dur="0.65s" repeatCount="indefinite" values="M50 -4 C41 14 35 16 40 30 C47 22 54 22 60 30 C65 16 59 14 50 -4 Z;M45 -8 C38 10 36 18 41 30 C48 20 54 24 60 30 C64 14 56 8 45 -8 Z;M55 -6 C42 12 36 16 40 30 C47 24 53 20 59 30 C66 16 60 10 55 -6 Z;M50 -4 C41 14 35 16 40 30 C47 22 54 22 60 30 C65 16 59 14 50 -4 Z" />
          </path>
          <path d="M50 4 C45 16 42 20 45 27 C48 23 52 23 55 27 C58 20 55 16 50 4 Z" fill="#F5D0FE">
            <animate attributeName="d" dur="0.48s" repeatCount="indefinite" values="M50 4 C45 16 42 20 45 27 C48 23 52 23 55 27 C58 20 55 16 50 4 Z;M47 0 C43 14 43 20 45 27 C48 22 52 24 55 27 C57 18 54 12 47 0 Z;M53 2 C45 14 43 19 45 27 C48 23 52 21 55 27 C59 18 56 12 53 2 Z;M50 4 C45 16 42 20 45 27 C48 23 52 23 55 27 C58 20 55 16 50 4 Z" />
          </path>
          <path d="M22 14 C16 26 13 28 19 40 C26 34 31 30 32 22 Z" fill="#9333EA" opacity="0.9">
            <animate attributeName="d" dur="0.72s" repeatCount="indefinite" values="M22 14 C16 26 13 28 19 40 C26 34 31 30 32 22 Z;M18 10 C14 24 14 28 20 40 C27 32 30 28 32 22 Z;M25 12 C18 24 13 27 19 40 C26 34 32 30 32 22 Z;M22 14 C16 26 13 28 19 40 C26 34 31 30 32 22 Z" />
          </path>
          <path d="M78 14 C84 26 87 28 81 40 C74 34 69 30 68 22 Z" fill="#E879F9" opacity="0.9">
            <animate attributeName="d" dur="0.78s" begin="-0.3s" repeatCount="indefinite" values="M78 14 C84 26 87 28 81 40 C74 34 69 30 68 22 Z;M82 10 C86 24 86 28 80 40 C73 32 70 28 68 22 Z;M75 12 C82 24 87 27 81 40 C74 34 68 30 68 22 Z;M78 14 C84 26 87 28 81 40 C74 34 69 30 68 22 Z" />
          </path>
          <circle cx="34" cy="10" r="2.2" fill="#F5D0FE">
            <animate attributeName="cy" values="20;-10;20" dur="1.3s" repeatCount="indefinite" />
            <animate attributeName="cx" values="34;28;38;34" dur="1.3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;0" dur="1.3s" repeatCount="indefinite" />
          </circle>
          <circle cx="68" cy="12" r="2.2" fill="#E879F9">
            <animate attributeName="cy" values="22;-12;22" dur="1.5s" begin="-0.5s" repeatCount="indefinite" />
            <animate attributeName="cx" values="68;74;64;68" dur="1.5s" begin="-0.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;0" dur="1.5s" begin="-0.5s" repeatCount="indefinite" />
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
  const [lang, setLang] = useState<"ID" | "EN">("ID");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    document.title = "FUNCEL : Learn Excel with Fun";
    consumeOAuthSession().then((cloud) => {
      if (!cloud) return;
      const gUser: StoredUser = {
        name: cloud.fullName,
        email: cloud.email,
        initials: getInitials(cloud.fullName),
        mode: "registered",
        createdAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(gUser));
      } catch {
        // ignore
      }
      setUser(gUser);
      showToast(`Selamat datang, ${gUser.name}! Masuk lewat Google berhasil.`);
    });
  }, []);
  const [notifOpen, setNotifOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [learnMode, setLearnMode] = useState<"learn" | "mastery" | "challenge">("learn");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<string>("");
  const [projFormulaFeedback, setProjFormulaFeedback] = useState<Record<string, string>>({});
  const [lastSubmittedProj, setLastSubmittedProj] = useState<{ id: string; score: number; attempt: number; passed: boolean } | null>(null);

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
  const [failedAttempts, setFailedAttempts] = useState<Record<string, number>>({});
  const [diagnosis, setDiagnosis] = useState<FormulaDiagnosis | null>(null);
  // 20-module Curriculum Catalog & Roadmap state
  const [currModId, setCurrModId] = useState<string>("M01");
  const [learnSearch, setLearnSearch] = useState<string>("");
  const [learnCatFilter, setLearnCatFilter] = useState<string>("All");
  const [learnDiffFilter, setLearnDiffFilter] = useState<"All" | "Intermediate" | "Advanced">("All");
  const [learnStatusFilter, setLearnStatusFilter] = useState<"All" | "Completed" | "Not Completed">("All");
  const [learnSort, setLearnSort] = useState<"roadmap" | "az" | "za">("roadmap");
  const [masteryAnswers, setMasteryAnswers] = useState<Record<string, number>>({});
  const [challengeAnswers, setChallengeAnswers] = useState<Record<string, number>>({});
  const [masteryOutcome, setMasteryOutcome] = useState<{ score: number; passed: boolean; msg: string } | null>(null);
  const [challengeOutcome, setChallengeOutcome] = useState<{ score: number; passed: boolean; msg: string } | null>(null);

  // Projects state
  const [projFilter, setProjFilter] = useState<"All" | "Intermediate" | "Advanced">("All");
  const [openProjectView, setOpenProjectView] = useState(false);
  const [genProject, setGenProject] = useState<{ title: string; pct: number; step: string } | null>(null);

  // Scenario Library v1.0 discovery state
  const [scSearch, setScSearch] = useState<string>("");
  const [scCatFilter, setScCatFilter] = useState<string>("All");
  const [scDiffFilter, setScDiffFilter] = useState<"All" | "Intermediate" | "Advanced">("All");
  const [scStatusFilter, setScStatusFilter] = useState<"All" | "Completed" | "Not Completed">("All");
  const [scSort, setScSort] = useState<"id" | "az" | "za">("id");
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [selectedVariationId, setSelectedVariationId] = useState<string | null>(null);

  // Achievements & 3D Tilt modal state
  const [achCat, setAchCat] = useState<string>("All");
  const [selectedAch, setSelectedAch] = useState<Achievement | null>(null);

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
        // Guests always start fresh without persisting progress
        setProg(defaultProgress());
      }
    } catch {
      // ignore
    }
  }, []);

  // Save per-user progress automatically (REGISTERED users only — Guests do not persist progress)
  useEffect(() => {
    if (!user || user.mode !== "registered") return;
    try {
      const key = progressKey(user.email);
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
    if (!isRegistered) {
      showToast("Daftar / Masuk gratis untuk meraih badge dan menyimpan progres!");
      return;
    }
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

  // Strictly enforce Legendary & Mythical avatar frame unlock requirements
  const ownsGoldHalo = prog.earnedBadgeIds.includes("a19");
  const ownsAmberPrism = prog.earnedBadgeIds.includes("a21");
  const ownsSolarGleam = prog.earnedBadgeIds.includes("a10");
  const ownsPurpleFlame = prog.earnedBadgeIds.includes("a12");
  const ownsGlitchIce = prog.earnedBadgeIds.includes("a27");
  const effectiveFrame: AvatarFrame =
    prog.frame === "frame-purple-flame" && ownsPurpleFlame
      ? "frame-purple-flame"
      : prog.frame === "frame-glitch-ice" && ownsGlitchIce
        ? "frame-glitch-ice"
        : prog.frame === "frame-gold-halo" && ownsGoldHalo
          ? "frame-gold-halo"
          : prog.frame === "frame-amber-prism" && ownsAmberPrism
            ? "frame-amber-prism"
            : prog.frame === "frame-solar-gleam" && ownsSolarGleam
              ? "frame-solar-gleam"
              : "default";

  // Learn helpers
  const activeMod = MODULES.find((m) => m.id === activeModId) || MODULES[0];
  const _legacyMapRef = LEGACY_MODULE_MAP;
  const modDoneParts = prog.completedModuleParts[activeMod.id] || [];
  const scoreCap = [100, 90, 75, 60][Math.min(hintsUsed, 3)];

  const selectModule = (modId: string) => {
    setActiveModId(modId);
    setActivePartIdx(0);
    setFormula("");
    setHintsUsed(0);
    setSimResult("");
    setDiagnosis(null);
  };

  const markPartComplete = () => {
    if (!isRegistered) {
      showToast("Mode Tamu: Daftar / Masuk gratis untuk menyimpan progres belajar!");
      return;
    }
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

  const activeEx = EXERCISE_CASES[activeMod.id];
  const modFails = failedAttempts[activeMod.id] || 0;
  const exampleUnlocked = modFails >= 3 || hintsUsed >= 3 || prog.solvedModules.includes(activeMod.id);

  const checkFormula = () => {
    const res = evaluateExerciseFormula(activeMod.id, formula);
    setDiagnosis(res);
    if (res.ok) {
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
      if (!prog.earnedBadgeIds.includes("a1") && formula.trim().startsWith("=")) {
        awardBadge("a1");
      }
    } else {
      const nextFails = (failedAttempts[activeMod.id] || 0) + 1;
      setFailedAttempts((prev) => ({ ...prev, [activeMod.id]: nextFails }));
      setSimResult(
        nextFails >= 3
          ? "3x percobaan gagal — contoh rumus benar sekarang sudah terbuka di bawah!"
          : `Belum tepat (${nextFails}/3 gagal sebelum contoh rumus benar terbuka).`
      );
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
  const MAX_PROJECT_PAUSES = 3;
  const pausePenalty = prog.activeProject
    ? prog.activeProject.pauseCount <= 2
      ? 0
      : Math.min(prog.activeProject.pauseCount - 2, 5)
    : 0;

  const startProject = (p: ProjectDef) => {
    if (!isRegistered) {
      showToast("Simulasi proyek eksklusif untuk akun terdaftar. Daftar / Masuk gratis dulu ya!");
      openAuth("signup");
      return;
    }
    if (prog.activeProject && prog.activeProject.id !== p.id) {
      showToast("Batas maksimal 1 proyek In Progress. Selesaikan atau batalkan proyek aktif dulu ya!");
      return;
    }
    if (!prog.activeProject) {
      const targetRows = p.level === "Advanced" ? "280–350 baris" : "140–180 baris";
      setGenProject({ title: p.title, pct: 0, step: "Menyiapkan profil perusahaan fiksi unik..." });
      const duration = 2300;
      const startTs = performance.now();
      const easeInOutCubic = (t: number) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const tick = (now: number) => {
        const raw = Math.min(1, (now - startTs) / duration);
        const pct = Math.round(easeInOutCubic(raw) * 100);
        const step =
          pct >= 96
            ? "Dataset siap diunduh! Membuka workspace..."
            : pct >= 62
              ? `Menyusun ${targetRows} transaksi realistis...`
              : pct >= 30
                ? "Merancang storytelling & target KPI..."
                : "Menyiapkan profil perusahaan fiksi unik...";
        setGenProject({ title: p.title, pct, step });
        if (raw < 1) {
          window.requestAnimationFrame(tick);
        } else {
          setProg((prev) => ({
            ...prev,
            activeProject: {
              id: p.id,
              startedAt: Date.now(),
              remainingSec: p.durationMin * 60,
              paused: false,
              pauseCount: 0,
              checkedTasks: [],
              formulaInputs: {},
              verifiedTasks: [],
              aiDeclared: false,
              attemptNumber: 1,
            },
          }));
          window.setTimeout(() => {
            setGenProject(null);
            setOpenProjectView(true);
          }, 260);
        }
      };
      window.requestAnimationFrame(tick);
      return;
    }
    setOpenProjectView(true);
  };

  const toggleProjectPause = () => {
    if (!prog.activeProject) return;
    const goingToPause = !prog.activeProject.paused;
    if (goingToPause && prog.activeProject.pauseCount >= MAX_PROJECT_PAUSES) {
      showToast(`Batas pause tercapai (${MAX_PROJECT_PAUSES}/${MAX_PROJECT_PAUSES}). Kamu tidak bisa menjeda proyek ini lagi.`);
      return;
    }
    const nextCount = goingToPause ? prog.activeProject.pauseCount + 1 : prog.activeProject.pauseCount;
    setProg((prev) => {
      if (!prev.activeProject) return prev;
      return {
        ...prev,
        activeProject: {
          ...prev.activeProject,
          paused: goingToPause,
          pauseCount: nextCount,
        },
      };
    });
    if (goingToPause) {
      showToast(
        nextCount === MAX_PROJECT_PAUSES
          ? `Pause terakhir (${nextCount}/${MAX_PROJECT_PAUSES}) digunakan (-1 pt). Setelah dilanjutkan, tidak bisa pause lagi.`
          : `Sesi dijeda (${nextCount}/${MAX_PROJECT_PAUSES} • masih gratis tanpa penalti).`
      );
    } else {
      showToast("Sesi dilanjutkan kembali. Semangat!");
    }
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
    if (!isRegistered) {
      showToast("Daftar / Masuk gratis untuk submit proyek & menyimpan skor!");
      openAuth("signup");
      return;
    }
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
    if (!prog.earnedBadgeIds.includes(a.id)) {
      showToast("Kartu masih terkunci! Raih badge ini dulu untuk mendownload.");
      return;
    }
    const blob = new Blob([buildVerticalBadgeSVG(a, false)], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `badge-vertical-${a.id}-${a.rarity.toLowerCase()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Kartu badge vertikal berhasil diunduh!");
  };

  const shareTextFor = (a: Achievement) =>
    `Baru meraih badge ${a.rarity} "${a.title}" (+${RARITY_POINTS[a.rarity]} pts) di FUNCEL : Learn Excel with Fun!`;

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
            <FuncelLogo className="w-8 h-8 rounded-lg shadow-sm" />
            <div>
              <div className="text-sm font-extrabold leading-none">FUNCEL</div>
              <div className="text-[10px] text-slate-500">Learn Excel with Fun</div>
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

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Global Search"
              title="Cari Modul, Proyek, atau Badge"
              className="bouncy-btn w-8 h-8 rounded-full glass-card flex items-center justify-center text-xs font-bold"
            >
              🔍
            </button>
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                title="Notifikasi"
                className="bouncy-btn relative w-8 h-8 rounded-full glass-card flex items-center justify-center text-xs font-bold"
              >
                🔔
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 glass-card rounded-2xl p-3.5 shadow-2xl z-40 space-y-2 text-xs">
                  <div className="flex justify-between items-center font-extrabold">
                    <span>{lang === "ID" ? "Notifikasi" : "Notifications"}</span>
                    <button onClick={() => setNotifOpen(false)} className="text-slate-400">✕</button>
                  </div>
                  <div className="p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40">
                    <div className="font-bold">Baseline v1.0 Aktif</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">Akun baru dimulai bersih dari 0%. Data tersimpan lokal sampai backend Supabase aktif.</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30">
                    <div className="font-bold">Aturan Pause &amp; Deadline (FRS FR-14)</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">Pause menyimpan progres sesi sementara; ekstensi deadline resmi memerlukan persetujuan admin.</div>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={() => setLang((l) => (l === "ID" ? "EN" : "ID"))}
              className="bouncy-btn px-2 py-1.5 rounded-full text-[11px] font-black glass-card"
              title="Switch ID / EN"
            >
              {lang}
            </button>
            <button
              onClick={() => setSupportOpen(true)}
              aria-label="Help & Support"
              title="Bantuan & Support"
              className="bouncy-btn hidden sm:flex w-8 h-8 rounded-full glass-card items-center justify-center text-xs font-bold"
            >
              ?
            </button>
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

          {/* 1B. MY COMPETENCIES (3 Layers per FRS FR-11) */}
          {route === "competencies" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">
                  {lang === "ID" ? "My Competencies (3 Lapis)" : "My Competencies (3 Layers)"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Formula bobot resmi v1.0: <strong>40% Universal</strong> · <strong>35% Level</strong> · <strong>25% Applied Project</strong> (cakupan min. 80%).
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-500">1. Overall Excel Proficiency</div>
                  <div className="text-2xl font-black mt-1 text-brand-light">{avgProjectScore !== null ? `${avgProjectScore}/100` : "Belum Dinilai"}</div>
                  <div className="text-[11px] text-slate-500 mt-1">Bands: Developing &lt;60 · Int 60–74 · Proficient 75–84 · Highly 85–94 · Expert 95–100</div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-500">2. Competency Group Coverage</div>
                  <div className="text-2xl font-black mt-1 text-violetx-light">{prog.solvedModules.length} / {MODULES.length} Modul</div>
                  <div className="text-[11px] text-slate-500 mt-1">Lookup, Conditional Agg, Logic, Data Cleaning, Two-Way, PivotTable</div>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <div className="text-xs font-bold text-slate-500">3. Verification Status</div>
                  <div className="text-2xl font-black mt-1 text-amber-500">Pending (12 bln)</div>
                  <div className="text-[11px] text-slate-500 mt-1">Reassessment berkala tiap 12 bulan — tidak otomatis menggugurkan kompetensi.</div>
                </div>
              </div>
              <div className="glass-card rounded-2xl p-5 space-y-3">
                <h2 className="text-base font-extrabold">Individual Function Proficiency</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {["XLOOKUP / VLOOKUP", "SUMIFS / COUNTIFS", "IF / IFS / IFERROR", "TRIM / TEXTSPLIT", "INDEX / MATCH (2-Way)", "PivotTable & Slicer"].map((fnName, idx) => {
                    const modId = `mod-${idx + 1}`;
                    const mastered = prog.solvedModules.includes(modId);
                    return (
                      <div key={fnName} className="p-3.5 rounded-xl bg-white/60 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between">
                        <span className="font-bold">{fnName}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${mastered ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"}`}>
                          {mastered ? "Mastered" : "Not Started"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. LEARN — 20 Curated Modules, Prerequisite Roadmap, PDF Companions, 5-Q Mastery & 10-Q Challenge */}
          {route === "learn" && (() => {
            const completedLearnIds = prog.completedLearnIds || [];
            const masteredModuleIds = prog.masteredModuleIds || [];
            const activeCurrMod: CurriculumModule =
              CURRICULUM_MODULES.find((m) => m.id === currModId) || CURRICULUM_MODULES[0];
            const missingReqs = getMissingRequiredPrereqs(activeCurrMod, masteredModuleIds);
            const activeModAvailable = missingReqs.length === 0;
            const masteryBank = buildMasteryAssessment(activeCurrMod.id);
            const challengeBank = buildChallengeAssessment(activeCurrMod.id);
            const linkedLegacyModId = CORE_EXERCISE_MAP[activeCurrMod.id] || "";
            const linkedEx = linkedLegacyModId ? EXERCISE_CASES[linkedLegacyModId] : undefined;

            const filteredModules = CURRICULUM_MODULES.filter((m) => {
              if (learnCatFilter !== "All" && m.category !== learnCatFilter) return false;
              if (learnDiffFilter !== "All" && m.difficulty !== learnDiffFilter) return false;
              const isLearnDone = completedLearnIds.includes(m.id);
              if (learnStatusFilter === "Completed" && !isLearnDone) return false;
              if (learnStatusFilter === "Not Completed" && isLearnDone) return false;
              if (learnSearch.trim()) {
                const q = learnSearch.trim().toLowerCase();
                const hay = `${m.id} ${m.title} ${m.category} ${m.functions.join(" ")}`.toLowerCase();
                if (!hay.includes(q)) return false;
              }
              return true;
            }).sort((a, b) => {
              if (learnSort === "az") return a.title.localeCompare(b.title);
              if (learnSort === "za") return b.title.localeCompare(a.title);
              return a.id.localeCompare(b.id);
            });

            const clearAllFilters = () => {
              setLearnSearch("");
              setLearnCatFilter("All");
              setLearnDiffFilter("All");
              setLearnStatusFilter("All");
              setLearnSort("roadmap");
            };

            const selectCurriculumModule = (id: string) => {
              setCurrModId(id);
              setMasteryAnswers({});
              setChallengeAnswers({});
              setMasteryOutcome(null);
              setChallengeOutcome(null);
              const mapped = CORE_EXERCISE_MAP[id];
              if (mapped) {
                selectModule(mapped);
              }
            };

            const markLearnCompleted = (id: string) => {
              if (!isRegistered) {
                showToast("Mode Tamu: Daftar / Masuk gratis untuk menyimpan status belajar!");
                openAuth("signup");
                return;
              }
              setProg((prev) => {
                const cur = prev.completedLearnIds || [];
                if (cur.includes(id)) return prev;
                return {
                  ...prev,
                  streakDays: Math.max(1, prev.streakDays),
                  completedLearnIds: [...cur, id],
                };
              });
              showToast(`✓ ${id} ditandai Learning Completed! (Lulus Mastery/Challenge untuk membuka modul lanjutan.)`);
            };

            const submitMastery = () => {
              const answeredCount = masteryBank.filter((q) => masteryAnswers[q.id] !== undefined).length;
              if (answeredCount < masteryBank.length) {
                showToast(`Jawab semua ${masteryBank.length} soal Mastery dulu ya (${answeredCount}/${masteryBank.length}).`);
                return;
              }
              const correct = masteryBank.filter((q) => masteryAnswers[q.id] === q.answer).length;
              const score = Math.round((correct / masteryBank.length) * 100);
              const passed = score >= 75;
              if (passed && isRegistered) {
                setProg((prev) => {
                  const cur = prev.masteredModuleIds || [];
                  if (cur.includes(activeCurrMod.id)) return prev;
                  return {
                    ...prev,
                    streakDays: Math.max(1, prev.streakDays),
                    masteredModuleIds: [...cur, activeCurrMod.id],
                  };
                });
                if (!prog.earnedBadgeIds.includes("a1")) awardBadge("a1");
              }
              setMasteryOutcome({
                score,
                passed,
                msg: passed
                  ? isRegistered
                    ? `Lulus Mastery Assessment (${correct}/5 • ${score}/100)! Status Mastery Achieved tersimpan.`
                    : `Skor latihan ${correct}/5 (${score}/100). Daftar / Masuk gratis untuk menyimpan status Mastery!`
                  : `Belum lulus (${correct}/5 • ${score}/100, minimal 75). Review materi PDF & coba lagi!`,
              });
            };

            const submitChallenge = () => {
              const answeredCount = challengeBank.filter((q) => challengeAnswers[q.id] !== undefined).length;
              if (answeredCount < challengeBank.length) {
                showToast(`Jawab semua ${challengeBank.length} soal Challenge dulu ya (${answeredCount}/${challengeBank.length}).`);
                return;
              }
              const correct = challengeBank.filter((q) => challengeAnswers[q.id] === q.answer).length;
              const score = Math.round((correct / challengeBank.length) * 100);
              const passed = score >= 70;
              if (passed && isRegistered) {
                setProg((prev) => {
                  const cur = prev.masteredModuleIds || [];
                  if (cur.includes(activeCurrMod.id)) return prev;
                  return {
                    ...prev,
                    streakDays: Math.max(1, prev.streakDays),
                    masteredModuleIds: [...cur, activeCurrMod.id],
                  };
                });
                if (!prog.earnedBadgeIds.includes("a3")) awardBadge("a3");
              }
              setChallengeOutcome({
                score,
                passed,
                msg: passed
                  ? isRegistered
                    ? `Prior Competency Recognized (${correct}/10 • ${score}/100)! Status Mastery Achieved terbuka.`
                    : `Skor preview ${correct}/10 (${score}/100). Daftar / Masuk gratis untuk menyimpan status Mastery!`
                  : `Skor ${correct}/10 (${score}/100, minimal 70). Pelajari lewat jalur Learn & Mastery Assessment.`,
              });
            };

            return (
              <div className="space-y-6">
                {/* Guest Banner */}
                {!isRegistered && (
                  <div className="glass-card rounded-2xl p-4 border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/30 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-amber-900 dark:text-amber-100">
                      <strong>Mode Tamu (Preview):</strong> Kamu bebas membaca katalog 20 modul & mengunduh PDF. Untuk <strong>menyimpan progres, meraih badge, membuka prerequisite resmi, atau mengerjakan proyek</strong>, daftar gratis dulu ya.
                    </div>
                    <button
                      onClick={() => openAuth("signup")}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-extrabold bg-brand-light text-white shrink-0"
                    >
                      Daftar / Masuk Gratis →
                    </button>
                  </div>
                )}

                {/* Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { key: "learn", label: "📚 Roadmap & Katalog (20 Modul)" },
                        { key: "mastery", label: `🧪 Mastery Assessment (${masteryBank.length} Soal)` },
                        { key: "challenge", label: `⚡ Challenge Assessment (${challengeBank.length} Soal)` },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.key}
                        onClick={() => setLearnMode(m.key)}
                        className={`bouncy-btn px-3.5 py-2 rounded-full text-xs font-bold ${
                          learnMode === m.key ? "bg-brand-light text-white shadow-sm" : "glass-card"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-bold">
                    <span className="px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                      Learning: {completedLearnIds.length}/20
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      Mastery: {masteredModuleIds.length}/20
                    </span>
                  </div>
                </div>

                {/* MASTERY ASSESSMENT (EXACTLY 5 QUESTIONS, NO HINTS) */}
                {learnMode === "mastery" && (
                  <div className="glass-card rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-extrabold uppercase text-brand-light">
                          {activeCurrMod.id} · {activeCurrMod.category} · {activeCurrMod.difficulty}
                        </div>
                        <h2 className="text-lg font-black mt-0.5">
                          Mastery Assessment — {activeCurrMod.title}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          Tepat <strong>5 soal</strong> tanpa hint · Passing score <strong>≥ 75/100</strong>. Lulus memberikan status <strong>Mastery Achieved</strong> untuk membuka modul lanjutan.
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-100 dark:bg-indigo-950/70 text-brand-light">
                        Terjawab {masteryBank.filter((q) => masteryAnswers[q.id] !== undefined).length} / {masteryBank.length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {masteryBank.map((item, idx) => (
                        <div key={item.id} className="p-4 rounded-xl bg-white/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                          <div className="text-[11px] font-bold text-brand-light">
                            Soal {idx + 1} dari {masteryBank.length} · {item.type}
                          </div>
                          <div className="text-xs sm:text-sm font-bold">{item.prompt}</div>
                          <div className="space-y-1.5">
                            {item.options.map((opt, oi) => (
                              <label key={opt} className="flex items-start gap-2 text-xs cursor-pointer">
                                <input
                                  type="radio"
                                  name={`m_${item.id}`}
                                  className="mt-0.5"
                                  checked={masteryAnswers[item.id] === oi}
                                  onChange={() => setMasteryAnswers((p) => ({ ...p, [item.id]: oi }))}
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                          {masteryOutcome && (
                            <div className={`text-[11px] pt-1.5 border-t border-slate-200/70 dark:border-slate-700/60 ${masteryAnswers[item.id] === item.answer ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {masteryAnswers[item.id] === item.answer ? "✓ Benar — " : `✗ Jawaban benar: ${item.options[item.answer]} — `}
                              {item.explain}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        onClick={submitMastery}
                        className="bouncy-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-light text-white"
                      >
                        Nilai Mastery Assessment (5 Soal) →
                      </button>
                      {masteryOutcome && (
                        <div className={`text-xs font-extrabold ${masteryOutcome.passed ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                          {masteryOutcome.msg}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* CHALLENGE ASSESSMENT (EXACTLY 10 QUESTIONS, NO HINTS) */}
                {learnMode === "challenge" && (
                  <div className="glass-card rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-extrabold uppercase text-violetx-light">
                          {activeCurrMod.id} · Fast-Track Competency · {activeCurrMod.difficulty}
                        </div>
                        <h2 className="text-lg font-black mt-0.5">
                          Challenge Assessment — {activeCurrMod.title}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          Tepat <strong>10 soal</strong> lebih menantang tanpa hint · Passing score <strong>≥ 70/100</strong>. Lulus memberikan <strong>Prior Competency Recognized</strong> + <strong>Mastery Achieved</strong>.
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-violet-100 dark:bg-violet-950/70 text-violetx-light">
                        Terjawab {challengeBank.filter((q) => challengeAnswers[q.id] !== undefined).length} / {challengeBank.length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {challengeBank.map((item, idx) => (
                        <div key={item.id} className="p-4 rounded-xl bg-white/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                          <div className="text-[11px] font-bold text-violetx-light">
                            Soal Challenge {idx + 1} dari {challengeBank.length} · {item.type}
                          </div>
                          <div className="text-xs sm:text-sm font-bold">{item.prompt}</div>
                          <div className="space-y-1.5">
                            {item.options.map((opt, oi) => (
                              <label key={opt} className="flex items-start gap-2 text-xs cursor-pointer">
                                <input
                                  type="radio"
                                  name={`c_${item.id}`}
                                  className="mt-0.5"
                                  checked={challengeAnswers[item.id] === oi}
                                  onChange={() => setChallengeAnswers((p) => ({ ...p, [item.id]: oi }))}
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                          {challengeOutcome && (
                            <div className={`text-[11px] pt-1.5 border-t border-slate-200/70 dark:border-slate-700/60 ${challengeAnswers[item.id] === item.answer ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {challengeAnswers[item.id] === item.answer ? "✓ Benar — " : `✗ Jawaban benar: ${item.options[item.answer]} — `}
                              {item.explain}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        onClick={submitChallenge}
                        className="bouncy-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white"
                      >
                        Submit Challenge Assessment (10 Soal) →
                      </button>
                      {challengeOutcome && (
                        <div className={`text-xs font-extrabold ${challengeOutcome.passed ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                          {challengeOutcome.msg}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* LEARN ROADMAP, FILTERS & MODULE READER */}
                {learnMode === "learn" && (
                  <>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black">Learn Roadmap — 20 Modul Excel Terkurasi</h1>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                        Ikuti alur prerequisite yang terstruktur. <strong>Learning Completed</strong> dan <strong>Mastery Achieved</strong> dicatat terpisah — modul terkunci terbuka setelah prerequisite wajib mencapai Mastery atau lulus Challenge.
                      </p>
                    </div>

                    {/* Combined Search, Filter & Sort Controls */}
                    <div className="glass-card rounded-2xl p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                        <input
                          value={learnSearch}
                          onChange={(e) => setLearnSearch(e.target.value)}
                          placeholder="Cari modul atau fungsi (mis. XLOOKUP)..."
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-brand-light"
                        />
                        <select
                          value={learnCatFilter}
                          onChange={(e) => setLearnCatFilter(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900 text-xs"
                        >
                          <option value="All">All Categories</option>
                          {CURRICULUM_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                        <select
                          value={learnDiffFilter}
                          onChange={(e) => setLearnDiffFilter(e.target.value as "All" | "Intermediate" | "Advanced")}
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900 text-xs"
                        >
                          <option value="All">All Difficulties</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                        <select
                          value={learnStatusFilter}
                          onChange={(e) => setLearnStatusFilter(e.target.value as "All" | "Completed" | "Not Completed")}
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900 text-xs"
                        >
                          <option value="All">All Learning Status</option>
                          <option value="Completed">Completed</option>
                          <option value="Not Completed">Not Completed</option>
                        </select>
                        <select
                          value={learnSort}
                          onChange={(e) => setLearnSort(e.target.value as "roadmap" | "az" | "za")}
                          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900 text-xs"
                        >
                          <option value="roadmap">Sort: Roadmap (M01–M20)</option>
                          <option value="az">Sort: A–Z</option>
                          <option value="za">Sort: Z–A</option>
                        </select>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        <span>Menampilkan {filteredModules.length} dari {CURRICULUM_MODULES.length} modul</span>
                        <button
                          onClick={clearAllFilters}
                          className="px-2.5 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-800 hover:opacity-80"
                        >
                          Clear All Filters
                        </button>
                      </div>
                    </div>

                    {/* Filtered 20 Module Grid */}
                    {filteredModules.length === 0 ? (
                      <div className="glass-card rounded-2xl p-8 text-center space-y-2">
                        <div className="text-2xl">🔍</div>
                        <div className="text-sm font-extrabold">Tidak ada modul yang sesuai dengan filter ini</div>
                        <p className="text-xs text-slate-500">Coba ubah kata kunci atau klik Clear All Filters.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {filteredModules.map((m) => {
                          const missing = getMissingRequiredPrereqs(m, masteredModuleIds);
                          const isUnlocked = missing.length === 0;
                          const isLearnDone = completedLearnIds.includes(m.id);
                          const isMastered = masteredModuleIds.includes(m.id);
                          const isActive = m.id === activeCurrMod.id;
                          return (
                            <button
                              key={m.id}
                              onClick={() => selectCurriculumModule(m.id)}
                              className={`bouncy-btn text-left p-4 rounded-2xl border transition flex flex-col justify-between gap-2.5 ${
                                isActive
                                  ? "bg-brand-light text-white border-brand-light shadow-lg"
                                  : isUnlocked
                                    ? "glass-card border-transparent"
                                    : "glass-card border-slate-300/60 dark:border-slate-700/60 opacity-85"
                              }`}
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold uppercase">
                                  <span className={isActive ? "text-indigo-100" : "text-brand-light"}>
                                    {m.id} · {m.difficulty}
                                  </span>
                                  <span className={`px-1.5 py-0.5 rounded-full ${
                                    isActive
                                      ? "bg-white/20 text-white"
                                      : isMastered
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                                        : isUnlocked
                                          ? "bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300"
                                          : "bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
                                  }`}>
                                    {isMastered ? "Mastered" : isUnlocked ? "Available" : "Locked"}
                                  </span>
                                </div>
                                <div className="text-xs font-extrabold leading-snug">{m.title}</div>
                                <div className={`text-[10px] font-semibold ${isActive ? "text-indigo-100" : "text-slate-500"}`}>
                                  {m.category} · {m.duration}
                                </div>
                              </div>

                              <div className="space-y-1 pt-2 border-t border-current/10 text-[10px]">
                                <div className="flex flex-wrap gap-1">
                                  {isLearnDone && (
                                    <span className={`px-1.5 py-0.5 rounded font-bold ${isActive ? "bg-white/20" : "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"}`}>
                                      Learning Completed
                                    </span>
                                  )}
                                  {m.requiredPrerequisites.length === 0 && (
                                    <span className={isActive ? "text-indigo-100" : "text-slate-500"}>No Prerequisite</span>
                                  )}
                                  {m.requiredPrerequisites.length > 0 && (
                                    <span className={isActive ? "text-indigo-100" : missing.length > 0 ? "text-rose-600 dark:text-rose-400 font-bold" : "text-emerald-600 dark:text-emerald-400"}>
                                      Req: {m.requiredPrerequisites.join(", ")}
                                    </span>
                                  )}
                                </div>
                                {!isUnlocked && (
                                  <div className={`text-[10px] ${isActive ? "text-indigo-100" : "text-rose-600 dark:text-rose-400"}`}>
                                    🔒 Selesaikan Mastery: {missing.join(", ")}
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Active Module Full Reading & Action Panel */}
                    <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/70 dark:border-slate-700/60 pb-4">
                        <div className="space-y-1.5 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
                            <span className="px-2 py-0.5 rounded-full bg-brand-light text-white">{activeCurrMod.id}</span>
                            <span className="px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-brand-light">{activeCurrMod.category}</span>
                            <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800">{activeCurrMod.difficulty}</span>
                            <span className="text-slate-500">{activeCurrMod.duration}</span>
                            {completedLearnIds.includes(activeCurrMod.id) && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">✓ Learning Completed</span>
                            )}
                            {masteredModuleIds.includes(activeCurrMod.id) && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">★ Mastery Achieved</span>
                            )}
                          </div>
                          <h2 className="text-xl font-black">{activeCurrMod.title}</h2>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {activeCurrMod.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 shrink-0">
                          <a
                            href={activeCurrMod.pdfUrl}
                            download
                            className="bouncy-btn px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 text-white hover:opacity-95"
                          >
                            ⬇ Download Reading Material (PDF)
                          </a>
                          <button
                            onClick={() => markLearnCompleted(activeCurrMod.id)}
                            className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card border border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300"
                          >
                            {completedLearnIds.includes(activeCurrMod.id) ? "✓ Sudah Ditandai Selesai" : "Tandai Belajar Selesai"}
                          </button>
                        </div>
                      </div>

                      {/* Lock Explanation Banner */}
                      {!activeModAvailable && (
                        <div className="p-4 rounded-xl bg-rose-50/90 dark:bg-rose-950/35 border border-rose-300 dark:border-rose-800 space-y-2">
                          <div className="text-xs font-extrabold text-rose-800 dark:text-rose-200">
                            🔒 Modul ini terkunci — Required Prerequisite belum mencapai Mastery Achieved
                          </div>
                          <p className="text-xs text-rose-700 dark:text-rose-300">
                            Untuk membuka akses penuh ke {activeCurrMod.id}, capai <strong>Mastery Achieved</strong> (via Mastery Assessment atau Challenge Assessment) pada: <strong>{missingReqs.join(", ")}</strong>. Membaca materi atau PDF saja tidak membuka kunci.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {missingReqs.map((reqId) => (
                              <button
                                key={reqId}
                                onClick={() => selectCurriculumModule(reqId)}
                                className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-rose-600 text-white"
                              >
                                Buka Prerequisite {reqId} →
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Recommended Prerequisites info */}
                      {activeCurrMod.recommendedPrerequisites.length > 0 && (
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          <strong>Recommended Prerequisite (tidak mengunci akses):</strong> {activeCurrMod.recommendedPrerequisites.join(", ")}
                        </div>
                      )}

                      {/* Main Content Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                        <div className="p-4 rounded-xl bg-white/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                          <div className="font-extrabold text-brand-light uppercase text-[11px]">1. Konsep Utama</div>
                          <p className="leading-relaxed text-slate-700 dark:text-slate-200">{activeCurrMod.concept}</p>
                          <div className="pt-2 font-bold text-slate-600 dark:text-slate-300">Tujuan Pembelajaran:</div>
                          <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                            {activeCurrMod.objectives.map((o) => <li key={o}>{o}</li>)}
                          </ul>
                        </div>

                        <div className="p-4 rounded-xl bg-white/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                          <div className="font-extrabold text-brand-light uppercase text-[11px]">2. Fungsi & Sintaks</div>
                          <div className="flex flex-wrap gap-1.5 pb-1">
                            {activeCurrMod.functions.map((fn) => (
                              <code key={fn} className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/70 text-brand-light text-[10px] font-bold">
                                {fn}
                              </code>
                            ))}
                          </div>
                          <div className="space-y-2">
                            {activeCurrMod.syntaxList.map((s) => (
                              <div key={s.code} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/60">
                                <code className="font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300">{s.code}</code>
                                <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{s.desc}</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 rounded-xl bg-white/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                          <div className="font-extrabold text-brand-light uppercase text-[11px]">3. Step-by-Step & Kasus Bisnis</div>
                          <ol className="list-decimal pl-4 space-y-1 text-slate-700 dark:text-slate-200">
                            {activeCurrMod.steps.map((st) => <li key={st}>{st}</li>)}
                          </ol>
                          <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-100 mt-2">
                            <strong>Contoh Bisnis:</strong> {activeCurrMod.businessExample}
                          </div>
                        </div>

                        <div className="p-4 rounded-xl bg-white/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2">
                          <div className="font-extrabold text-brand-light uppercase text-[11px]">4. Kesalahan Umum & Latihan Cepat</div>
                          <div className="space-y-1.5">
                            {activeCurrMod.mistakes.map((mk) => (
                              <div key={mk.bad} className="p-2 rounded-lg bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-800/60 text-[11px]">
                                <div className="text-rose-700 dark:text-rose-300"><strong>✗ Hindari:</strong> {mk.bad}</div>
                                <div className="text-emerald-700 dark:text-emerald-300 mt-0.5"><strong>✓ Solusi:</strong> {mk.fix}</div>
                              </div>
                            ))}
                          </div>
                          <div className="pt-1 font-bold text-slate-600 dark:text-slate-300">Quick Practice:</div>
                          <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                            {activeCurrMod.practice.map((pr) => <li key={pr}>{pr}</li>)}
                          </ul>
                        </div>
                      </div>

                      {/* Assessment CTA Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
                        <div className="text-[11px] text-slate-500">
                          Ingin membuka modul lanjutan? Ambil <strong>Mastery Assessment (5 soal)</strong> atau <strong>Challenge Assessment (10 soal)</strong>.
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setLearnMode("mastery")}
                            className="bouncy-btn px-4 py-2 rounded-xl text-xs font-extrabold bg-brand-light text-white"
                          >
                            🧪 Mastery Assessment (5 Soal)
                          </button>
                          <button
                            onClick={() => setLearnMode("challenge")}
                            className="bouncy-btn px-4 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-brand-light to-violetx-light text-white"
                          >
                            ⚡ Challenge (10 Soal)
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Linked 24-Row Interactive Mini Spreadsheet Exercise for Core Modules */}
                    {linkedEx && (
                      <div className="glass-card rounded-2xl p-5 space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-extrabold">
                              🧪 Mini Spreadsheet Exercise (24 Baris) — {activeCurrMod.id}
                            </h3>
                            <div className="text-[11px] font-bold text-brand-light">
                              {linkedEx.company} · {linkedEx.role} · {linkedEx.rows.length} baris data
                            </div>
                          </div>
                          {prog.solvedModules.includes(linkedLegacyModId) && (
                            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                              ✓ Terjawab
                            </span>
                          )}
                        </div>

                        <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/60 space-y-1.5 text-xs">
                          <p className="text-slate-700 dark:text-slate-200">{linkedEx.scenario}</p>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300"><strong>Clue:</strong> {linkedEx.clue}</div>
                          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                            Target sel <code>{linkedEx.targetCell}</code> ({linkedEx.targetHeader}): {linkedEx.expectedSummary}
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white/95 dark:bg-slate-950">
                          <div className="max-h-60 overflow-auto">
                            <table className="w-full text-[11px] font-mono border-collapse min-w-[440px]">
                              <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 z-10">
                                <tr>
                                  <th className="w-8 px-2 py-1.5 text-center border-b border-r border-slate-200 dark:border-slate-700 text-slate-400">#</th>
                                  {linkedEx.columns.map((col, idx) => (
                                    <th key={col} className={`px-2.5 py-1.5 text-left border-b border-r last:border-r-0 border-slate-200 dark:border-slate-700 font-sans font-bold ${idx === linkedEx.columns.length - 1 ? "bg-indigo-100/80 dark:bg-indigo-900/50 text-brand-light" : "text-slate-600 dark:text-slate-300"}`}>
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {linkedEx.rows.map((row, rIdx) => (
                                  <tr key={rIdx} className={rIdx === 0 ? "bg-indigo-50/50 dark:bg-indigo-950/30" : rIdx % 2 === 1 ? "bg-slate-50/40 dark:bg-slate-900/30" : ""}>
                                    <td className="px-2 py-1 text-center text-slate-400 border-b border-r border-slate-200/70 dark:border-slate-800">{rIdx + 5}</td>
                                    {row.map((val, cIdx) => {
                                      const isTarget = cIdx === row.length - 1 && rIdx === 0;
                                      const showVal = isTarget && diagnosis?.ok && diagnosis.previewValue
                                        ? diagnosis.previewValue
                                        : typeof val === "number" ? val.toLocaleString("id-ID") : val;
                                      return (
                                        <td key={cIdx} className={`px-2.5 py-1 border-b border-r last:border-r-0 border-slate-200/70 dark:border-slate-800 whitespace-nowrap ${isTarget ? diagnosis?.ok ? "font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/70" : "font-bold text-brand-light ring-2 ring-inset ring-brand-light" : ""}`}>
                                          {showVal}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="flex items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 overflow-hidden focus-within:ring-2 focus-within:ring-brand-light">
                          <span className="px-3 py-2.5 text-xs font-black italic text-brand-light border-r border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950">fx</span>
                          <input
                            value={formula}
                            onChange={(e) => setFormula(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") checkFormula(); }}
                            placeholder={`Ketik rumus Excel untuk sel ${linkedEx.targetCell}, contoh: =${linkedEx.acceptedFunctions[0]}(...)`}
                            className="flex-1 px-3 py-2.5 font-mono text-xs bg-transparent focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button onClick={checkFormula} className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white">Cek Formula</button>
                          <button onClick={() => setHintsUsed((h) => Math.min(h + 1, 3))} disabled={hintsUsed >= 3} className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card disabled:opacity-50">
                            Buka Hint ({hintsUsed}/3)
                          </button>
                          <span className="text-xs font-bold text-slate-500">
                            Batas skor: {scoreCap}/100 · Gagal: {Math.min(modFails, 3)}/3
                          </span>
                        </div>

                        {diagnosis && (
                          <div className={`p-3.5 rounded-xl border text-xs space-y-1 ${diagnosis.ok ? "bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-300 text-emerald-900 dark:text-emerald-100" : "bg-rose-50/90 dark:bg-rose-950/35 border-rose-300 text-rose-900 dark:text-rose-100"}`}>
                            <div className="flex items-center justify-between gap-2 font-extrabold">
                              <span>{diagnosis.ok ? "✓ " : "⚠ "}{diagnosis.title}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${diagnosis.ok ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>{diagnosis.errorCode}</span>
                            </div>
                            <p>{diagnosis.message}</p>
                            <p className="text-[11px] opacity-90">💡 {diagnosis.tip}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })()}

          {/* 3. PROJECT SIMULATION (Full FRS Workspace) */}
          {route === "projects" && (
            <div className="space-y-6">
              {openProjectView && activeProjectDef && prog.activeProject ? (() => {
                const lab = PROJECT_LAB[activeProjectDef.id];
                const ap = prog.activeProject;
                const verifiedList = ap.verifiedTasks || [];
                const formulaInputs = ap.formulaInputs || {};
                const earnedTaskPts = activeProjectDef.tasks.reduce(
                  (s, t) => (verifiedList.includes(t.id) || ap.checkedTasks.includes(t.id) ? s + t.weight : s),
                  0
                );
                const estScore = Math.max(0, earnedTaskPts - pausePenalty);

                const userSeed = user?.email || user?.name || "guest-session";
                const pack = generateProjectPack(activeProjectDef.id, userSeed);

                const downloadStarterCSV = () => {
                  const blob = new Blob([pack.csvFile], { type: "text/csv;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${activeProjectDef.id}_${pack.seedCode}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                  showToast(`Dataset unik ${pack.companyName} (${pack.rowCount} baris) berhasil diunduh!`);
                };

                const verifyTaskFormula = (taskId: string) => {
                  const rule = lab.taskFormulas[taskId];
                  const val = (formulaInputs[taskId] || "").trim().toUpperCase();
                  if (!rule) return;
                  const ok = rule.prefixes.some((p) => val.includes(p.toUpperCase()));
                  if (ok) {
                    setProg((prev) => {
                      if (!prev.activeProject) return prev;
                      const vt = Array.from(new Set([...(prev.activeProject.verifiedTasks || []), taskId]));
                      const ct = Array.from(new Set([...prev.activeProject.checkedTasks, taskId]));
                      return { ...prev, activeProject: { ...prev.activeProject, verifiedTasks: vt, checkedTasks: ct } };
                    });
                    setProjFormulaFeedback((p) => ({ ...p, [taskId]: "✓ Formula valid! Langkah ini terverifikasi." }));
                  } else {
                    setProjFormulaFeedback((p) => ({
                      ...p,
                      [taskId]: `Belum sesuai. Coba gunakan fungsi: ${rule.prefixes.join(" / ")} (contoh: ${rule.example})`,
                    }));
                  }
                };

                const handleWorkbookUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const extOk = /\.(xlsx|xls|csv)$/i.test(file.name);
                  const status: "pass" | "minor" | "critical" = !extOk
                    ? "critical"
                    : file.size < 200
                      ? "minor"
                      : "pass";
                  setProg((prev) =>
                    prev.activeProject
                      ? { ...prev, activeProject: { ...prev.activeProject, uploadedFileName: file.name, validationStatus: status } }
                      : prev
                  );
                  showToast(
                    status === "pass"
                      ? `Pre-validation lolos untuk ${file.name}.`
                      : status === "minor"
                        ? `Pre-validation Minor: file kecil terdeteksi (${file.name}), masih bisa submit.`
                        : `Pre-validation Critical: format wajib .xlsx / .xls / .csv!`
                  );
                };

                const canSubmit = Boolean(ap.aiDeclared) && ap.validationStatus !== "critical";

                return (
                <div className="space-y-5">
                  <button
                    onClick={() => setOpenProjectView(false)}
                    className="text-xs font-bold text-brand-light hover:underline"
                  >
                    ← Kembali ke Katalog Proyek
                  </button>

                  <div className="glass-card rounded-2xl p-5 flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-brand-light">
                        {activeProjectDef.code} · {activeProjectDef.level} · Pass {activeProjectDef.pass} · Percobaan #{ap.attemptNumber || 1} (1 awal + 2 resubmisi)
                      </div>
                      <h1 className="text-xl font-black">{pack.storyTitle}</h1>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-brand-light">
                          Seed Unik: {pack.seedCode}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          {pack.rowCount} baris data (.csv siap Excel)
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {pack.industry}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                        {pack.storyBackground}
                      </p>
                      <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/60 text-xs space-y-1.5 max-w-2xl">
                        <div className="font-extrabold text-amber-800 dark:text-amber-200">Masalah Utama Perusahaan</div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{pack.businessProblem}</p>
                        <ul className="list-disc pl-4 text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                          {pack.kpiTargets.map((k) => (
                            <li key={k}>{k}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        Stakeholder: <strong className="text-slate-700 dark:text-slate-200">{pack.stakeholderName}</strong> ({pack.stakeholderRole})
                      </div>
                    </div>

                    <div className="shrink-0 text-left md:text-right space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500">Timer Sesi Pengerjaan</div>
                      <div className={`text-3xl font-black font-mono ${ap.paused ? "text-amber-500" : "text-brand-light"}`}>
                        {formatTimer(ap.remainingSec)}
                      </div>
                      <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Pause: <span className={ap.pauseCount >= MAX_PROJECT_PAUSES ? "text-rose-500" : "text-brand-light"}>{ap.pauseCount}/{MAX_PROJECT_PAUSES}</span>
                        {" · "}Penalti: <span className={pausePenalty > 0 ? "text-rose-500" : "text-emerald-600 dark:text-emerald-400"}>-{pausePenalty} pt</span>
                      </div>
                      <div className="text-[10px] text-slate-500 max-w-[210px]">
                        Maks {MAX_PROJECT_PAUSES}× pause (2 gratis, ke-3 -1 pt). FRS FR-14: deadline resmi tetap butuh ekstensi admin.
                      </div>
                    </div>
                  </div>

                  {/* Live Preview Dataset Unik (15 dari ratusan baris) */}
                  <div className="glass-card rounded-2xl p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold">Pratinjau Dataset Unik — {pack.companyName}</h3>
                        <p className="text-[11px] text-slate-500">
                          Menampilkan 15 dari <strong>{pack.rowCount} baris</strong> data mentah unik khusus akunmu (Seed: <code>{pack.seedCode}</code>).
                        </p>
                      </div>
                    </div>
                    <div className="max-h-56 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-950">
                      <table className="w-full text-[11px] font-mono border-collapse min-w-[680px]">
                        <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 z-10">
                          <tr>
                            <th className="px-2 py-1.5 text-center border-b border-r border-slate-200 dark:border-slate-700 text-slate-400">#</th>
                            {pack.columns.map((col) => (
                              <th
                                key={col}
                                className="px-2.5 py-1.5 text-left border-b border-r last:border-r-0 border-slate-200 dark:border-slate-700 font-sans font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap"
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {pack.previewRows.map((row, rIdx) => (
                            <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-slate-50/60 dark:bg-slate-900/40" : ""}>
                              <td className="px-2 py-1 text-center text-slate-400 border-b border-r border-slate-200/70 dark:border-slate-800">{rIdx + 1}</td>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-2.5 py-1 border-b border-r last:border-r-0 border-slate-200/70 dark:border-slate-800 whitespace-nowrap">
                                  {typeof cell === "number" ? cell.toLocaleString("id-ID") : cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button onClick={downloadStarterCSV} className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm">
                      ⬇ Download {pack.rowCount} Baris (.CSV / Excel)
                    </button>
                    <button
                      onClick={toggleProjectPause}
                      disabled={!ap.paused && ap.pauseCount >= MAX_PROJECT_PAUSES}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      {ap.paused
                        ? `▶ Lanjutkan Sesi (${ap.pauseCount}/${MAX_PROJECT_PAUSES})`
                        : ap.pauseCount >= MAX_PROJECT_PAUSES
                          ? `🔒 Batas Pause Habis (${MAX_PROJECT_PAUSES}/${MAX_PROJECT_PAUSES})`
                          : `⏸ Pause Sesi (${ap.pauseCount}/${MAX_PROJECT_PAUSES})`}
                    </button>
                    <button
                      onClick={() => showToast("Permohonan ekstensi deadline resmi tercatat untuk ditinjau Evaluator/Admin (FRS FR-14).")}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card text-amber-600 dark:text-amber-400"
                    >
                      Ajukan Ekstensi Resmi
                    </button>
                    <button
                      onClick={abandonProject}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold text-rose-500 border border-rose-300 dark:border-rose-800"
                    >
                      Batalkan Proyek
                    </button>
                  </div>

                  <div className="glass-card rounded-2xl p-5 space-y-3">
                    <h2 className="text-sm font-extrabold">Struktur Sheet Wajib &amp; Preview Dataset Input</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {lab.sheets.map((sh) => (
                        <span key={sh} className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-brand-light dark:bg-indigo-950/50">
                          {sh}
                        </span>
                      ))}
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-200/70 dark:border-slate-700/60">
                      <table className="w-full text-xs">
                        <thead className="bg-slate-100/80 dark:bg-slate-800/70 text-left">
                          <tr>
                            {lab.headers.map((h) => (
                              <th key={h} className="px-3 py-2 font-extrabold">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
                          {lab.rows.map((r, ri) => (
                            <tr key={ri}>
                              {r.map((cell, ci) => (
                                <td key={ci} className="px-3 py-2 font-mono text-[11px]">{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-5 space-y-4">
                    <div>
                      <h2 className="text-base font-extrabold">Lab Verifikasi Formula &amp; Rubrik (40/25/20/15)</h2>
                      <p className="text-xs text-slate-500">
                        Bukan sekadar ceklis — uji rumus Excel asli yang kamu pakai pada tiap tahap di sini sebelum submit workbook final.
                      </p>
                    </div>
                    <div className="space-y-3">
                      {activeProjectDef.tasks.map((t) => {
                        const isDone = verifiedList.includes(t.id);
                        const rule = lab.taskFormulas[t.id];
                        return (
                          <div
                            key={t.id}
                            className={`p-4 rounded-xl border space-y-2 ${
                              isDone
                                ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700"
                                : "bg-white/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs sm:text-sm font-extrabold">{t.label}</div>
                                {rule && <div className="text-[11px] text-slate-500 mt-0.5">{rule.prompt}</div>}
                              </div>
                              <span className="text-xs font-black text-brand-light shrink-0">{isDone ? "✓ " : ""}{t.weight} pts</span>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                value={formulaInputs[t.id] || ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setProg((prev) =>
                                    prev.activeProject
                                      ? {
                                          ...prev,
                                          activeProject: {
                                            ...prev.activeProject,
                                            formulaInputs: { ...(prev.activeProject.formulaInputs || {}), [t.id]: val },
                                          },
                                        }
                                      : prev
                                  );
                                }}
                                placeholder={rule?.example || "=SUMIFS(...)"}
                                className="flex-1 px-3 py-2 rounded-xl text-xs font-mono border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                              />
                              <button
                                onClick={() => verifyTaskFormula(t.id)}
                                className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white shrink-0"
                              >
                                Uji Formula
                              </button>
                            </div>
                            {projFormulaFeedback[t.id] && (
                              <div className={`text-[11px] font-bold ${isDone ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                                {projFormulaFeedback[t.id]}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl p-5 space-y-4">
                    <h2 className="text-base font-extrabold">Upload Workbook &amp; Pre-Validation (FRS FR-15/FR-16)</h2>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <input
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleWorkbookUpload}
                        className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-brand-light file:text-white cursor-pointer"
                      />
                      {ap.uploadedFileName && (
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          ap.validationStatus === "pass"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : ap.validationStatus === "minor"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        }`}>
                          {ap.validationStatus === "pass" ? "✓ Lolos Pre-Validation" : ap.validationStatus === "minor" ? "⚠ Minor Warning" : "✕ Critical Block"}: {ap.uploadedFileName}
                        </span>
                      )}
                    </div>

                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/50 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(ap.aiDeclared)}
                        onChange={(e) =>
                          setProg((prev) =>
                            prev.activeProject
                              ? { ...prev, activeProject: { ...prev.activeProject, aiDeclared: e.target.checked } }
                              : prev
                          )
                        }
                        className="mt-0.5"
                      />
                      <span>
                        <strong>Deklarasi Bantuan Eksternal / AI (Wajib):</strong> Saya menyatakan secara jujur seluruh penggunaan bantuan AI/referensi eksternal pada workbook ini dan memahami hak banding (Appeal) selama <strong>14 hari kalender</strong> setelah nilai keluar.
                      </span>
                    </label>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                      <div className="text-xs font-semibold text-slate-500">
                        Estimasi skor terverifikasi: <strong className="text-slate-900 dark:text-white">{estScore}/100</strong>
                      </div>
                      <button
                        onClick={() => {
                          if (!canSubmit) {
                            showToast("Centang Deklarasi AI/Eksternal dan pastikan tidak ada error Critical sebelum submit.");
                            return;
                          }
                          setLastSubmittedProj({
                            id: activeProjectDef.id,
                            score: estScore,
                            attempt: ap.attemptNumber || 1,
                            passed: estScore >= activeProjectDef.pass,
                          });
                          submitProject();
                        }}
                        disabled={!canSubmit}
                        className="bouncy-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-md disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        Submit &amp; Nilai Proyek →
                      </button>
                    </div>
                  </div>
                </div>
                );
              })() : (
                <>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black">Project Simulation ({PROJECTS.length} Proyek)</h1>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        Maksimal 1 proyek aktif bersamaan · Timer live + Pause/Resume · Rubrik 40/25/20/15.
                      </p>
                    </div>
                    {lastSubmittedProj && (
                      <div className="w-full p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span>
                          <strong>Hasil {lastSubmittedProj.id}</strong> (Percobaan #{lastSubmittedProj.attempt}): Skor <strong>{lastSubmittedProj.score}/100</strong> — {lastSubmittedProj.passed ? "Lulus!" : "Belum Lulus (bisa resubmisi 2x lagi)"}.
                        </span>
                        <button
                          onClick={() => showToast("Permohonan Appeal 14 hari kalender tercatat untuk automated reassessment (FRS FR-19).")}
                          className="bouncy-btn px-3 py-1.5 rounded-lg font-bold glass-card"
                        >
                          Ajukan Appeal (14 Hari)
                        </button>
                      </div>
                    )}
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

                  {/* === SCENARIO LIBRARY v1.0 (24 BLUEPRINT • 48 VARIASI) === */}
                  {(() => {
                    const completedBpIds = new Set(prog.completedBlueprintIds || []);
                    const history = prog.scenarioHistory || [];
                    const startedBpIds = new Set(history.map((h) => h.blueprintId));

                    const q = scSearch.trim().toLowerCase();
                    const filteredScenarios = SCENARIO_BLUEPRINTS.filter((bp) => {
                      if (scCatFilter !== "All" && bp.category !== scCatFilter) return false;
                      if (scDiffFilter !== "All" && bp.difficulty !== scDiffFilter) return false;
                      const isDone = completedBpIds.has(bp.project_id);
                      if (scStatusFilter === "Completed" && !isDone) return false;
                      if (scStatusFilter === "Not Completed" && isDone) return false;
                      if (q) {
                        const hay = [
                          bp.project_id,
                          bp.title,
                          bp.category,
                          bp.industry,
                          bp.fictional_company,
                          ...bp.excel_competencies.core,
                          ...bp.excel_competencies.supporting,
                        ].join(" ").toLowerCase();
                        if (!hay.includes(q)) return false;
                      }
                      return true;
                    }).sort((a, b) => {
                      if (scSort === "az") return a.title.localeCompare(b.title);
                      if (scSort === "za") return b.title.localeCompare(a.title);
                      return a.project_id.localeCompare(b.project_id);
                    });

                    const activeBp: ScenarioBlueprint | null = selectedScenarioId
                      ? SCENARIO_BLUEPRINTS.find((b) => b.project_id === selectedScenarioId) || null
                      : null;

                    const userSeed = user?.email || user?.name || "guest-preview";
                    const activeVar = activeBp && selectedVariationId
                      ? activeBp.variation_recipes.find((v) => v.variation_id === selectedVariationId) || null
                      : null;
                    const activeManifest = activeBp
                      ? buildScenarioInstanceManifest(activeBp, activeVar ? activeVar.variation_id : null, userSeed)
                      : null;

                    const handleDownloadSyntheticCsv = (bp: ScenarioBlueprint, varId: string | null) => {
                      if (!isRegistered) {
                        showToast("Masuk dengan akun Google terlebih dahulu untuk mengunduh Starter CSV.");
                        return;
                      }
                      const sample = generateScenarioCsvSample(bp, varId, userSeed, 60);
                      const blob = new Blob([sample.csvContent], { type: "text/csv;charset=utf-8" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = sample.filename;
                      a.click();
                      URL.revokeObjectURL(url);
                      showToast(`Starter CSV sintetis (${sample.rowCount} baris, tabel ${sample.tableName}) diunduh!`);
                    };

                    const handleLogScenarioSession = (bp: ScenarioBlueprint, varId: string | null) => {
                      if (!isRegistered) {
                        showToast("Fitur eksklusif akun terdaftar. Silakan login Google untuk menyimpan riwayat blueprint.");
                        return;
                      }
                      const m = buildScenarioInstanceManifest(bp, varId, userSeed);
                      setProg((prev) => {
                        const cur = prev.scenarioHistory || [];
                        const dup = cur.some((h) => h.blueprintId === bp.project_id && h.variationId === varId && h.fingerprint === m.semantic_fingerprint);
                        const nextHistory = dup
                          ? cur
                          : [
                              {
                                instanceId: m.instance_id,
                                blueprintId: bp.project_id,
                                variationId: varId,
                                fingerprint: m.semantic_fingerprint,
                                seed: m.generation_seed,
                                startedAt: m.generated_at_utc,
                                status: "Started" as const,
                              },
                              ...cur,
                            ];
                        return { ...prev, scenarioHistory: nextHistory };
                      });
                      showToast(
                        varId
                          ? `Variasi ${varId} dicatat sebagai sesi latihan (tidak menggandakan badge/proyek utama).`
                          : `Sesi blueprint ${bp.project_id} dicatat (${m.instance_id}).`
                      );
                    };

                    const hasActiveFilter =
                      scSearch.trim() !== "" ||
                      scCatFilter !== "All" ||
                      scDiffFilter !== "All" ||
                      scStatusFilter !== "All" ||
                      scSort !== "id";

                    return (
                      <section className="pt-6 border-t border-slate-200/70 dark:border-slate-800 space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-lg sm:text-xl font-black">
                                Business Scenario Library v{SCENARIO_LIBRARY_VERSION} ({SCENARIO_BLUEPRINTS.length} Blueprint)
                              </h2>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-300/60 dark:border-amber-700/60">
                                DRAFT · Belum Validasi Produksi
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              12 Intermediate · 12 Advanced · {SCENARIO_CATEGORIES.length} kategori bisnis · {SCENARIO_VARIATIONS_COUNT} resep variasi. Data CSV yang tersedia bersifat <strong>sintetis pratinjau</strong> (belum mencakup workbook XLSX multi-sheet produksi atau hidden test evaluator).
                            </p>
                          </div>
                          {history.length > 0 && (
                            <div className="text-[11px] font-bold px-3 py-1.5 rounded-xl glass-card text-brand-light">
                              Riwayat Sesi Kamu: {history.length}
                            </div>
                          )}
                        </div>

                        {/* Filter & Search Bar */}
                        <div className="glass-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-center">
                          <input
                            type="text"
                            value={scSearch}
                            onChange={(e) => setScSearch(e.target.value)}
                            placeholder="Cari judul, ID, industri, fungsi Excel..."
                            className="lg:col-span-2 px-3 py-2 rounded-xl text-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-brand-light"
                          />
                          <select
                            value={scCatFilter}
                            onChange={(e) => setScCatFilter(e.target.value)}
                            className="px-3 py-2 rounded-xl text-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 outline-none"
                          >
                            <option value="All">All Categories ({SCENARIO_CATEGORIES.length})</option>
                            {SCENARIO_CATEGORIES.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                          <select
                            value={scDiffFilter}
                            onChange={(e) => setScDiffFilter(e.target.value as "All" | "Intermediate" | "Advanced")}
                            className="px-3 py-2 rounded-xl text-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 outline-none"
                          >
                            <option value="All">All Difficulties</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                          </select>
                          <select
                            value={scStatusFilter}
                            onChange={(e) => setScStatusFilter(e.target.value as "All" | "Completed" | "Not Completed")}
                            className="px-3 py-2 rounded-xl text-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 outline-none"
                          >
                            <option value="All">All Statuses</option>
                            <option value="Completed">Completed</option>
                            <option value="Not Completed">Not Completed</option>
                          </select>
                          <select
                            value={scSort}
                            onChange={(e) => setScSort(e.target.value as "id" | "az" | "za")}
                            className="px-3 py-2 rounded-xl text-xs bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 outline-none"
                          >
                            <option value="id">Sort: Blueprint ID</option>
                            <option value="az">Sort: A–Z</option>
                            <option value="za">Sort: Z–A</option>
                          </select>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-500">
                            Menampilkan <strong>{filteredScenarios.length}</strong> dari {SCENARIO_BLUEPRINTS.length} blueprint
                          </span>
                          {hasActiveFilter && (
                            <button
                              onClick={() => {
                                setScSearch("");
                                setScCatFilter("All");
                                setScDiffFilter("All");
                                setScStatusFilter("All");
                                setScSort("id");
                              }}
                              className="bouncy-btn px-3 py-1 rounded-full text-[11px] font-bold glass-card text-rose-500"
                            >
                              Clear All Filters
                            </button>
                          )}
                        </div>

                        {/* Selected Blueprint Detail Panel */}
                        {activeBp && activeManifest && (
                          <div className="glass-card rounded-2xl p-5 border-2 border-brand-light/40 space-y-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                                  <span className="px-2 py-0.5 rounded-md bg-brand-light/15 text-brand-light">{activeBp.project_id}</span>
                                  <span className="px-2 py-0.5 rounded-md bg-violetx-light/15 text-violetx-light">{activeBp.difficulty}</span>
                                  <span className="text-slate-500">{activeBp.category} · {activeBp.industry}</span>
                                </div>
                                <h3 className="text-lg font-black">{activeVar ? activeVar.title : activeBp.title}</h3>
                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                  <strong>{activeBp.fictional_company}</strong> ({activeBp.operating_region}) · Periode: {activeBp.data_period}
                                </p>
                              </div>
                              <button
                                onClick={() => {
                                  setSelectedScenarioId(null);
                                  setSelectedVariationId(null);
                                }}
                                className="bouncy-btn px-3 py-1.5 rounded-xl text-xs font-bold glass-card"
                              >
                                Tutup ✕
                              </button>
                            </div>

                            {/* Variation Selector */}
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                                Pilih Versi Skenario (Anti-Duplikasi: variasi tidak menggandakan badge/penyelesaian utama)
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  onClick={() => setSelectedVariationId(null)}
                                  className={`bouncy-btn px-3 py-1.5 rounded-xl text-xs font-bold ${
                                    !selectedVariationId ? "bg-brand-light text-white" : "glass-card"
                                  }`}
                                >
                                  Base Blueprint
                                </button>
                                {activeBp.variation_recipes.map((v) => (
                                  <button
                                    key={v.variation_id}
                                    onClick={() => setSelectedVariationId(v.variation_id)}
                                    className={`bouncy-btn px-3 py-1.5 rounded-xl text-xs font-bold ${
                                      selectedVariationId === v.variation_id ? "bg-violetx-light text-white" : "glass-card"
                                    }`}
                                  >
                                    {v.variation_id.split("-").pop()}: {v.title}
                                  </button>
                                ))}
                              </div>
                              {activeVar && (
                                <div className="p-3 rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 text-xs space-y-1">
                                  <div><strong>Konteks Variasi:</strong> {activeVar.changed_context}</div>
                                  <div><strong>Perubahan Dataset:</strong> {activeVar.dataset_changes}</div>
                                  <div><strong>Kompetensi Tetap Sama:</strong> {activeVar.preserved_learning_objectives}</div>
                                </div>
                              )}
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                              <div className="space-y-3">
                                <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 space-y-1.5">
                                  <div className="font-extrabold text-brand-light">Latar Belakang & Permintaan Kerja</div>
                                  <p>{activeBp.business_background}</p>
                                  <p className="italic text-slate-600 dark:text-slate-300">“{activeBp.workplace_request}”</p>
                                </div>
                                <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 space-y-1.5">
                                  <div className="font-extrabold">Masalah Bisnis Utama</div>
                                  <p>{activeBp.business_problem.primary}</p>
                                  <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                                    {activeBp.business_problem.questions.map((qn, idx) => (
                                      <li key={idx}>{qn}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 space-y-1.5">
                                  <div className="font-extrabold">Kondisi Kualitas Data Terkontrol</div>
                                  <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                                    {activeBp.controlled_data_quality_conditions.map((dq, idx) => (
                                      <li key={idx}>{dq}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 space-y-2">
                                  <div className="font-extrabold">Cakupan Kompetensi Excel</div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {activeBp.excel_competencies.core.map((c) => (
                                      <span key={c} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-light/15 text-brand-light">
                                        Core: {c}
                                      </span>
                                    ))}
                                    {activeBp.excel_competencies.supporting.map((s) => (
                                      <span key={s} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                        Support: {s}
                                      </span>
                                    ))}
                                    {activeBp.excel_competencies.optional_or_alternative.map((o) => (
                                      <span key={o} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                        Opsional: {o}
                                      </span>
                                    ))}
                                  </div>
                                  <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                                    <div className="text-[10px] font-bold text-slate-500 mb-1">
                                      Asosiasi Belajar (BUKAN Prerequisite):
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {activeBp.excel_competencies.associated_existing_modules.map((m) => (
                                        <span key={m.module_id} className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                                          {m.module_id} {m.module_name}
                                          {m.mapped_catalog_modules.length > 0 ? ` (→ ${m.mapped_catalog_modules.join("/")})` : ""}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 space-y-1.5">
                                  <div className="font-extrabold">Tugas & Deliverables</div>
                                  <ul className="list-disc pl-4 space-y-0.5">
                                    {activeBp.task_requirements.map((t, idx) => (
                                      <li key={idx}>{t}</li>
                                    ))}
                                  </ul>
                                  <div className="pt-1 flex flex-wrap gap-1.5">
                                    {activeBp.deliverables.map((d) => (
                                      <span key={d} className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300">
                                        {d}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 space-y-1.5">
                                  <div className="font-extrabold">Skema Dataset Blueprint ({activeBp.dataset_blueprint.sheets_or_tables.length} tabel)</div>
                                  <div className="space-y-1.5">
                                    {activeBp.dataset_blueprint.sheets_or_tables.map((tbl) => (
                                      <div key={tbl.table_name} className="text-[11px] flex flex-wrap justify-between gap-2 border-b border-slate-200/60 dark:border-slate-800 pb-1">
                                        <span className="font-bold">{tbl.table_name} ({tbl.fields.length} kolom)</span>
                                        <span className="text-slate-500">est. {tbl.estimated_rows.toLocaleString("id-ID")} baris</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Lineage Manifest */}
                            <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-[10px] font-mono grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                              <div><strong>instance_id:</strong> {activeManifest.instance_id}</div>
                              <div><strong>fingerprint:</strong> {activeManifest.semantic_fingerprint}</div>
                              <div><strong>seed:</strong> {activeManifest.generation_seed}</div>
                              <div><strong>status:</strong> {SCENARIO_RELEASE_STATUS}</div>
                            </div>

                            <div className="flex flex-wrap gap-2.5 pt-1">
                              <button
                                onClick={() => handleDownloadSyntheticCsv(activeBp, activeVar ? activeVar.variation_id : null)}
                                className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card border border-brand-light/40 text-brand-light"
                              >
                                ⬇ Unduh Starter CSV Sintetis (60 baris)
                              </button>
                              <button
                                onClick={() => handleLogScenarioSession(activeBp, activeVar ? activeVar.variation_id : null)}
                                className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-sm"
                              >
                                {isRegistered ? "Catat Sesi Latihan Blueprint →" : "🔒 Login Google untuk Mulai"}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Blueprint Grid */}
                        {filteredScenarios.length === 0 ? (
                          <div className="glass-card rounded-2xl p-8 text-center space-y-2">
                            <div className="text-sm font-extrabold">Tidak ada blueprint yang cocok</div>
                            <p className="text-xs text-slate-500">Coba ubah kata kunci pencarian atau reset filter yang aktif.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredScenarios.map((bp) => {
                              const totalRows = bp.dataset_blueprint.sheets_or_tables.reduce((s, t) => s + t.estimated_rows, 0);
                              const isDone = completedBpIds.has(bp.project_id);
                              const isTried = startedBpIds.has(bp.project_id);
                              const fpShort = computeSemanticFingerprint(bp).slice(0, 11);
                              return (
                                <div key={bp.project_id} className="glass-card rounded-2xl p-4 flex flex-col gap-2.5">
                                  <div className="flex justify-between items-center text-[10px] font-bold">
                                    <span className="text-brand-light">{bp.project_id} · {bp.difficulty}</span>
                                    <span className={isDone ? "text-mint-light" : isTried ? "text-amber-500" : "text-slate-400"}>
                                      {isDone ? "Selesai" : isTried ? "Pernah Dicoba" : "Draft Blueprint"}
                                    </span>
                                  </div>
                                  <div>
                                    <div className="text-[10px] font-semibold text-slate-500">{bp.category}</div>
                                    <h3 className="text-sm font-extrabold leading-snug">{bp.title}</h3>
                                  </div>
                                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 flex-1">
                                    {bp.business_problem.primary}
                                  </p>
                                  <div className="text-[10px] text-slate-500 flex flex-wrap gap-x-2 gap-y-0.5">
                                    <span>{bp.dataset_blueprint.sheets_or_tables.length} tabel</span>
                                    <span>· est. {totalRows.toLocaleString("id-ID")} baris</span>
                                    <span>· {bp.variation_recipes.length} variasi</span>
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {bp.excel_competencies.core.slice(0, 3).map((c) => (
                                      <span key={c} className="px-1.5 py-0.5 rounded bg-brand-light/10 text-brand-light text-[9px] font-bold">
                                        {c}
                                      </span>
                                    ))}
                                  </div>
                                  <div className="flex items-center justify-between pt-1">
                                    <span className="text-[9px] font-mono text-slate-400">{fpShort}</span>
                                    <button
                                      onClick={() => {
                                        setSelectedScenarioId(bp.project_id);
                                        setSelectedVariationId(null);
                                      }}
                                      className="bouncy-btn px-3 py-1.5 rounded-xl text-[11px] font-bold bg-brand-light text-white"
                                    >
                                      Lihat Blueprint →
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    );
                  })()}
                </>
              )}
            </div>
          )}

          {/* 4. ACHIEVEMENTS (Distinct per-rarity frames, glossy hover, Mythical animations) */}
          {route === "achievements" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black">Koleksi {ACHIEVEMENTS.length} Achievement Witty</h1>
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

              {/* === ACHIEVEMENT EXPANSION LIBRARY v1.0 (a40-a56) === */}
              {(() => {
                const masteredSet = new Set(prog.masteredModuleIds || []);
                const doneBpSet = new Set(prog.completedBlueprintIds || []);
                const doneCats = new Set(
                  SCENARIO_BLUEPRINTS.filter((b) => doneBpSet.has(b.project_id)).map((b) => b.category)
                );
                const doneIndustries = new Set(
                  SCENARIO_BLUEPRINTS.filter((b) => doneBpSet.has(b.project_id)).map((b) => b.industry)
                );
                const equipHist = prog.frameEquipHistory || [];
                const distinctEquipFrames = new Set(equipHist.map((e) => e.frameId));
                const distinctEquipDates = new Set(equipHist.map((e) => e.date));
                const earnedSet = new Set(prog.earnedBadgeIds);

                const isExpUnlocked = (id: string): boolean => {
                  if (earnedSet.has(id)) return true;
                  if (!isRegistered) return false;
                  if (id === "a40") return CORE_SIX_MODULE_IDS.every((m) => masteredSet.has(m));
                  if (id === "a42") return doneCats.size >= 8;
                  if (id === "a45") return doneIndustries.size >= 5;
                  if (id === "a50") return distinctEquipFrames.size >= 5 && distinctEquipDates.size >= 5;
                  if (id === "a52") return masteredSet.size >= FULL_CURRICULUM_MODULE_COUNT;
                  if (id === "a56") {
                    const legIds = ["a40","a41","a42","a43","a44","a45","a46","a47","a48","a49","a50","a51"];
                    return legIds.every((lid) => earnedSet.has(lid));
                  }
                  return false;
                };

                const expFiltered = achCat === "All"
                  ? EXPANSION_ACHIEVEMENTS
                  : EXPANSION_ACHIEVEMENTS.filter((x) => x.category === achCat);

                return (
                  <section className="pt-6 border-t border-slate-200/70 dark:border-slate-800 space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg sm:text-xl font-black">
                            Koleksi Ekspansi v1.0 ({EXPANSION_SUMMARY.total} Badge Baru: a40–a56)
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200 border border-purple-300/60 dark:border-purple-700/60">
                            {EXPANSION_SUMMARY.legendary} Legendary · {EXPANSION_SUMMARY.mythical} Mythical
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          Koleksi lama (a1–a39) tetap utuh. Badge bertanda <strong>Blocked Telemetry</strong> sengaja belum diaktifkan agar tidak ada unlock palsu sebelum event backend tersedia.
                        </p>
                      </div>
                      <span className="text-[11px] font-bold px-3 py-1 rounded-full glass-card text-amber-600 dark:text-amber-400">
                        Siap: {EXPANSION_SUMMARY.readyOrTrackable} · Blocked: {EXPANSION_SUMMARY.blockedPendingTelemetry}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {expFiltered.map((a) => {
                        const unlocked = isExpUnlocked(a.id);
                        const outerCls =
                          a.rarity === "Mythical"
                            ? "mythic-holo-border rounded-2xl p-[2.5px] transition-transform duration-200 hover:-translate-y-1"
                            : "legendary-foil-border rounded-2xl p-[2.5px] transition-transform duration-200 hover:-translate-y-1";
                        const ringFx =
                          a.frame_key === "genesis_engine"
                            ? "fe-fx-glitch"
                            : a.frame_key === "eclipse_first_cell"
                              ? "fe-fx-solar"
                              : a.frame_key === "abyssal_resonance"
                                ? "fe-fx-abyss"
                                : a.frame_key === "infinite_loom"
                                  ? "fe-fx-silk"
                                  : "";
                        const stLabel = unlocked
                          ? "Earned ✓"
                          : a.audit_status === "READY"
                            ? "Siap Dilacak"
                            : a.audit_status === "READY_IF_TRACKED"
                              ? "Equip Log"
                              : a.audit_status === "NEEDS_DEPENDENCIES"
                                ? "Butuh a40–a51"
                                : "Blocked Telemetry";
                        const stColor = unlocked
                          ? "text-mint-light"
                          : a.audit_status === "READY"
                            ? "text-emerald-500"
                            : a.audit_status === "BLOCKED"
                              ? "text-rose-500"
                              : "text-amber-500";
                        return (
                          <div key={a.id} className={outerCls}>
                            <div className="bg-white/95 dark:bg-[#0F172A] rounded-[14px] p-4 h-full flex flex-col gap-2">
                              <div className="flex justify-between items-center text-[10px] font-bold">
                                <span>
                                  {a.id.toUpperCase()} · {a.rarity}
                                </span>
                                <span className={stColor}>{stLabel}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-xs font-black text-white ${a.rarity === "Mythical" ? "bg-gradient-to-tr from-fuchsia-500 via-indigo-500 to-cyan-400" : "bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-900"} ${ringFx}`}>
                                  {a.code}
                                </div>
                                <div className="min-w-0">
                                  <h3 className="text-sm font-extrabold leading-snug">{a.title}</h3>
                                  <div className="text-[10px] text-slate-500">
                                    {a.category} · <span className="font-mono opacity-75">{a.frame_key}</span>
                                  </div>
                                </div>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300 flex-1">{a.criteria_short}</p>
                              {a.audit_status === "BLOCKED" && (
                                <div className="text-[10px] p-2 rounded-lg bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-800/60 text-rose-700 dark:text-rose-300">
                                  <strong>Belum aktif:</strong> {a.audit_note}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })()}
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
                    Frame animasi terbuka otomatis saat kamu meraih badge Legendary (elegan &amp; halus) atau Mythical (efek elemen penuh).
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    {
                      key: "default" as AvatarFrame,
                      label: "Default Frame",
                      unlocked: true,
                      req: "Tersedia untuk semua akun",
                    },
                    {
                      key: "frame-gold-halo" as AvatarFrame,
                      label: "Golden Halo Ring ✨",
                      unlocked: ownsGoldHalo,
                      req: 'Legendary: "Konsultan Tarif Mahal"',
                    },
                    {
                      key: "frame-amber-prism" as AvatarFrame,
                      label: "Amber Prism Rim 💎",
                      unlocked: ownsAmberPrism,
                      req: 'Legendary: "Dewa Dashboard & Pivot"',
                    },
                    {
                      key: "frame-solar-gleam" as AvatarFrame,
                      label: "Solar Crown Gleam 👑",
                      unlocked: ownsSolarGleam,
                      req: 'Legendary: "Anak Emas Spreadsheet"',
                    },
                    {
                      key: "frame-purple-flame" as AvatarFrame,
                      label: "Purple Flame 🔥",
                      unlocked: ownsPurpleFlame,
                      req: 'Mythical: "Kembaran Albert Einstein"',
                    },
                    {
                      key: "frame-glitch-ice" as AvatarFrame,
                      label: "Glitch Ice 🧊",
                      unlocked: ownsGlitchIce,
                      req: 'Mythical: "Penguasa Tahta Excel"',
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

      {/* Dynamic Project Case Generation Overlay (2-3s cubic ease-in-out UX) */}
      {genProject && (
        <div className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-2xl shadow-lg animate-pulse">
              ⚙️
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand-light">
                Generating Unique Case
              </div>
              <h3 className="text-base font-black">{genProject.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-300">{genProject.step}</p>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono font-bold">
                <span className="text-slate-500">Seed per akun</span>
                <span className="text-brand-light tabular-nums">{genProject.pct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"
                  style={{ width: `${genProject.pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vertical Badge Card Modal — Memoized 3D Tilt, Sculpted Frames & Mythical Avatar Preview */}
      {selectedAch && (
        <div
          onClick={() => setSelectedAch(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-extrabold">Kartu Badge Vertikal</h3>
                <div className="text-[11px] font-semibold text-slate-500">
                  {selectedAch.rarity} · {RARITY_POINTS[selectedAch.rarity]} pts · Gerakkan kursor untuk tilt 3D
                </div>
              </div>
              <button onClick={() => setSelectedAch(null)} className="w-8 h-8 rounded-lg font-bold hover:bg-slate-200/70 dark:hover:bg-slate-800">
                ✕
              </button>
            </div>

            <BadgeCardStage badge={selectedAch} isLocked={!prog.earnedBadgeIds.includes(selectedAch.id)} />

            {selectedAch.frameId && (
              <div
                className={`p-3.5 rounded-2xl border flex items-center gap-4 ${
                  selectedAch.rarity === "Mythical"
                    ? "bg-gradient-to-r from-purple-50/80 to-indigo-50/80 dark:from-purple-950/40 dark:to-slate-900/60 border-purple-200/80 dark:border-purple-800/60"
                    : selectedAch.frameId === "frame-amber-prism"
                      ? "bg-gradient-to-r from-emerald-50/80 to-cyan-50/80 dark:from-emerald-950/30 dark:to-slate-900/60 border-teal-300/80 dark:border-teal-700/60"
                      : selectedAch.frameId === "frame-solar-gleam"
                        ? "bg-gradient-to-r from-rose-50/80 to-orange-50/80 dark:from-rose-950/30 dark:to-slate-900/60 border-rose-300/80 dark:border-rose-700/60"
                        : "bg-gradient-to-r from-amber-50/80 to-yellow-50/80 dark:from-amber-950/30 dark:to-slate-900/60 border-amber-300/80 dark:border-amber-700/60"
                }`}
              >
                <AvatarWithFrame
                  initials={displayInitials}
                  frame={selectedAch.frameId}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-[11px] font-black uppercase tracking-wide ${
                      selectedAch.rarity === "Mythical"
                        ? "text-purple-600 dark:text-purple-300"
                        : selectedAch.frameId === "frame-amber-prism"
                          ? "text-teal-700 dark:text-teal-300"
                          : selectedAch.frameId === "frame-solar-gleam"
                            ? "text-rose-700 dark:text-rose-300"
                            : "text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    Reward {selectedAch.rarity}: Animated Avatar Frame
                  </div>
                  <div className="text-xs font-bold">{selectedAch.frameLabel || selectedAch.frameId}</div>
                  <div className="text-[11px] text-slate-500">
                    {prog.earnedBadgeIds.includes(selectedAch.id)
                      ? "Sudah terbuka! Aktifkan di halaman Profile."
                      : `Terkunci — raih badge ${selectedAch.rarity} ini untuk membuka frame.`}
                  </div>
                </div>
              </div>
            )}

            {/* Dual Unlock Guide: Steps Checklist OR 0-100% Progress Bar */}
            {(() => {
              const isUnlocked = prog.earnedBadgeIds.includes(selectedAch.id);
              if (selectedAch.unlockMode === "steps") {
                const steps = selectedAch.unlockSteps || ["Selesaikan tantangan terkait di dalam platform."];
                return (
                  <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      <span>{isUnlocked ? "✓ Cara Perolehan (Selesai)" : "Panduan Membuka Badge"}</span>
                      <span className={isUnlocked ? "text-emerald-600 dark:text-emerald-400" : "text-brand-light"}>
                        {isUnlocked ? "Terbuka" : `${steps.length} langkah`}
                      </span>
                    </div>
                    <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                      {steps.map((st, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full shrink-0 flex items-center justify-center text-[10px] font-black ${
                              isUnlocked
                                ? "bg-emerald-500 text-white"
                                : "bg-indigo-100 dark:bg-indigo-900/60 text-brand-light"
                            }`}
                          >
                            {isUnlocked ? "✓" : idx + 1}
                          </span>
                          <span className={isUnlocked ? "line-through text-slate-400" : ""}>{st}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              }
              const target = Math.max(1, selectedAch.progressTarget || 1);
              let current = 0;
              if (selectedAch.progressKey === "modules_solved") {
                current = prog.solvedModules.length;
              } else if (selectedAch.progressKey === "projects_passed") {
                current = prog.completedProjects.length;
              } else if (selectedAch.progressKey === "streak_days") {
                current = prog.streakDays;
              } else if (selectedAch.progressKey === "badges_earned") {
                current = earnedList.length;
              } else if (selectedAch.progressKey === "points_total") {
                current = earnedPoints;
              } else if (selectedAch.progressKey === "lb_rank") {
                current = prog.lbOptIn ? 1 : 0;
              }
              const pct = isUnlocked ? 100 : Math.min(100, Math.round((current / target) * 100));
              return (
                <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    <span>Progres Menuju Badge</span>
                    <span className={isUnlocked ? "text-emerald-600 dark:text-emerald-400" : "text-brand-light"}>
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isUnlocked
                          ? "bg-emerald-500"
                          : "bg-gradient-to-r from-brand-light to-violetx-light"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center justify-between">
                    <span>
                      {isUnlocked
                        ? "Target tercapai!"
                        : `${Math.min(current, target)} / ${target} ${selectedAch.progressUnit || ""}`.trim()}
                    </span>
                    {!isUnlocked && <span className="font-semibold">Tersimpan otomatis</span>}
                  </div>
                </div>
              );
            })()}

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
              disabled={!prog.earnedBadgeIds.includes(selectedAch.id)}
              className="bouncy-btn w-full py-2.5 rounded-xl text-xs font-bold bg-brand-light text-white shadow-md disabled:opacity-45 disabled:cursor-not-allowed disabled:bg-slate-400 dark:disabled:bg-slate-700"
            >
              {prog.earnedBadgeIds.includes(selectedAch.id)
                ? "Download Card (SVG)"
                : "🔒 Selesaikan Badge untuk Download"}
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
      {/* Global Search Modal (IA §2.3) */}
      {searchOpen && (
        <div onClick={() => setSearchOpen(false)} className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
          <div onClick={(e) => e.stopPropagation()} className="glass-card rounded-3xl max-w-lg w-full p-5 space-y-3 shadow-2xl">
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari modul, proyek, atau badge..."
                className="flex-1 px-4 py-2.5 rounded-xl text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <button onClick={() => setSearchOpen(false)} className="w-9 h-9 rounded-xl font-bold glass-card">✕</button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1.5 text-xs">
              {MODULES.filter((m) => m.title.toLowerCase().includes(searchQuery.toLowerCase())).map((m) => (
                <button
                  key={m.id}
                  onClick={() => { setActiveModId(m.id); setRoute("learn"); setLearnMode("learn"); setSearchOpen(false); }}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-indigo-50/70 dark:hover:bg-slate-800/70 flex justify-between"
                >
                  <span className="font-bold">📚 {m.code}: {m.title}</span>
                  <span className="text-slate-400">Modul</span>
                </button>
              ))}
              {PROJECTS.filter((p) => p.title.toLowerCase().includes(searchQuery.toLowerCase())).map((p) => (
                <button
                  key={p.id}
                  onClick={() => { setRoute("projects"); setSearchOpen(false); }}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-indigo-50/70 dark:hover:bg-slate-800/70 flex justify-between"
                >
                  <span className="font-bold">🧩 {p.code}: {p.title}</span>
                  <span className="text-slate-400">Proyek</span>
                </button>
              ))}
              {ACHIEVEMENTS.filter((a) => a.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5).map((a) => (
                <button
                  key={a.id}
                  onClick={() => { setSelectedAch(a); setSearchOpen(false); }}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-indigo-50/70 dark:hover:bg-slate-800/70 flex justify-between"
                >
                  <span className="font-bold">{a.icon} {a.title}</span>
                  <span className="text-slate-400">{a.rarity}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Help & Support Modal (FRS FR-22) */}
      {supportOpen && (
        <div onClick={() => setSupportOpen(false)} className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="glass-card rounded-3xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold">Help &amp; Support</h3>
              <button onClick={() => setSupportOpen(false)} className="w-8 h-8 rounded-lg font-bold">✕</button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-800/40">
                <div className="font-bold">📘 Knowledge Base</div>
                <div className="text-slate-500">Panduan XLOOKUP, Two-Way INDEX/MATCH, dan format upload workbook (.xlsx/.csv).</div>
              </div>
              <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-800/40">
                <div className="font-bold">🤖 AI Learning Assistant</div>
                <div className="text-slate-500">Bantuan kontekstual bertahap (maks 3 hint per latihan di Learn Mode; nonaktif saat ujian).</div>
              </div>
              <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-800/40">
                <div className="font-bold">🎫 Tiket Support Manusia</div>
                <div className="text-slate-500">Untuk kendala ekstensi deadline, akun, atau Appeal hasil penilaian (14 hari kalender).</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
