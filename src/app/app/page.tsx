"use client";

import Link from "next/link";
import { memo, useEffect, useId, useMemo, useRef, useState } from "react";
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
import { getTaskConceptHint } from "@/data/scenarioArchetypes";
import { assessSubmittedWorkbook, type AssessmentResult, type AssessmentTaskSpec } from "@/lib/workbookAssessor";
import {
  consumeOAuthSession,
  fetchCloudLeaderboard,
  fetchCloudUserSnapshot,
  isSupabaseConfigured,
  syncCloudUserSnapshot,
  type CloudSession,
  type LeaderboardRow,
} from "@/lib/supabaseClient";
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
import { getSfxEnabled, setSfxEnabled, playSuccess, playUiClick, playTabSwitch, playToggle, playStartProject, playSubmit, playAchievementUnlock, playBadgeReveal, playError } from "@/lib/soundFx";

const CORE_EXERCISE_MAP: Record<string, string> = {
  M05: "mod-1",
  M03: "mod-2",
  M04: "mod-3",
  M06: "mod-4",
  M13: "mod-5",
  M12: "mod-6",
};

type RouteKey = "dashboard" | "competencies" | "learn" | "projects" | "assessment" | "achievements" | "leaderboard" | "profile";
type ExpansionFrameId =
  | "frame-jade-resonance"
  | "frame-cobalt-pulse"
  | "frame-chrono-dial"
  | "frame-tidal-glass"
  | "frame-obsidian-pendulum"
  | "frame-magnetic-flux"
  | "frame-deepfield-atlas"
  | "frame-ember-sigil"
  | "frame-verdant-circuit"
  | "frame-aurora-meridian"
  | "frame-mosaic-current"
  | "frame-pearlshift"
  | "frame-infinite-loom"
  | "frame-abyssal-resonance"
  | "frame-eclipse-first-cell"
  | "frame-genesis-engine"
  | "frame-paradox-architecture";
type AvatarFrame = "default" | AvatarFrameId | ExpansionFrameId;

const EXPANSION_ICON_MAP: Record<string, string> = {
  a40: "🎓",
  a41: "🧙",
  a42: "🧭",
  a43: "💼",
  a44: "🛠️",
  a45: "🌐",
  a46: "🛡️",
  a47: "⚖️",
  a48: "📅",
  a49: "📊",
  a50: "🖼️",
  a51: "🔍",
  a52: "🌌",
  a53: "🔱",
  a54: "☀️",
  a55: "👑",
  a56: "🏛️",
};

const EXPANSION_FRAME_LABEL_MAP: Record<string, string> = {
  jade_resonance: "Jade Resonance",
  cobalt_pulse: "Cobalt Pulse",
  chrono_dial: "Chrono Dial",
  tidal_glass: "Tidal Glass",
  obsidian_pendulum: "Obsidian Pendulum",
  magnetic_flux: "Magnetic Flux",
  deepfield_atlas: "Deepfield Atlas",
  ember_sigil: "Ember Sigil",
  verdant_circuit: "Verdant Circuit",
  aurora_meridian: "Aurora Meridian",
  mosaic_current: "Mosaic Current",
  pearlshift: "Pearlshift",
  infinite_loom: "Infinite Loom",
  abyssal_resonance: "Abyssal Resonance",
  eclipse_first_cell: "Eclipse First Cell",
  genesis_engine: "Genesis Engine",
  paradox_architecture: "Paradox Architecture",
};

const ALL_ACHIEVEMENTS: Achievement[] = [
  ...ACHIEVEMENTS.map((a) =>
    a.id === "a1"
      ? {
          ...a,
          desc: "Selesaikan bagian pertama modul M01 atau lulus asesmen modul pertamamu di menu Learn.",
          descEn: "Complete the first part of module M01 or pass your first module assessment in Learn.",
          unlockSteps: [
            "Buka menu Learn",
            "Selesaikan 1 bagian modul pertama (M01) atau lulus Mastery/Challenge Assessment pertama",
          ],
        }
      : a
  ),
  ...EXPANSION_ACHIEVEMENTS.map((e) => ({
    id: e.id,
    title: e.title,
    titleEn: e.title,
    cat: e.category,
    rarity: e.rarity,
    icon: EXPANSION_ICON_MAP[e.id] || (e.rarity === "Mythical" ? "✨" : "🏆"),
    earned: false,
    desc: e.criteria_short,
    descEn: e.criteria_short,
    frameId: (`frame-${e.frame_key.replace(/_/g, "-")}` as unknown) as AvatarFrameId,
    frameLabel: EXPANSION_FRAME_LABEL_MAP[e.frame_key] || e.frame_key,
    unlockMode: "steps" as const,
    unlockSteps: [e.criteria],
  })),
];

const ALL_FRAME_DEFINITIONS: { key: AvatarFrame; label: string; badgeId?: string; req: string; rarity?: string; adminOnly?: boolean }[] = [
  { key: "default", label: "Default Frame", req: "Tersedia untuk semua akun" },
  { key: "frame-gold-halo", label: "Golden Halo Ring ✨", badgeId: "a19", req: 'Legendary: "Konsultan Tarif Mahal"', rarity: "Legendary" },
  { key: "frame-amber-prism", label: "Amber Prism Rim 💎", badgeId: "a21", req: 'Legendary: "Dewa Dashboard & Pivot"', rarity: "Legendary" },
  { key: "frame-solar-gleam", label: "Solar Crown Gleam 👑", badgeId: "a10", req: 'Legendary: "Anak Emas Spreadsheet"', rarity: "Legendary" },
  { key: "frame-purple-flame", label: "Purple Flame 🔥", badgeId: "a12", req: 'Mythical: "Kembaran Albert Einstein"', rarity: "Mythical" },
  { key: "frame-glitch-ice", label: "Glitch Ice 🧊", badgeId: "a27", req: 'Mythical: "Penguasa Tahta Excel"', rarity: "Mythical" },
  ...EXPANSION_ACHIEVEMENTS.map((e) => ({
    key: (`frame-${e.frame_key.replace(/_/g, "-")}` as AvatarFrame),
    label: `${EXPANSION_ICON_MAP[e.id] || (e.rarity === "Mythical" ? "✨" : "🏆")} ${EXPANSION_FRAME_LABEL_MAP[e.frame_key] || e.frame_key}`,
    badgeId: e.id,
    req: `${e.rarity}: "${e.title}"`,
    rarity: e.rarity,
  })),
  {
    key: "frame-admin-order" as AvatarFrame,
    label: "⚖️ ORDER — Abyss : Angel",
    req: "Only obtainable for Admin",
    rarity: "Admin Sovereign",
    adminOnly: true,
  },
  {
    key: "frame-admin-singularity" as AvatarFrame,
    label: "🌌 Sovereign Singularity",
    req: "Only obtainable for Admin",
    rarity: "Admin Sovereign",
    adminOnly: true,
  },
  {
    key: "frame-admin-kronos" as AvatarFrame,
    label: "👑 Imperial Kronos",
    req: "Only obtainable for Admin",
    rarity: "Admin Sovereign",
    adminOnly: true,
  },
];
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
  sessionSeed?: string;
  customFormulas?: string[];
    allowNesting?: boolean;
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
  scenarioArchetypeId?: string;
  recentArchetypes?: string[];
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
  avatarIcon?: string;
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
  revealedBadgeIds?: string[];
  recentArchetypeHistory?: Record<string, string[]>;
  projectAssessments?: AssessmentResult[];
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

interface VisualExampleSpec {
  columns: string[];
  rows: (string | number)[][];
  formula: string;
  resultCell: string;
  resultValue: string;
  explanation: string;
}

/** Smart Excel-style cell/range insertion:
 *  - Replaces trailing cell/range if user immediately drags a new range (prevents B2:B4C2:C4).
 *  - Appends if user typed an operator/separator like =, (, ,, +, -, *, /, &, ;, :, etc.
 */
function insertSmartCellRef(prev: string, newRef: string): string {
  const trimmed = prev.trimEnd();
  if (!trimmed) return `=${newRef}`;
  if (/\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?$/i.test(trimmed)) {
    return trimmed.replace(/\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?$/i, newRef);
  }
  return `${prev}${newRef}`;
}

const MODULE_VISUAL_EXAMPLES: Record<string, VisualExampleSpec> = {
  M01: {
    columns: ["Produk", "Harga (Rp)", "Pajak ($C$1)"],
    rows: [
      ["Kopi", 20000, "11%"],
      ["Teh", 15000, "11%"],
      ["Roti", 30000, "11%"],
    ],
    formula: "=B2*$C$2",
    resultCell: "D2",
    resultValue: "2.200",
    explanation: "Tanda $ mengunci sel tarif pajak C2 agar saat rumus disalin ke baris 3 & 4, pengalinya tidak ikut bergeser.",
  },
  M02: {
    columns: ["Item", "Qty", "Subtotal (Rp)"],
    rows: [
      ["Buku", 2, 50000],
      ["Pulpen", 5, 25000],
      ["Map", 3, 45000],
    ],
    formula: "=SUM(C2:C4)",
    resultCell: "D2",
    resultValue: "120.000",
    explanation: "Menjumlahkan ketiga baris subtotal: 50.000 + 25.000 + 45.000 = 120.000.",
  },
  M03: {
    columns: ["Kota", "Status", "Omzet (Rp)"],
    rows: [
      ["Jakarta", "Paid", 4200000],
      ["Bandung", "Paid", 6800000],
      ["Jakarta", "Pending", 1500000],
      ["Jakarta", "Paid", 2600000],
    ],
    formula: '=SUMIFS(C2:C5, A2:A5, "Jakarta", B2:B5, "Paid")',
    resultCell: "D2",
    resultValue: "6.800.000",
    explanation: "Menjumlahkan baris 2 & 5 saja (Jakarta + Paid): 4.200.000 + 2.600.000 = 6.800.000.",
  },
  M04: {
    columns: ["Nama", "Nilai", "Absen"],
    rows: [
      ["Rina", 84, 0],
      ["Dimas", 62, 2],
      ["Sari", 75, 1],
    ],
    formula: '=IF(AND(B2>=70, C2<=2), "Lulus", "Remedial")',
    resultCell: "D2",
    resultValue: "Lulus",
    explanation: 'Nilai Rina (84 ≥ 70) dan absen (0 ≤ 2) memenuhi syarat AND sehingga hasilnya "Lulus".',
  },
  M05: {
    columns: ["SKU", "Produk", "Harga (Rp)"],
    rows: [
      ["A-01", "Kopi Susu", 18000],
      ["A-02", "Matcha", 24000],
      ["A-03", "Granola", 32000],
    ],
    formula: '=XLOOKUP("A-02", A2:A4, C2:C4)',
    resultCell: "D2",
    resultValue: "24.000",
    explanation: 'Mencari kode "A-02" di kolom A lalu mengembalikan harga sebarisnya di kolom C (24.000).',
  },
  M06: {
    columns: ["Nama Mentah", "Kode SKU", "Kota"],
    rows: [
      ["  budi  santoso ", "INV-JKT-01", "jakarta"],
      ["ANI   WIJAYA", "INV-BDG-02", "BANDUNG"],
      ["  citra", "INV-SBY-03", "sUrAbAyA"],
    ],
    formula: "=PROPER(TRIM(A2))",
    resultCell: "D2",
    resultValue: "Budi Santoso",
    explanation: "TRIM membersihkan spasi berlebih, lalu PROPER mengubah huruf awal tiap kata menjadi kapital.",
  },
  M07: {
    columns: ["Nama Depan", "Belakang", "Email Kode"],
    rows: [
      ["Budi", "Santoso", "budi@funcel.id"],
      ["Sari", "Lestari", "sari@funcel.id"],
      ["Raka", "Pratama", "raka@funcel.id"],
    ],
    formula: '=TEXTJOIN(" ", TRUE, A2, B2)',
    resultCell: "D2",
    resultValue: "Budi Santoso",
    explanation: 'TEXTJOIN menggabungkan beberapa sel teks dengan pemisah spasi " " secara otomatis.',
  },
  M08: {
    columns: ["Tgl Kirim", "Tgl Terima", "Libur"],
    rows: [
      ["2026-10-02", "2026-10-05", 0],
      ["2026-10-05", "2026-10-09", 1],
      ["2026-10-12", "2026-10-16", 0],
    ],
    formula: "=NETWORKDAYS(A2, B2)",
    resultCell: "D2",
    resultValue: "2 hari",
    explanation: "Menghitung hari kerja bersih dari Jumat (2 Okt) ke Senin (5 Okt) tanpa menghitung Sabtu & Minggu.",
  },
  M09: {
    columns: ["Omzet", "Target", "Rasio Mentah"],
    rows: [
      [150000, 100000, "150%"],
      [80000, 0, "#DIV/0!"],
      [90000, 100000, "90%"],
    ],
    formula: "=IFERROR(A3/B3, 0)",
    resultCell: "D2",
    resultValue: "0",
    explanation: "Saat pembagi B3 bernilai 0, IFERROR menangkap #DIV/0! dan menggantinya menjadi angka aman 0.",
  },
  M10: {
    columns: ["Kota", "Skor", "Batas Lulus"],
    rows: [
      ["Jakarta", 88, 75],
      ["Bandung", 62, 75],
      ["Surabaya", 91, 75],
    ],
    formula: "=B2>=$C$2",
    resultCell: "D2",
    resultValue: "TRUE (Hijau)",
    explanation: "Custom Conditional Formatting mewarnai baris otomatis menjadi hijau jika skor ≥ batas lulus (75).",
  },
  M11: {
    columns: ["Bulan", "Target (jt)", "Aktual (jt)"],
    rows: [
      ["Okt", 100, 112],
      ["Nov", 110, 105],
      ["Des", 120, 138],
    ],
    formula: "=C2/B2",
    resultCell: "D2",
    resultValue: "112%",
    explanation: "Rasio pencapaian aktual vs target (112 ÷ 100) untuk menjadi nilai utama di KPI Card & Combo Chart.",
  },
  M12: {
    columns: ["Wilayah", "Kategori", "Omzet (Rp)"],
    rows: [
      ["Barat", "Snack", 1200000],
      ["Barat", "Beverage", 800000],
      ["Timur", "Snack", 1500000],
    ],
    formula: "=SUM(C2:C4)",
    resultCell: "D2",
    resultValue: "3.500.000",
    explanation: "Dasar agregasi PivotTable: mengelompokkan total omzet per Wilayah dan Kategori dengan filter Slicer.",
  },
  M13: {
    columns: ["Origin \ Dest", "SBY", "MDN"],
    rows: [
      ["JKT", 25000, 42000],
      ["BDG", 28000, 45000],
      ["SMG", 19000, 38000],
    ],
    formula: '=INDEX(B2:C4, MATCH("BDG", A2:A4, 0), MATCH("MDN", B1:C1, 0))',
    resultCell: "D2",
    resultValue: "45.000",
    explanation: 'MATCH ganda mencari baris "BDG" (2) dan kolom "MDN" (2), lalu INDEX mengambil tarif 45.000.',
  },
  M14: {
    columns: ["Omzet", "Margin %", "Tipe"],
    rows: [
      [15000000, "34%", "B2B"],
      [6000000, "18%", "Retail"],
      [12000000, "28%", "B2B"],
    ],
    formula: '=IF(AND(A2>=10000000, B2>=0.3), "Prioritas", IF(A2>=10000000, "Pantau", "Standar"))',
    resultCell: "D2",
    resultValue: "Prioritas",
    explanation: 'Nested IF mengevaluasi syarat omzet dan margin bertingkat; baris 2 lolos kedua syarat → "Prioritas".',
  },
  M15: {
    columns: ["Produk", "Kota", "Status"],
    rows: [
      ["Kopi", "Jakarta", "Paid"],
      ["Teh", "Bandung", "Pending"],
      ["Roti", "Jakarta", "Paid"],
    ],
    formula: '=FILTER(A2:C4, B2:B4="Jakarta")',
    resultCell: "D2",
    resultValue: "Kopi, Roti",
    explanation: "Dynamic array FILTER otomatis memunculkan semua baris yang memenuhi kriteria kota Jakarta.",
  },
  M16: {
    columns: ["Produk", "Qty", "Harga (Rp)"],
    rows: [
      ["Kopi", 4, 18000],
      ["Teh", 3, 15000],
      ["Roti", 2, 22000],
    ],
    formula: "=SUMPRODUCT(B2:B4, C2:C4)",
    resultCell: "D2",
    resultValue: "161.000",
    explanation: "Mengalikan tiap Qty × Harga lalu langsung menjumlahkannya: 72.000 + 45.000 + 44.000 = 161.000.",
  },
  M17: {
    columns: ["Order_ID", "Dept Mentah", "Nominal"],
    rows: [
      ["PQ-01", "  sales ", 500000],
      ["PQ-02", "FINANCE", 750000],
      ["PQ-03", "sales  ", 300000],
    ],
    formula: "=PROPER(TRIM(B2))",
    resultCell: "D2",
    resultValue: "Sales",
    explanation: "Tahap transformasi Power Query (Trim + Capitalize Each Word) agar kategori tidak terpecah saat Refresh.",
  },
  M18: {
    columns: ["KPI", "Q3", "Q4"],
    rows: [
      ["Revenue", 420, 510],
      ["Margin %", "29%", "33%"],
      ["Retention", "88%", "92%"],
    ],
    formula: "=C2-B2",
    resultCell: "D2",
    resultValue: "+90",
    explanation: "Delta perubahan antar kuartal (+90) ditampilkan sebagai indikator tren naik di KPI Card dashboard.",
  },
  M19: {
    columns: ["Harga", "Unit", "Margin %"],
    rows: [
      [50000, 1200, "28%"],
      [55000, 1100, "32%"],
      [60000, 980, "36%"],
    ],
    formula: "=A2*B2",
    resultCell: "D2",
    resultValue: "60.000.000",
    explanation: "Model Revenue dasar untuk diuji dengan Goal Seek (mencari harga jual) atau Data Table multi-skenario.",
  },
  M20: {
    columns: ["Input A", "Input B", "Rumus Uji"],
    rows: [
      [100000, 20000, "=A2/B2"],
      [80000, 0, "=A3/B3"],
      [50000, "Err", "=A4+B4"],
    ],
    formula: "=ISERROR(A3/B3)",
    resultCell: "D2",
    resultValue: "TRUE",
    explanation: "Langkah Formula Auditing: ISERROR mendeteksi baris mana yang memicu error sebelum laporan dikirim.",
  },
};

function getModuleVisualExample(mod: { id: string; functions: string[]; title: string }): VisualExampleSpec {
  return MODULE_VISUAL_EXAMPLES[mod.id] || MODULE_VISUAL_EXAMPLES.M02;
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
    consents: { learning: true, project: true, ai: true, analytics: true },
    lbOptIn: true,
    activeProject: null,
    streakDays: 0,
    scenarioHistory: [],
    completedBlueprintIds: [],
    revealedBadgeIds: [],
    recentArchetypeHistory: {},
    projectAssessments: [],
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
  {
    id: "PRJ-INT-ACC-004",
    code: "INT-04",
    title: "General Ledger & Trial Balance Check",
    level: "Intermediate",
    pass: 75,
    durationMin: 95,
    skills: "SUMIFS, IF, ABS, Debit/Credit Balance",
    brief: "Periksa 96–128 baris jurnal General Ledger lintas departemen, pastikan total Debit = Credit di setiap periode, dan susun ringkasan saldo per akun.",
    tasks: [
      { id: "t1", label: "Validasi keseimbangan Debit vs Credit pada level baris jurnal", weight: 25 },
      { id: "t2", label: "Hitung total mutasi Debit & Credit per Account Code dengan SUMIFS", weight: 30 },
      { id: "t3", label: "Susun kolom Saldo Akhir sesuai saldo normal akun (Dr/Cr)", weight: 25 },
      { id: "t4", label: "Tandai selisih Trial Balance jika tidak nol", weight: 20 },
    ],
    rewardBadgeId: "a15",
  },
  {
    id: "PRJ-INT-ARAP-005",
    code: "INT-05",
    title: "AR Aging & Invoice Collection Monitor",
    level: "Intermediate",
    pass: 75,
    durationMin: 85,
    skills: "IF/IFS, SUMIFS, COUNTIFS, Aging Buckets",
    brief: "Kelola pemantauan piutang usaha dari 70–95 faktur pelanggan, kelompokkan ke bucket umur piutang (Current, 1–30, 31–60, >60 hari), dan prioritaskan penagihan.",
    tasks: [
      { id: "t1", label: "Hitung hari keterlambatan (Days Overdue) terhadap tanggal cut-off", weight: 20 },
      { id: "t2", label: "Klasifikasikan setiap faktur ke Aging Bucket dengan IF/IFS", weight: 30 },
      { id: "t3", label: "Rekap total outstanding per bucket menggunakan SUMIFS", weight: 30 },
      { id: "t4", label: "Tandai faktur prioritas follow-up (>60 hari & nilai tinggi)", weight: 20 },
    ],
    rewardBadgeId: "a14",
  },
  {
    id: "PRJ-INT-PROC-006",
    code: "INT-06",
    title: "Procurement Spend & PO Monitoring",
    level: "Intermediate",
    pass: 70,
    durationMin: 85,
    skills: "SUMIFS, COUNTIFS, AVERAGEIFS, IF",
    brief: "Analisis 85–115 Purchase Order (PO) lintas pemasok, pantau ketepatan pengiriman, dan identifikasi vendor dengan deviasi harga tertinggi.",
    tasks: [
      { id: "t1", label: "Hitung total nilai PO per kategori barang & supplier", weight: 25 },
      { id: "t2", label: "Hitung selisih harga realisasi vs kontrak (Price Variance)", weight: 25 },
      { id: "t3", label: "Klasifikasikan ketepatan waktu kirim (On-Time vs Late)", weight: 25 },
      { id: "t4", label: "Ringkas rasio On-Time Delivery per supplier", weight: 25 },
    ],
    rewardBadgeId: "a17",
  },
  {
    id: "PRJ-INT-MKT-007",
    code: "INT-07",
    title: "E-Commerce Marketplace Profitability",
    level: "Intermediate",
    pass: 75,
    durationMin: 90,
    skills: "SUMIFS, IF, IFERROR, Margin Analysis",
    brief: "Evaluasi profitabilitas bersih 110–140 transaksi marketplace setelah biaya admin platform, promo/voucher, ongkir penjual, dan retur.",
    tasks: [
      { id: "t1", label: "Hitung Net Revenue setelah potongan voucher & retur", weight: 25 },
      { id: "t2", label: "Kalkulasi biaya komisi & subsidi ongkir per order", weight: 25 },
      { id: "t3", label: "Hitung Contribution Margin (%) aman dari #DIV/0!", weight: 25 },
      { id: "t4", label: "Rekap profit bersih per channel marketplace", weight: 25 },
    ],
    rewardBadgeId: "a18",
  },
  {
    id: "PRJ-ADV-FIN-004",
    code: "ADV-04",
    title: "Month-End Close & Financial Statements",
    level: "Advanced",
    pass: 80,
    durationMin: 130,
    skills: "SUMIFS, Nested IF, Reconciliation, Financial Model",
    brief: "Lakukan penutupan buku akhir bulan (Month-End Close) atas 14 akun utama: terapkan jurnal penyesuaian yang seimbang (Adj Debit = Adj Credit) lalu susun Adjusted Trial Balance.",
    tasks: [
      { id: "t1", label: "Validasi total Adjustment Debit = Adjustment Credit", weight: 25 },
      { id: "t2", label: "Hitung Adjusted Balance sesuai kelompok Laba Rugi / Neraca", weight: 30 },
      { id: "t3", label: "Rekap subtotal Revenue, Expense, Assets, Liabilities & Equity", weight: 25 },
      { id: "t4", label: "Susun indikator rekonsiliasi Net Income & Audit Status", weight: 20 },
    ],
    rewardBadgeId: "a20",
  },
  {
    id: "PRJ-ADV-BANK-005",
    code: "ADV-05",
    title: "Loan Portfolio & Credit Risk Monitor",
    level: "Advanced",
    pass: 80,
    durationMin: 120,
    skills: "SUMIFS, COUNTIFS, IF/IFS, Risk Segmentation",
    brief: "Pantau portofolio 130–165 fasilitas kredit bank: hitung tingkat kolektibilitas (DPD), eksposur kredit bermasalah (NPL), dan cadangan kerugian (CKPN/Provision).",
    tasks: [
      { id: "t1", label: "Klasifikasikan kualitas kredit (Kol 1–5) berbasis DPD", weight: 25 },
      { id: "t2", label: "Hitung rasio NPL (Kol 3–5 / Total Outstanding) aman #DIV/0!", weight: 30 },
      { id: "t3", label: "Estimasi pencadangan risiko (Provision) per segmen", weight: 25 },
      { id: "t4", label: "Tandai konsentrasi risiko per produk/cabang", weight: 20 },
    ],
    rewardBadgeId: "a22",
  },
  {
    id: "PRJ-ADV-MFG-006",
    code: "ADV-06",
    title: "Manufacturing Costing & Material Variance",
    level: "Advanced",
    pass: 80,
    durationMin: 120,
    skills: "SUMPRODUCT, IFERROR, Nested IF, Costing",
    brief: "Analisis 55–80 batch produksi pabrik untuk menghitung COGS aktual, efisiensi yield bahan baku, serta memisahkan Material Usage Variance dan Price Variance.",
    tasks: [
      { id: "t1", label: "Hitung biaya standar vs aktual per batch produksi", weight: 25 },
      { id: "t2", label: "Kalkulasi Material Usage Variance (Actual vs Std Qty)", weight: 30 },
      { id: "t3", label: "Hitung Yield Efficiency (%) & identifikasi batch boros", weight: 25 },
      { id: "t4", label: "Susun rekomendasi efisiensi per lini produksi", weight: 20 },
    ],
    rewardBadgeId: "a24",
  },
  {
    id: "PRJ-ADV-HOSP-007",
    code: "ADV-07",
    title: "Hotel Revenue, ADR & RevPAR Analytics",
    level: "Advanced",
    pass: 80,
    durationMin: 110,
    skills: "AVERAGEIFS, SUMIFS, IFERROR, KPI Dashboard",
    brief: "Evaluasi performa pendapatan hotel dari 85–115 catatan harian per tipe kamar: hitung Occupancy Rate, Average Daily Rate (ADR), dan RevPAR lintas segmen.",
    tasks: [
      { id: "t1", label: "Hitung Occupancy Rate (%) aman dari pembagian nol", weight: 25 },
      { id: "t2", label: "Hitung ADR (Room Revenue / Rooms Sold) per tipe kamar", weight: 25 },
      { id: "t3", label: "Hitung RevPAR (Room Revenue / Rooms Available)", weight: 25 },
      { id: "t4", label: "Bandingkan performa weekday vs weekend & beri insight", weight: 25 },
    ],
    rewardBadgeId: "a25",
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
  "PRJ-INT-ACC-004": {
    stakeholder: "Accounting Manager (General Ledger Control)",
    sheets: ["01_GL_Journal (96–128 rows)", "02_Trial_Balance", "03_Balance_Check"],
    headers: ["Journal_ID", "Date", "Account_Code", "Debit", "Credit", "Dept"],
    rows: [
      ["JRN-001", "2026-11-01", "1101", "15000000", "0", "Finance"],
      ["JRN-001", "2026-11-01", "4101", "0", "15000000", "Sales"],
      ["JRN-002", "2026-11-03", "5102", "4200000", "0", "Ops"],
    ],
    csvFile: "Journal_ID,Date,Account_Code,Debit,Credit,Dept\nJRN-001,2026-11-01,1101,15000000,0,Finance\nJRN-001,2026-11-01,4101,0,15000000,Sales",
    taskFormulas: {
      t1: { prompt: "Cek apakah total Debit = Credit pada tabel jurnal", prefixes: ["=IF(", "=SUM("], example: "=IF(ROUND(SUM(D$2:D$150)-SUM(E$2:E$150),0)=0,\"Balanced\",\"Out of Balance\")" },
      t2: { prompt: "Total mutasi Debit untuk akun di A2", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(D$2:D$150,C$2:C$150,A2)" },
      t3: { prompt: "Hitung saldo akhir akun (Debit - Credit)", prefixes: ["=D2-E2", "=SUM(", "=IF("], example: "=IF(LEFT(A2,1)=\"1\",B2-C2,C2-B2)" },
      t4: { prompt: "Status selisih Trial Balance", prefixes: ["=IF(", "=ABS("], example: "=IF(ABS(SUM(F$2:F$30))=0,\"OK\",\"Selisih\")" },
    },
  },
  "PRJ-INT-ARAP-005": {
    stakeholder: "Credit Control Lead (AR Aging & Collection)",
    sheets: ["01_AR_Invoices (70–95 rows)", "02_Aging_Summary", "03_FollowUp_List"],
    headers: ["Invoice_ID", "Customer", "Amount", "Days_Overdue", "Status"],
    rows: [
      ["INV-101", "PT Maju Jaya", "28500000", "0", "Current"],
      ["INV-102", "CV Sinar Abadi", "14200000", "45", "Overdue"],
      ["INV-103", "PT Nusantara Tech", "51000000", "72", "Critical"],
    ],
    csvFile: "Invoice_ID,Customer,Amount,Days_Overdue,Status\nINV-101,PT Maju Jaya,28500000,0,Current\nINV-102,CV Sinar Abadi,14200000,45,Overdue",
    taskFormulas: {
      t1: { prompt: "Hitung jumlah hari keterlambatan aman dari nilai negatif", prefixes: ["=MAX(", "=IF("], example: "=MAX(0,TODAY()-C2)" },
      t2: { prompt: "Kelompokkan faktur ke Aging Bucket (Current / 1-30 / 31-60 / >60)", prefixes: ["=IF(", "=IFS("], example: "=IF(D2<=0,\"Current\",IF(D2<=30,\"1-30\",IF(D2<=60,\"31-60\",\">60\")))" },
      t3: { prompt: "Total nilai piutang untuk bucket >60 hari", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(C$2:C$120,E$2:E$120,\">60\")" },
      t4: { prompt: "Tandai prioritas penagihan (>60 hari dan Amount >= 20jt)", prefixes: ["=IF("], example: "=IF(AND(D2>60,C2>=20000000),\"Priority\",\"Normal\")" },
    },
  },
  "PRJ-INT-PROC-006": {
    stakeholder: "Procurement Manager (PO & Vendor Scorecard)",
    sheets: ["01_PO_Log (85–115 rows)", "02_Vendor_Scorecard", "03_Spend_Brief"],
    headers: ["PO_ID", "Supplier", "Category", "PO_Value", "Delay_Days"],
    rows: [
      ["PO-201", "PT Prima Logam", "Raw Mat", "65000000", "0"],
      ["PO-202", "CV Karya Kemas", "Packaging", "18500000", "4"],
      ["PO-203", "PT Sentra Kimia", "Chemicals", "42000000", "0"],
    ],
    csvFile: "PO_ID,Supplier,Category,PO_Value,Delay_Days\nPO-201,PT Prima Logam,Raw Mat,65000000,0\nPO-202,CV Karya Kemas,Packaging,18500000,4",
    taskFormulas: {
      t1: { prompt: "Total nilai PO per kategori menggunakan SUMIFS", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(D$2:D$130,C$2:C$130,\"Raw Mat\")" },
      t2: { prompt: "Hitung Price Variance (Realisasi - Kontrak)", prefixes: ["=IFERROR(", "=E2-D2", "=D2-E2"], example: "=IFERROR((E2-D2)/D2,0)" },
      t3: { prompt: "Klasifikasi pengiriman On-Time vs Late", prefixes: ["=IF("], example: "=IF(E2<=0,\"On-Time\",\"Late\")" },
      t4: { prompt: "Hitung rasio On-Time Delivery aman dari #DIV/0!", prefixes: ["=IFERROR(", "=COUNTIFS("], example: "=IFERROR(COUNTIFS(F$2:F$130,\"On-Time\")/COUNTA(F$2:F$130),0)" },
    },
  },
  "PRJ-INT-MKT-007": {
    stakeholder: "E-Commerce Growth Lead (Marketplace Margin)",
    sheets: ["01_Orders (110–140 rows)", "02_Channel_P&L", "03_Returns_Audit"],
    headers: ["Order_ID", "Channel", "Gross_Sales", "Voucher", "Fee"],
    rows: [
      ["MKT-301", "Tokopedia", "450000", "25000", "31500"],
      ["MKT-302", "Shopee", "320000", "30000", "25600"],
      ["MKT-303", "TikTok Shop", "580000", "50000", "40600"],
    ],
    csvFile: "Order_ID,Channel,Gross_Sales,Voucher,Fee\nMKT-301,Tokopedia,450000,25000,31500\nMKT-302,Shopee,320000,30000,25600",
    taskFormulas: {
      t1: { prompt: "Hitung Net Revenue setelah potongan voucher", prefixes: ["=C2-D2", "=IF("], example: "=C2-D2-E2" },
      t2: { prompt: "Total biaya komisi channel Shopee", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(E$2:E$160,B$2:B$160,\"Shopee\")" },
      t3: { prompt: "Hitung Contribution Margin (%) aman #DIV/0!", prefixes: ["=IFERROR("], example: "=IFERROR((C2-D2-E2)/C2,0)" },
      t4: { prompt: "Rekap profit bersih per channel dengan SUMIFS", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(F$2:F$160,B$2:B$160,\"Tokopedia\")" },
    },
  },
  "PRJ-ADV-FIN-004": {
    stakeholder: "VP Finance & Controller (Month-End Close)",
    sheets: ["01_Adjusted_TB (14 accounts)", "02_Income_Statement", "03_Balance_Sheet"],
    headers: ["Account_Code", "Account_Name", "Statement_Group", "Opening_Bal", "Adj_Debit", "Adj_Credit"],
    rows: [
      ["1101", "Cash & Bank", "Assets", "250000000", "15000000", "0"],
      ["4101", "Sales Revenue", "Revenue", "900000000", "0", "15000000"],
      ["5101", "Operating Expense", "Expense", "420000000", "8500000", "0"],
    ],
    csvFile: "Account_Code,Account_Name,Statement_Group,Opening_Bal,Adj_Debit,Adj_Credit\n1101,Cash & Bank,Assets,250000000,15000000,0",
    taskFormulas: {
      t1: { prompt: "Validasi total Adj_Debit = Adj_Credit", prefixes: ["=IF(", "=ROUND("], example: "=IF(ROUND(SUM(E$2:E$20)-SUM(F$2:F$20),0)=0,\"Balanced\",\"Check Adj\")" },
      t2: { prompt: "Hitung Adjusted Balance sesuai jenis akun", prefixes: ["=IF("], example: "=IF(OR(C2=\"Assets\",C2=\"Expense\"),D2+E2-F2,D2+F2-E2)" },
      t3: { prompt: "Subtotal Revenue & Expense memakai SUMIFS", prefixes: ["=SUMIFS(", "=SUMIF("], example: "=SUMIFS(G$2:G$20,C$2:C$20,\"Revenue\")" },
      t4: { prompt: "Cek status penutupan buku / Audit Status", prefixes: ["=IF("], example: "=IF(AND(E2=0,F2=0),\"Reviewed\",\"Adjustment\")" },
    },
  },
  "PRJ-ADV-BANK-005": {
    stakeholder: "Head of Credit Risk (Loan Portfolio & NPL)",
    sheets: ["01_Loan_Book (130–165 rows)", "02_NPL_Summary", "03_Provision_Calc"],
    headers: ["Loan_ID", "Segment", "Outstanding", "DPD", "Coll_Rating"],
    rows: [
      ["LN-501", "SME", "450000000", "0", "Kol 1"],
      ["LN-502", "Retail", "120000000", "65", "Kol 3"],
      ["LN-503", "Corporate", "1200000000", "15", "Kol 2"],
    ],
    csvFile: "Loan_ID,Segment,Outstanding,DPD,Coll_Rating\nLN-501,SME,450000000,0,Kol 1\nLN-502,Retail,120000000,65,Kol 3",
    taskFormulas: {
      t1: { prompt: "Klasifikasikan Kolektibilitas (Kol 1–5) berbasis DPD", prefixes: ["=IF(", "=IFS("], example: "=IF(D2=0,\"Kol 1\",IF(D2<=30,\"Kol 2\",IF(D2<=90,\"Kol 3\",IF(D2<=120,\"Kol 4\",\"Kol 5\"))))" },
      t2: { prompt: "Hitung rasio NPL (Kol 3–5 / Total Outstanding) aman #DIV/0!", prefixes: ["=IFERROR("], example: "=IFERROR((SUMIFS(C$2:C$180,E$2:E$180,\"Kol 3\")+SUMIFS(C$2:C$180,E$2:E$180,\"Kol 4\")+SUMIFS(C$2:C$180,E$2:E$180,\"Kol 5\"))/SUM(C$2:C$180),0)" },
      t3: { prompt: "Estimasi CKPN/Provision berbasis bobot kolektibilitas", prefixes: ["=IF(", "=C2*"], example: "=C2*IF(E2=\"Kol 1\",0.01,IF(E2=\"Kol 2\",0.05,IF(E2=\"Kol 3\",0.15,IF(E2=\"Kol 4\",0.5,1))))" },
      t4: { prompt: "Total eksposur kredit bermasalah segmen SME", prefixes: ["=SUMIFS(", "=COUNTIFS("], example: "=SUMIFS(C$2:C$180,B$2:B$180,\"SME\",D$2:D$180,\">90\")" },
    },
  },
  "PRJ-ADV-MFG-006": {
    stakeholder: "Plant Controller (Production Costing & Variance)",
    sheets: ["01_Batches (55–80 rows)", "02_Cost_Variance", "03_Yield_Report"],
    headers: ["Batch_ID", "Line", "Std_Qty", "Actual_Qty", "Unit_Cost"],
    rows: [
      ["BCH-01", "Line-A", "1000", "1045", "12500"],
      ["BCH-02", "Line-B", "800", "790", "14200"],
      ["BCH-03", "Line-A", "1200", "1260", "12500"],
    ],
    csvFile: "Batch_ID,Line,Std_Qty,Actual_Qty,Unit_Cost\nBCH-01,Line-A,1000,1045,12500\nBCH-02,Line-B,800,790,14200",
    taskFormulas: {
      t1: { prompt: "Hitung total biaya standar memakai SUMPRODUCT atau perkalian", prefixes: ["=SUMPRODUCT(", "=C2*E2", "=IFERROR("], example: "=SUMPRODUCT(C$2:C$90,E$2:E$90)" },
      t2: { prompt: "Hitung Material Usage Variance ((Actual - Std) * Cost)", prefixes: ["=(D2-C2)", "=IFERROR("], example: "=(D2-C2)*E2" },
      t3: { prompt: "Hitung Yield Efficiency (%) aman dari #DIV/0!", prefixes: ["=IFERROR("], example: "=IFERROR(C2/D2,0)" },
      t4: { prompt: "Tandai batch boros jika Actual_Qty > Std_Qty * 1.03", prefixes: ["=IF("], example: "=IF(D2>C2*1.03,\"Check Waste\",\"Efficient\")" },
    },
  },
  "PRJ-ADV-HOSP-007": {
    stakeholder: "Director of Revenue Management (Hotel KPIs)",
    sheets: ["01_Daily_Rooms (85–115 rows)", "02_ADR_RevPAR", "03_Segment_Mix"],
    headers: ["Date", "Room_Type", "Rooms_Avail", "Rooms_Sold", "Room_Revenue"],
    rows: [
      ["2026-11-01", "Deluxe", "80", "68", "81600000"],
      ["2026-11-01", "Suite", "20", "15", "42000000"],
      ["2026-11-02", "Standard", "100", "74", "59200000"],
    ],
    csvFile: "Date,Room_Type,Rooms_Avail,Rooms_Sold,Room_Revenue\n2026-11-01,Deluxe,80,68,81600000\n2026-11-01,Suite,20,15,42000000",
    taskFormulas: {
      t1: { prompt: "Hitung Occupancy Rate (%) aman #DIV/0!", prefixes: ["=IFERROR("], example: "=IFERROR(D2/C2,0)" },
      t2: { prompt: "Hitung ADR (Room_Revenue / Rooms_Sold) aman #DIV/0!", prefixes: ["=IFERROR("], example: "=IFERROR(E2/D2,0)" },
      t3: { prompt: "Hitung RevPAR (Room_Revenue / Rooms_Avail) aman #DIV/0!", prefixes: ["=IFERROR("], example: "=IFERROR(E2/C2,0)" },
      t4: { prompt: "Rata-rata pendapatan harian kamar Suite", prefixes: ["=AVERAGEIFS(", "=SUMIFS("], example: "=AVERAGEIFS(E$2:E$130,B$2:B$130,\"Suite\")" },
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
  const escXml = (val: string) =>
    String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  const title26 = escXml(a.title.slice(0, 26));
  const title25 = escXml(a.title.slice(0, 25));
  const desc = escXml(a.desc);
  const catEsc = escXml(a.cat.toUpperCase());
  const iconEsc = escXml(a.icon);
  const frameLabelEsc = a.frameLabel ? escXml(a.frameLabel.toUpperCase()) : "";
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
      <text x="170" y="180" text-anchor="middle" font-size="50"${iconAlpha}>${iconEsc}</text>
      <text x="170" y="274" text-anchor="middle" fill="#0F172A" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title26}</text>
      <text x="170" y="300" text-anchor="middle" fill="#64748B" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${catEsc}</text>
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
      <text x="170" y="180" text-anchor="middle" font-size="50"${iconAlpha}>${iconEsc}</text>
      <text x="170" y="276" text-anchor="middle" fill="#ECFDF5" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title26}</text>
      <text x="170" y="302" text-anchor="middle" fill="#5EEAD4" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${catEsc}</text>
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
      <text x="170" y="180" text-anchor="middle" font-size="50"${iconAlpha}>${iconEsc}</text>
      <text x="170" y="276" text-anchor="middle" fill="#EFF6FF" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title26}</text>
      <text x="170" y="302" text-anchor="middle" fill="#93C5FD" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${catEsc}</text>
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
      <text x="170" y="188" text-anchor="middle" font-size="50"${iconAlpha}>${iconEsc}</text>
      <text x="170" y="278" text-anchor="middle" fill="#FAF5FF" font-family="Inter,Arial,sans-serif" font-size="19" font-weight="900">${title26}</text>
      <text x="170" y="304" text-anchor="middle" fill="#D8B4FE" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">${catEsc}</text>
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
      <text x="170" y="188" text-anchor="middle" font-size="52"${iconAlpha}>${iconEsc}</text>
      <text x="170" y="278" text-anchor="middle" fill="#FEF3C7" font-family="Inter,Arial,sans-serif" font-size="19.5" font-weight="900">${title25}</text>
      <rect x="88" y="292" width="164" height="22" rx="11" fill="#F59E0B" fill-opacity="0.22" stroke="#FBBF24" stroke-opacity="0.5"/>
      <text x="170" y="307" text-anchor="middle" fill="#FDE68A" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800">${catEsc}</text>
      <foreignObject x="42" y="330" width="256" height="94"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#FEF3C7;font-family:Inter,Arial,sans-serif;font-size:12.5px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
      <line x1="60" y1="444" x2="280" y2="444" stroke="#FBBF24" stroke-opacity="0.45"/>
      ${lockedStamp}
      <text x="170" y="468" text-anchor="middle" fill="#FDE68A" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="800" letter-spacing="1.6">${frameLabelEsc ? `FUNCEL • ${frameLabelEsc}` : "FUNCEL • IMPERIAL GOLD"}</text>
    </svg>`;
  }

  const mythicTheme: Record<string, { bg: string; accent: string; sub: string; label: string; hexFill: string }> = {
    a12: { bg: "#150726", accent: "#F0ABFC", sub: "#E9D5FF", label: "FUNCEL • PURPLE FLAME", hexFill: "#7E22CE" },
    a27: { bg: "#061524", accent: "#7DD3FC", sub: "#7DD3FC", label: "FUNCEL • GLITCH ICE", hexFill: "#0284C7" },
    a52: { bg: "#1B0B2A", accent: "#F5D0FE", sub: "#FDE68A", label: "FUNCEL • INFINITE LOOM", hexFill: "#A21CAF" },
    a53: { bg: "#041628", accent: "#38BDF8", sub: "#67E8F9", label: "FUNCEL • ABYSSAL RESONANCE", hexFill: "#0369A1" },
    a54: { bg: "#161005", accent: "#FDE047", sub: "#FBBF24", label: "FUNCEL • ECLIPSE FIRST CELL", hexFill: "#B45309" },
    a55: { bg: "#160720", accent: "#22D3EE", sub: "#FB7185", label: "FUNCEL • GENESIS ENGINE", hexFill: "#BE123C" },
    a56: { bg: "#0D0B28", accent: "#C4B5FD", sub: "#99F6E4", label: "FUNCEL • PARADOX ARCHITECTURE", hexFill: "#4F46E5" },
  };
  const mTheme = mythicTheme[a.id] || mythicTheme.a12;
  const bg = mTheme.bg;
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

  const elementalFX =
    a.id === "a52"
      ? `<g opacity="0.9">
          <ellipse cx="170" cy="255" rx="145" ry="70" fill="none" stroke="#F0ABFC" stroke-width="2" stroke-dasharray="14 8" opacity="0.65"><animateTransform attributeName="transform" type="rotate" from="0 170 255" to="360 170 255" dur="10s" repeatCount="indefinite"/></ellipse>
          <ellipse cx="170" cy="255" rx="125" ry="185" fill="none" stroke="#FDE68A" stroke-width="1.6" stroke-dasharray="10 10" opacity="0.55"><animateTransform attributeName="transform" type="rotate" from="360 170 255" to="0 170 255" dur="12s" repeatCount="indefinite"/></ellipse>
          <circle cx="72" cy="140" r="3" fill="#FDE68A"><animate attributeName="opacity" values="0.2;1;0.2" dur="2.2s" repeatCount="indefinite"/></circle>
          <circle cx="268" cy="340" r="3.5" fill="#F0ABFC"><animate attributeName="opacity" values="0.2;1;0.2" dur="2.6s" begin="-1s" repeatCount="indefinite"/></circle>
        </g>`
      : a.id === "a53"
        ? `<g opacity="0.88">
            <path d="M20 390 Q95 340 170 390 T320 390" fill="none" stroke="#38BDF8" stroke-width="2.5" opacity="0.7"><animate attributeName="d" dur="3.4s" repeatCount="indefinite" values="M20 390 Q95 340 170 390 T320 390;M20 390 Q95 430 170 390 T320 390;M20 390 Q95 340 170 390 T320 390"/></path>
            <path d="M20 430 Q95 465 170 430 T320 430" fill="none" stroke="#22D3EE" stroke-width="2" opacity="0.55"><animate attributeName="d" dur="2.9s" repeatCount="indefinite" values="M20 430 Q95 465 170 430 T320 430;M20 430 Q95 395 170 430 T320 430;M20 430 Q95 465 170 430 T320 430"/></path>
            <circle cx="170" cy="170" r="88" fill="none" stroke="#38BDF8" stroke-width="1.4" opacity="0.35"><animate attributeName="r" values="70;118;70" dur="3.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.5;0;0.5" dur="3.2s" repeatCount="indefinite"/></circle>
          </g>`
        : a.id === "a54"
          ? `<g opacity="0.9">
              <circle cx="170" cy="168" r="78" fill="none" stroke="#FDE047" stroke-width="2.2" opacity="0.75"><animate attributeName="r" values="74;86;74" dur="3.4s" repeatCount="indefinite"/></circle>
              <line x1="170" y1="30" x2="170" y2="95" stroke="#FDE047" stroke-width="2" opacity="0.6"/>
              <line x1="50" y1="168" x2="96" y2="168" stroke="#FBBF24" stroke-width="2" opacity="0.55"/>
              <line x1="244" y1="168" x2="290" y2="168" stroke="#FBBF24" stroke-width="2" opacity="0.55"/>
              <polygon points="170,58 176,74 170,90 164,74" fill="#FEF08A"><animate attributeName="opacity" values="0.35;1;0.35" dur="2.1s" repeatCount="indefinite"/></polygon>
            </g>`
          : a.id === "a55"
            ? `<g opacity="0.9">
                <rect x="28" y="130" width="90" height="3" fill="#22D3EE" opacity="0"><animate attributeName="opacity" values="0;0;0.9;0;0" dur="2.1s" repeatCount="indefinite"/></rect>
                <rect x="220" y="210" width="96" height="3" fill="#F43F5E" opacity="0"><animate attributeName="opacity" values="0;0;0.9;0;0" dur="2.5s" begin="-0.8s" repeatCount="indefinite"/></rect>
                <rect x="44" y="370" width="120" height="2.5" fill="#E879F9" opacity="0"><animate attributeName="opacity" values="0;0;0.85;0;0" dur="1.9s" begin="-0.4s" repeatCount="indefinite"/></rect>
                <polygon points="170,40 198,64 170,88 142,64" fill="none" stroke="#22D3EE" stroke-width="1.6" opacity="0.7"/>
              </g>`
            : a.id === "a56"
              ? `<g opacity="0.9">
                  <polygon points="170,68 258,120 258,220 170,272 82,220 82,120" fill="none" stroke="#99F6E4" stroke-width="1.4" stroke-dasharray="12 6" opacity="0.6"><animateTransform attributeName="transform" type="rotate" from="0 170 170" to="360 170 170" dur="14s" repeatCount="indefinite"/></polygon>
                  <polygon points="170,82 246,126 246,214 170,258 94,214 94,126" fill="none" stroke="#C4B5FD" stroke-width="1.2" opacity="0.55"><animateTransform attributeName="transform" type="rotate" from="360 170 170" to="0 170 170" dur="10s" repeatCount="indefinite"/></polygon>
                  <circle cx="170" cy="400" r="3" fill="#FDE68A"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.8s" repeatCount="indefinite"/></circle>
                </g>`
              : isIce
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
    <polygon points="170,104 226,136 226,198 170,230 114,198 114,136" fill="${mTheme.hexFill}" fill-opacity="0.3" stroke="url(#holo)" stroke-width="2.5"/>
    <text x="170" y="185" text-anchor="middle" font-size="52"${iconAlpha}>${iconEsc}</text>
    <text x="170" y="274" text-anchor="middle" fill="url(#holo)" font-family="Inter,Arial,sans-serif" font-size="19.5" font-weight="900">${title25}</text>
    <text x="170" y="300" text-anchor="middle" fill="${mTheme.accent}" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="800">${catEsc}</text>
    <foreignObject x="44" y="324" width="252" height="90"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#E2E8F0;font-family:Inter,Arial,sans-serif;font-size:12.5px;line-height:1.42;text-align:center;">${desc}</div></foreignObject>
    <line x1="76" y1="426" x2="264" y2="426" stroke="url(#holo)" stroke-opacity="0.5"/>
    ${lockedStamp}
    <text x="170" y="452" text-anchor="middle" fill="${mTheme.sub}" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="800" letter-spacing="1.4">${escXml(mTheme.label)}</text>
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

// EXACT APPROVED SVGs FROM avatar_frame_gallery.html v5
const EXPANSION_FRAME_ASSETS: Record<string, { mythical: boolean; ringClass: string; glossBg: string; glow: string; backSvg: string; frontSvg: string }> = {
  "frame-admin-order": {"mythical": true, "ringClass": "", "glossBg": "none", "glow": "0 0 22px rgba(255,23,68,0.45), 0 0 22px rgba(255,215,0,0.45)", "backSvg": "<svg class=\"frame-svg\" style=\"position:absolute;inset:-59%;width:218%;height:218%;pointer-events:none;overflow:visible;\" viewBox=\"0 0 300 300\" xmlns=\"http://www.w3.org/2000/svg\">\n            <defs>\n              <filter id=\"orderWarp\" x=\"-25%\" y=\"-25%\" width=\"150%\" height=\"150%\">\n                <feTurbulence type=\"fractalNoise\" baseFrequency=\"0.018 0.024\" numOctaves=\"2\" seed=\"7\" result=\"noise\">\n                  <animate attributeName=\"baseFrequency\" values=\"0.016 0.022;0.025 0.032;0.016 0.022\" dur=\"7.5s\" repeatCount=\"indefinite\" />\n                </feTurbulence>\n                <feDisplacementMap in=\"SourceGraphic\" in2=\"noise\" scale=\"11\" xChannelSelector=\"R\" yChannelSelector=\"G\" />\n              </filter>\n              <filter id=\"orderGlowRed\" x=\"-40%\" y=\"-40%\" width=\"180%\" height=\"180%\">\n                <feGaussianBlur stdDeviation=\"5.5\" result=\"b\" />\n                <feMerge><feMergeNode in=\"b\" /><feMergeNode in=\"SourceGraphic\" /></feMerge>\n              </filter>\n              <filter id=\"orderGlowGold\" x=\"-40%\" y=\"-40%\" width=\"180%\" height=\"180%\">\n                <feGaussianBlur stdDeviation=\"5\" result=\"b\" />\n                <feMerge><feMergeNode in=\"b\" /><feMergeNode in=\"SourceGraphic\" /></feMerge>\n              </filter>\n              <linearGradient id=\"demonWingGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#14040a\" />\n                <stop offset=\"55%\" stop-color=\"#4c0519\" />\n                <stop offset=\"100%\" stop-color=\"#ff1744\" />\n              </linearGradient>\n              <linearGradient id=\"angelWingGrad\" x1=\"1\" y1=\"0\" x2=\"0\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#ffffff\" />\n                <stop offset=\"48%\" stop-color=\"#fef3c7\" />\n                <stop offset=\"100%\" stop-color=\"#f59e0b\" />\n              </linearGradient>\n              <linearGradient id=\"splitAura\" x1=\"0\" y1=\"0.5\" x2=\"1\" y2=\"0.5\">\n                <stop offset=\"0%\" stop-color=\"#ff1744\" stop-opacity=\"0.88\" />\n                <stop offset=\"47%\" stop-color=\"#7f1d1d\" stop-opacity=\"0.45\" />\n                <stop offset=\"50%\" stop-color=\"#ffffff\" stop-opacity=\"0.95\" />\n                <stop offset=\"54%\" stop-color=\"#ffd700\" stop-opacity=\"0.72\" />\n                <stop offset=\"100%\" stop-color=\"#fef08a\" stop-opacity=\"0.9\" />\n              </linearGradient>\n              <linearGradient id=\"abyssStroke\" x1=\"0\" y1=\"0\" x2=\"0.5\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#ff4d6d\" />\n                <stop offset=\"50%\" stop-color=\"#990018\" />\n                <stop offset=\"100%\" stop-color=\"#090308\" />\n              </linearGradient>\n              <linearGradient id=\"angelStroke\" x1=\"0.5\" y1=\"0\" x2=\"1\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#ffffff\" />\n                <stop offset=\"45%\" stop-color=\"#ffd700\" />\n                <stop offset=\"100%\" stop-color=\"#d97706\" />\n              </linearGradient>\n            </defs>\n\n            <!-- Organic Liquid Distorted Split Aura -->\n            <g filter=\"url(#orderWarp)\" class=\"order-aura-warp\">\n              <circle cx=\"150\" cy=\"150\" r=\"88\" fill=\"none\" stroke=\"url(#splitAura)\" stroke-width=\"18\" opacity=\"0.55\" />\n              <circle cx=\"150\" cy=\"150\" r=\"76\" fill=\"none\" stroke=\"url(#splitAura)\" stroke-width=\"6\" opacity=\"0.85\" />\n            </g>\n\n            <!-- LEFT: Demon / Abyssal Wing -->\n            <g class=\"order-wing-left\" filter=\"url(#orderGlowRed)\">\n              <path d=\"M128,128 C98,108 66,86 30,90 C44,108 42,126 24,136 C48,142 54,158 38,176 C62,172 72,184 62,202 C86,192 104,190 124,174 Z\"\n                    fill=\"url(#demonWingGrad)\" stroke=\"#ff4d6d\" stroke-width=\"1.6\" />\n              <!-- Glowing Abyssal Veins -->\n              <path d=\"M122,136 C96,118 68,104 42,98 M118,150 C88,140 64,138 38,136 M118,162 C92,162 72,168 50,174\"\n                    fill=\"none\" stroke=\"#ff6b81\" stroke-width=\"1.4\" stroke-linecap=\"round\" opacity=\"0.9\" />\n              <!-- Secondary inner dark spike -->\n              <path d=\"M124,116 C108,88 86,68 62,62 C72,78 74,94 64,104 C88,106 106,116 122,130 Z\"\n                    fill=\"#16040b\" stroke=\"#ff1744\" stroke-width=\"1.3\" />\n            </g>\n\n            <!-- RIGHT: Angel / Seraphic Wing -->\n            <g class=\"order-wing-right\" filter=\"url(#orderGlowGold)\">\n              <path d=\"M172,128 C202,102 238,76 276,84 C264,100 248,112 228,118 C252,118 268,124 278,134 C256,142 236,146 216,146 C240,152 256,160 264,172 C240,176 218,172 198,164 C216,178 228,190 232,202 C208,198 188,186 174,170 Z\"\n                    fill=\"url(#angelWingGrad)\" stroke=\"#ffffff\" stroke-width=\"1.4\" />\n              <!-- Feather lines -->\n              <path d=\"M180,134 C210,114 238,100 262,94 M180,148 C212,138 240,134 264,132 M180,160 C208,160 232,166 252,172\"\n                    fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.4\" stroke-linecap=\"round\" />\n              <!-- Upper angelic pinion -->\n              <path d=\"M176,116 C192,86 216,66 244,58 C236,76 226,90 212,100 C200,110 188,118 176,128 Z\"\n                    fill=\"#fffbeb\" stroke=\"#ffd700\" stroke-width=\"1.4\" />\n            </g>\n\n            <!-- Subtle rotating sacred balance seal -->\n            <g class=\"order-spin-slow\" opacity=\"0.65\">\n              <circle cx=\"150\" cy=\"150\" r=\"98\" fill=\"none\" stroke=\"url(#splitAura)\" stroke-width=\"0.9\" stroke-dasharray=\"6 14 2 10\" />\n              <circle cx=\"150\" cy=\"150\" r=\"106\" fill=\"none\" stroke=\"#ffd700\" stroke-width=\"0.6\" stroke-dasharray=\"2 24\" />\n            </g>\n          </svg>", "frontSvg": "<svg class=\"frame-svg\" style=\"position:absolute;inset:-59%;width:218%;height:218%;pointer-events:none;overflow:visible;\" viewBox=\"0 0 300 300\" xmlns=\"http://www.w3.org/2000/svg\">\n            <!-- Left Half Ring: Fractured Obsidian & Crimson -->\n            <path d=\"M150,82 A68,68 0 0,0 150,218\" fill=\"none\" stroke=\"url(#abyssStroke)\" stroke-width=\"8\" stroke-linecap=\"round\" filter=\"url(#orderGlowRed)\" />\n            <path d=\"M150,86 A64,64 0 0,0 150,214\" fill=\"none\" stroke=\"#0b040a\" stroke-width=\"3.2\" />\n            <path d=\"M122,92 L114,79 L132,87 M84,150 L70,146 L84,158 M112,205 L100,218 L120,211\"\n                  fill=\"#12040a\" stroke=\"#ff4d6d\" stroke-width=\"1.3\" stroke-linejoin=\"round\" />\n\n            <!-- Right Half Ring: Celestial Ivory & Liquid Gold -->\n            <path d=\"M150,82 A68,68 0 0,1 150,218\" fill=\"none\" stroke=\"url(#angelStroke)\" stroke-width=\"8\" stroke-linecap=\"round\" filter=\"url(#orderGlowGold)\" />\n            <path d=\"M150,86 A64,64 0 0,1 150,214\" fill=\"none\" stroke=\"#fffef5\" stroke-width=\"2\" />\n            <!-- Sacred gold rays (non-repetitive sizes) -->\n            <path d=\"M178,90 L185,77 L170,86 M218,144 L232,144 L218,150 M186,208 L195,219 L178,213\"\n                  fill=\"#fef08a\" stroke=\"#f59e0b\" stroke-width=\"1\" />\n\n            <!-- Top Obsidian Demon Horn (Left) -->\n            <g class=\"order-horn\">\n              <path d=\"M134,84 C118,64 114,44 128,28 C126,48 134,62 144,82 Z\"\n                    fill=\"#12040a\" stroke=\"#ff1744\" stroke-width=\"1.6\" />\n              <path d=\"M136,80 C125,62 122,48 128,36\" fill=\"none\" stroke=\"#ff6b81\" stroke-width=\"1.1\" opacity=\"0.85\" />\n            </g>\n\n            <!-- Top Tilted Angel Halo (Right) -->\n            <g class=\"order-halo\" filter=\"url(#orderGlowGold)\">\n              <ellipse cx=\"178\" cy=\"64\" rx=\"28\" ry=\"8\" fill=\"none\" stroke=\"#ffd700\" stroke-width=\"3.6\" />\n              <ellipse cx=\"178\" cy=\"64\" rx=\"24\" ry=\"5.5\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.3\" />\n            </g>\n\n            <!-- Center Equilibrium Seam Diamonds -->\n            <g class=\"order-seam\">\n              <polygon points=\"150,68 156,82 150,96 144,82\" fill=\"#ffffff\" stroke=\"#ffd700\" stroke-width=\"1.2\" />\n              <polygon points=\"150,204 156,218 150,232 144,218\" fill=\"#180610\" stroke=\"#ff4d6d\" stroke-width=\"1.2\" />\n              <circle cx=\"150\" cy=\"82\" r=\"2.6\" fill=\"#ffd700\" />\n              <circle cx=\"150\" cy=\"218\" r=\"2.6\" fill=\"#ff1744\" />\n            </g>\n\n            <!-- Floating Crimson Embers (Left) -->\n            <circle class=\"order-ember-1\" cx=\"96\" cy=\"186\" r=\"2.8\" fill=\"#ff4d6d\" />\n            <circle class=\"order-ember-2\" cx=\"82\" cy=\"138\" r=\"2.1\" fill=\"#ff1744\" />\n            <!-- Floating Golden Light Motes (Right) -->\n            <circle class=\"order-mote-1\" cx=\"206\" cy=\"182\" r=\"2.6\" fill=\"#fffbeb\" />\n            <circle class=\"order-mote-2\" cx=\"222\" cy=\"136\" r=\"2.2\" fill=\"#ffd700\" />\n          </svg>"},
  "frame-admin-singularity": {"mythical": true, "ringClass": "", "glossBg": "none", "glow": "0 0 24px rgba(56,189,248,0.5), 0 0 22px rgba(168,85,247,0.45)", "backSvg": "<svg class=\"frame-svg\" style=\"position:absolute;inset:-59%;width:218%;height:218%;pointer-events:none;overflow:visible;\" viewBox=\"0 0 300 300\" xmlns=\"http://www.w3.org/2000/svg\">\n            <defs>\n              <filter id=\"singWarp\" x=\"-30%\" y=\"-30%\" width=\"160%\" height=\"160%\">\n                <feTurbulence type=\"fractalNoise\" baseFrequency=\"0.015 0.02\" numOctaves=\"2\" seed=\"19\">\n                  <animate attributeName=\"baseFrequency\" values=\"0.014 0.019;0.023 0.029;0.014 0.019\" dur=\"8.2s\" repeatCount=\"indefinite\" />\n                </feTurbulence>\n                <feDisplacementMap in=\"SourceGraphic\" scale=\"13\" />\n              </filter>\n              <filter id=\"singGlow\" x=\"-40%\" y=\"-40%\" width=\"180%\" height=\"180%\">\n                <feGaussianBlur stdDeviation=\"5\" result=\"b\" />\n                <feMerge><feMergeNode in=\"b\" /><feMergeNode in=\"SourceGraphic\" /></feMerge>\n              </filter>\n              <linearGradient id=\"accretionGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0.4\">\n                <stop offset=\"0%\" stop-color=\"#38bdf8\" />\n                <stop offset=\"35%\" stop-color=\"#e0f2fe\" />\n                <stop offset=\"65%\" stop-color=\"#a855f7\" />\n                <stop offset=\"100%\" stop-color=\"#fb7185\" />\n              </linearGradient>\n              <linearGradient id=\"eventRim\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#7dd3fc\" />\n                <stop offset=\"48%\" stop-color=\"#ffffff\" />\n                <stop offset=\"100%\" stop-color=\"#c084fc\" />\n              </linearGradient>\n            </defs>\n\n            <!-- Warped Event Horizon Lensing Halo -->\n            <g filter=\"url(#singWarp)\" class=\"sing-lens-warp\">\n              <circle cx=\"150\" cy=\"150\" r=\"82\" fill=\"none\" stroke=\"url(#accretionGrad)\" stroke-width=\"14\" opacity=\"0.52\" />\n              <circle cx=\"150\" cy=\"150\" r=\"96\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\" stroke-dasharray=\"28 18 6 22\" opacity=\"0.65\" />\n            </g>\n\n            <!-- Rear Tilted Accretion Disk Arc -->\n            <g class=\"sing-disk-spin\" filter=\"url(#singGlow)\">\n              <path d=\"M26,150 A124,38 0 0,1 274,150\" fill=\"none\" stroke=\"url(#accretionGrad)\" stroke-width=\"11\" stroke-linecap=\"round\" opacity=\"0.88\" />\n              <path d=\"M40,150 A110,30 0 0,1 260,150\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.2\" opacity=\"0.8\" />\n            </g>\n\n            <!-- Outer Asymmetric Astrolabe -->\n            <g class=\"sing-orrery-ccw\" opacity=\"0.72\">\n              <circle cx=\"150\" cy=\"150\" r=\"110\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"0.9\" stroke-dasharray=\"3 18 14 12\" />\n              <polygon points=\"150,28 156,42 150,48 144,42\" fill=\"#7dd3fc\" />\n              <circle cx=\"256\" cy=\"182\" r=\"4\" fill=\"#fde68a\" />\n              <circle cx=\"52\" cy=\"112\" r=\"3\" fill=\"#c084fc\" />\n            </g>\n          </svg>", "frontSvg": "<svg class=\"frame-svg\" style=\"position:absolute;inset:-59%;width:218%;height:218%;pointer-events:none;overflow:visible;\" viewBox=\"0 0 300 300\" xmlns=\"http://www.w3.org/2000/svg\">\n            <!-- Core Photon Ring -->\n            <circle cx=\"150\" cy=\"150\" r=\"68\" fill=\"none\" stroke=\"url(#eventRim)\" stroke-width=\"5.5\" filter=\"url(#singGlow)\" />\n            <circle cx=\"150\" cy=\"150\" r=\"63\" fill=\"none\" stroke=\"#030014\" stroke-width=\"2.8\" />\n\n            <!-- Front Sweeping Accretion Disk Arc (passes IN FRONT of avatar!) -->\n            <g class=\"sing-disk-spin\" filter=\"url(#singGlow)\">\n              <path d=\"M274,150 A124,38 0 0,1 26,150\" fill=\"none\" stroke=\"url(#accretionGrad)\" stroke-width=\"9\" stroke-linecap=\"round\" opacity=\"0.95\" />\n              <path d=\"M258,150 A108,29 0 0,1 42,150\" fill=\"none\" stroke=\"#e0f2fe\" stroke-width=\"2.2\" stroke-dasharray=\"48 16 14 20\" />\n            </g>\n\n            <!-- Counter-rotating Precision Geometric Arcs -->\n            <g class=\"sing-orrery-cw\">\n              <path d=\"M150,58 A92,92 0 0,1 232,108\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.8\" stroke-linecap=\"round\" />\n              <path d=\"M68,192 A92,92 0 0,1 150,242\" fill=\"none\" stroke=\"#fb7185\" stroke-width=\"1.8\" stroke-linecap=\"round\" />\n              <polygon points=\"232,108 242,102 238,113\" fill=\"#e0f2fe\" />\n              <circle cx=\"150\" cy=\"58\" r=\"3.4\" fill=\"#ffffff\" />\n            </g>\n\n            <!-- Subtle Lensing Star Flare -->\n            <g class=\"sing-flare\" filter=\"url(#singGlow)\">\n              <path d=\"M88,88 L92,100 L104,104 L92,108 L88,120 L84,108 L72,104 L84,100 Z\" fill=\"#ffffff\" opacity=\"0.92\" />\n              <path d=\"M214,196 L216.5,204 L224.5,206.5 L216.5,209 L214,217 L211.5,209 L203.5,206.5 L211.5,204 Z\" fill=\"#fde68a\" opacity=\"0.88\" />\n            </g>\n          </svg>"},
  "frame-admin-kronos": {"mythical": true, "ringClass": "", "glossBg": "none", "glow": "0 0 24px rgba(16,185,129,0.48), 0 0 22px rgba(234,179,8,0.48)", "backSvg": "<svg class=\"frame-svg\" style=\"position:absolute;inset:-59%;width:218%;height:218%;pointer-events:none;overflow:visible;\" viewBox=\"0 0 300 300\" xmlns=\"http://www.w3.org/2000/svg\">\n            <defs>\n              <filter id=\"kronWarp\" x=\"-25%\" y=\"-25%\" width=\"150%\" height=\"150%\">\n                <feTurbulence type=\"fractalNoise\" baseFrequency=\"0.014 0.018\" numOctaves=\"2\" seed=\"31\">\n                  <animate attributeName=\"baseFrequency\" values=\"0.012 0.016;0.02 0.026;0.012 0.016\" dur=\"9s\" repeatCount=\"indefinite\" />\n                </feTurbulence>\n                <feDisplacementMap in=\"SourceGraphic\" scale=\"8\" />\n              </filter>\n              <filter id=\"kronGlowGold\" x=\"-35%\" y=\"-35%\" width=\"170%\" height=\"170%\">\n                <feGaussianBlur stdDeviation=\"4.5\" result=\"b\" />\n                <feMerge><feMergeNode in=\"b\" /><feMergeNode in=\"SourceGraphic\" /></feMerge>\n              </filter>\n              <linearGradient id=\"gold24k\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#fef9c3\" />\n                <stop offset=\"32%\" stop-color=\"#eab308\" />\n                <stop offset=\"68%\" stop-color=\"#b45309\" />\n                <stop offset=\"100%\" stop-color=\"#fde047\" />\n              </linearGradient>\n              <linearGradient id=\"jadeGrad\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n                <stop offset=\"0%\" stop-color=\"#6ee7b7\" />\n                <stop offset=\"45%\" stop-color=\"#059669\" />\n                <stop offset=\"100%\" stop-color=\"#022c22\" />\n              </linearGradient>\n              <linearGradient id=\"kronSheen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\">\n                <stop offset=\"0%\" stop-color=\"#eab308\" stop-opacity=\"0\" />\n                <stop offset=\"48%\" stop-color=\"#ffffff\" stop-opacity=\"0.95\" />\n                <stop offset=\"56%\" stop-color=\"#fef08a\" stop-opacity=\"0.6\" />\n                <stop offset=\"100%\" stop-color=\"#eab308\" stop-opacity=\"0\" />\n              </linearGradient>\n            </defs>\n\n            <!-- Soft Organic Emerald Aura -->\n            <g filter=\"url(#kronWarp)\">\n              <circle cx=\"150\" cy=\"150\" r=\"84\" fill=\"none\" stroke=\"url(#jadeGrad)\" stroke-width=\"15\" opacity=\"0.52\" />\n            </g>\n\n            <!-- Counter-rotating Horological Outer Compass -->\n            <g class=\"kron-gear-cw\" opacity=\"0.82\">\n              <circle cx=\"150\" cy=\"150\" r=\"102\" fill=\"none\" stroke=\"url(#gold24k)\" stroke-width=\"1.2\" stroke-dasharray=\"14 8 2 8\" />\n              <circle cx=\"150\" cy=\"150\" r=\"93\" fill=\"none\" stroke=\"#34d399\" stroke-width=\"0.9\" stroke-dasharray=\"3 11\" />\n            </g>\n            <g class=\"kron-gear-ccw\" opacity=\"0.9\">\n              <polygon points=\"150,40 162,56 150,62 138,56\" fill=\"url(#gold24k)\" />\n              <polygon points=\"260,150 244,162 238,150 244,138\" fill=\"#10b981\" stroke=\"#fde047\" stroke-width=\"0.9\" />\n              <polygon points=\"40,150 56,162 62,150 56,138\" fill=\"#10b981\" stroke=\"#fde047\" stroke-width=\"0.9\" />\n              <polygon points=\"150,260 162,244 150,238 138,244\" fill=\"url(#gold24k)\" />\n            </g>\n          </svg>", "frontSvg": "<svg class=\"frame-svg\" style=\"position:absolute;inset:-59%;width:218%;height:218%;pointer-events:none;overflow:visible;\" viewBox=\"0 0 300 300\" xmlns=\"http://www.w3.org/2000/svg\">\n            <!-- Beveled Main Ring -->\n            <circle cx=\"150\" cy=\"150\" r=\"69\" fill=\"none\" stroke=\"url(#gold24k)\" stroke-width=\"7.5\" filter=\"url(#kronGlowGold)\" />\n            <circle cx=\"150\" cy=\"150\" r=\"63.5\" fill=\"none\" stroke=\"#022c22\" stroke-width=\"3\" />\n            <circle cx=\"150\" cy=\"150\" r=\"74\" fill=\"none\" stroke=\"#34d399\" stroke-width=\"1.2\" stroke-dasharray=\"22 10 4 10\" />\n\n            <!-- Sweeping Liquid Gold Sheen Arc -->\n            <g class=\"kron-sheen\">\n              <path d=\"M150,81 A69,69 0 0,1 217,132\" fill=\"none\" stroke=\"url(#kronSheen)\" stroke-width=\"8\" stroke-linecap=\"round\" />\n            </g>\n\n            <!-- Floating Imperial Crown -->\n            <g class=\"kron-crown\" filter=\"url(#kronGlowGold)\">\n              <path d=\"M112,80 L120,44 L138,62 L150,28 L162,62 L180,44 L188,80 Z\"\n                    fill=\"url(#gold24k)\" stroke=\"#fffbeb\" stroke-width=\"1.2\" stroke-linejoin=\"round\" />\n              <rect x=\"112\" y=\"76\" width=\"76\" height=\"8\" rx=\"3\" fill=\"#b45309\" stroke=\"#fde047\" stroke-width=\"1\" />\n              <!-- Emerald Core Gemstone -->\n              <polygon class=\"kron-gem\" points=\"150,48 158,62 150,74 142,62\" fill=\"url(#jadeGrad)\" stroke=\"#fef9c3\" stroke-width=\"1.2\" />\n              <circle cx=\"120\" cy=\"42\" r=\"3\" fill=\"#fef9c3\" />\n              <circle cx=\"180\" cy=\"42\" r=\"3\" fill=\"#fef9c3\" />\n            </g>\n\n            <!-- Lower Sculpted Sovereign Counterweight -->\n            <g class=\"kron-lower\" filter=\"url(#kronGlowGold)\">\n              <path d=\"M126,216 L150,248 L174,216 L158,224 L150,214 L142,224 Z\"\n                    fill=\"url(#gold24k)\" stroke=\"#fffbeb\" stroke-width=\"1\" stroke-linejoin=\"round\" />\n              <polygon class=\"kron-gem\" points=\"150,221 155,230 150,238 145,230\" fill=\"#10b981\" stroke=\"#fef9c3\" stroke-width=\"1\" />\n            </g>\n          </svg>"},

  "frame-jade-resonance": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#064e3b,#34d399,#d1fae5,#10b981,#064e3b)",
    "glow": "#34d399",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <linearGradient id=\"jd1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#ecfdf5\"/><stop offset=\"45%\" stop-color=\"#10b981\"/><stop offset=\"100%\" stop-color=\"#064e3b\"/></linearGradient>\n        <filter id=\"g-jd\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.5\" flood-color=\"#34d399\"/></filter>\n      </defs>\n      <g filter=\"url(#g-jd)\">\n        <g class=\"bob-slow\">\n          <polygon points=\"60,-6 70,12 60,22 50,12\" fill=\"url(#jd1)\" stroke=\"#a7f3d0\" stroke-width=\"1\"/>\n          <polygon points=\"41,4 48,17 40,24 34,15\" fill=\"#10b981\"/>\n          <polygon points=\"79,4 86,15 80,24 72,17\" fill=\"#34d399\"/>\n        </g>\n        <g class=\"bob-med\" style=\"animation-delay:-0.8s\">\n          <polygon points=\"8,42 18,30 22,48 12,56\" fill=\"url(#jd1)\"/>\n          <polygon points=\"112,42 102,30 98,48 108,56\" fill=\"url(#jd1)\"/>\n        </g>\n        <g class=\"bob-slow\" style=\"animation-delay:-1.5s\">\n          <polygon points=\"18,98 28,88 34,104 20,108\" fill=\"#34d399\"/>\n          <polygon points=\"102,98 92,88 86,104 100,108\" fill=\"#059669\"/>\n        </g>\n      </g>\n      <circle cx=\"24\" cy=\"60\" r=\"2.6\" fill=\"#d1fae5\" class=\"rise-1\"/>\n      <circle cx=\"96\" cy=\"58\" r=\"2.4\" fill=\"#6ee7b7\" class=\"rise-2\"/>\n    </svg>"
  },
  "frame-cobalt-pulse": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#1e3a8a,#38bdf8,#e0f2fe,#2563eb,#1e3a8a)",
    "glow": "#38bdf8",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <filter id=\"g-cb\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.5\" flood-color=\"#38bdf8\"/></filter>\n      </defs>\n      <g filter=\"url(#g-cb)\">\n        <polyline points=\"20,18 6,34 17,40 4,58 16,60 8,82\" fill=\"none\" stroke=\"#e0f2fe\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n          <animate attributeName=\"opacity\" values=\"0.15;1;0.2;1;0.1;0.9;0.15\" dur=\"1.1s\" repeatCount=\"indefinite\"/>\n        </polyline>\n        <polyline points=\"100,18 114,34 103,40 116,58 104,60 112,82\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n          <animate attributeName=\"opacity\" values=\"1;0.1;0.95;0.2;1;0.15;1\" dur=\"0.95s\" repeatCount=\"indefinite\"/>\n        </polyline>\n        <polyline points=\"36,12 46,0 53,11 60,-4 67,11 74,0 84,12\" fill=\"none\" stroke=\"#bae6fd\" stroke-width=\"2.6\" stroke-linejoin=\"round\">\n          <animate attributeName=\"opacity\" values=\"0.3;1;0.2;1;0.3\" dur=\"1.3s\" repeatCount=\"indefinite\"/>\n        </polyline>\n      </g>\n      <g class=\"spin-fast\">\n        <circle cx=\"60\" cy=\"4\" r=\"3.6\" fill=\"#e0f2fe\"/>\n        <circle cx=\"60\" cy=\"116\" r=\"3.2\" fill=\"#38bdf8\"/>\n      </g>\n    </svg>"
  },
  "frame-chrono-dial": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#1e293b,#cbd5e1,#fef08a,#475569,#1e293b)",
    "glow": "#cbd5e1",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <filter id=\"g-ch\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"2.5\" flood-color=\"#fef08a\" flood-opacity=\"0.7\"/></filter>\n      </defs>\n      <g filter=\"url(#g-ch)\">\n        <!-- Outer rotating toothed gear ring -->\n        <g class=\"spin-slow\">\n          <circle cx=\"60\" cy=\"60\" r=\"54\" fill=\"none\" stroke=\"#94a3b8\" stroke-width=\"7\" stroke-dasharray=\"7 7\"/>\n          <circle cx=\"60\" cy=\"60\" r=\"50\" fill=\"none\" stroke=\"#e2e8f0\" stroke-width=\"1.5\"/>\n        </g>\n        <!-- Corner mini spinning gear -->\n        <g transform=\"translate(100,22)\"><g class=\"spin-rev-fast\">\n          <circle r=\"10\" fill=\"#1e293b\" stroke=\"#fbbf24\" stroke-width=\"2.5\"/>\n          <circle r=\"13\" fill=\"none\" stroke=\"#fde047\" stroke-width=\"3.5\" stroke-dasharray=\"4 4\"/>\n          <circle r=\"3\" fill=\"#fef08a\"/>\n        </g></g>\n        <!-- Sweeping golden clock hand marker -->\n        <g class=\"spin-med\">\n          <polygon points=\"60,-3 65,12 60,9 55,12\" fill=\"#fde047\"/>\n        </g>\n      </g>\n    </svg>"
  },
  "frame-tidal-glass": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#164e63,#22d3ee,#ecfeff,#06b6d4,#164e63)",
    "glow": "#22d3ee",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <linearGradient id=\"td1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#ecfeff\"/><stop offset=\"50%\" stop-color=\"#06b6d4\"/><stop offset=\"100%\" stop-color=\"#155e75\"/></linearGradient>\n        <filter id=\"g-td\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.2\" flood-color=\"#22d3ee\"/></filter>\n      </defs>\n      <g filter=\"url(#g-td)\">\n        <g class=\"spin-slow\">\n          <path d=\"M16 42 C4 18 26 2 52 8 C36 14 28 24 30 34 C42 22 56 16 68 12 C42 0 16 4 6 24 C0 38 6 54 16 62 Z\" fill=\"url(#td1)\"/>\n          <path d=\"M104 78 C116 102 94 118 68 112 C84 106 92 96 90 86 C78 98 64 104 52 108 C78 120 104 116 114 96 C120 82 114 66 104 58 Z\" fill=\"url(#td1)\"/>\n        </g>\n      </g>\n      <circle cx=\"22\" cy=\"84\" r=\"3.4\" fill=\"#ecfeff\" opacity=\"0.9\" class=\"rise-1\"/>\n      <circle cx=\"96\" cy=\"80\" r=\"2.8\" fill=\"#a5f3fc\" class=\"rise-2\"/>\n      <circle cx=\"60\" cy=\"96\" r=\"2.6\" fill=\"#67e8f9\" class=\"rise-3\"/>\n    </svg>"
  },
  "frame-obsidian-pendulum": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#0f172a,#f59e0b,#334155,#b45309,#0f172a)",
    "glow": "#f59e0b",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <filter id=\"g-ob\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3\" flood-color=\"#f59e0b\"/></filter>\n      </defs>\n      <g filter=\"url(#g-ob)\">\n        <polygon points=\"16,32 0,12 6,54 18,62\" fill=\"#0f172a\" stroke=\"#f59e0b\" stroke-width=\"1.3\"/>\n        <polygon points=\"104,32 120,12 114,54 102,62\" fill=\"#0f172a\" stroke=\"#f59e0b\" stroke-width=\"1.3\"/>\n        <polygon points=\"60,-4 68,12 60,18 52,12\" fill=\"#1e293b\" stroke=\"#fde68a\" stroke-width=\"1.2\"/>\n        <!-- Real swinging clock pendulum underneath -->\n        <g class=\"pendulum-swing\">\n          <line x1=\"60\" y1=\"98\" x2=\"60\" y2=\"115\" stroke=\"#fbbf24\" stroke-width=\"2.5\"/>\n          <polygon points=\"60,109 68,117 60,125 52,117\" fill=\"#d97706\" stroke=\"#fef08a\" stroke-width=\"1.2\"/>\n        </g>\n      </g>\n      <circle cx=\"24\" cy=\"70\" r=\"2.2\" fill=\"#fbbf24\" class=\"rise-1\"/>\n      <circle cx=\"96\" cy=\"72\" r=\"2.2\" fill=\"#fde68a\" class=\"rise-2\"/>\n    </svg>"
  },
  "frame-magnetic-flux": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#0f766e,#99f6e4,#64748b,#14b8a6,#0f766e)",
    "glow": "#2dd4bf",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <filter id=\"g-mg\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.2\" flood-color=\"#2dd4bf\"/></filter>\n      </defs>\n      <g filter=\"url(#g-mg)\">\n        <path d=\"M12 40 C-2 40 -2 80 12 80\" fill=\"none\" stroke=\"#94a3b8\" stroke-width=\"6\" stroke-linecap=\"round\"/>\n        <path d=\"M108 40 C122 40 122 80 108 80\" fill=\"none\" stroke=\"#2dd4bf\" stroke-width=\"6\" stroke-linecap=\"round\"/>\n        <!-- Traveling dash energy waves -->\n        <path d=\"M14 34 C38 -2 82 -2 106 34\" fill=\"none\" stroke=\"#5eead4\" stroke-width=\"2.4\" stroke-dasharray=\"12 8\" class=\"dash-flow\"/>\n        <path d=\"M14 86 C38 122 82 122 106 86\" fill=\"none\" stroke=\"#cbd5e1\" stroke-width=\"2.4\" stroke-dasharray=\"12 8\" class=\"dash-flow-rev\"/>\n      </g>\n      <g class=\"spin-med\">\n        <circle cx=\"60\" cy=\"4\" r=\"3.4\" fill=\"#99f6e4\"/>\n        <circle cx=\"60\" cy=\"116\" r=\"3.4\" fill=\"#e2e8f0\"/>\n      </g>\n    </svg>"
  },
  "frame-deepfield-atlas": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#0f172a,#38bdf8,#e0f2fe,#1e40af,#0f172a)",
    "glow": "#60a5fa",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <filter id=\"g-df\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.2\" flood-color=\"#60a5fa\"/></filter>\n      </defs>\n      <g filter=\"url(#g-df)\">\n        <!-- Tilted Saturn-like luminous orbit ring -->\n        <g transform=\"rotate(-22 60 60)\">\n          <ellipse cx=\"60\" cy=\"60\" rx=\"60\" ry=\"18\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.6\" stroke-dasharray=\"28 8\"/>\n        </g>\n        <!-- Orbiting glowing moon -->\n        <g class=\"spin-med\">\n          <circle cx=\"110\" cy=\"36\" r=\"5\" fill=\"#e0f2fe\"/>\n          <circle cx=\"110\" cy=\"36\" r=\"8\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1\" opacity=\"0.6\"/>\n        </g>\n        <path d=\"M18 12 L20 20 L28 22 L20 24 L18 32 L16 24 L8 22 L16 20 Z\" fill=\"#e0f2fe\" class=\"twinkle\"/>\n        <path d=\"M98 92 L100 98 L106 100 L100 102 L98 108 L96 102 L90 100 L96 98 Z\" fill=\"#93c5fd\" class=\"twinkle\" style=\"animation-delay:-0.9s\"/>\n      </g>\n    </svg>"
  },
  "frame-ember-sigil": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#450a0a,#f97316,#fef08a,#ea580c,#450a0a)",
    "glow": "#fb923c",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <filter id=\"g-em\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.8\" flood-color=\"#f97316\"/></filter>\n      </defs>\n      <g filter=\"url(#g-em)\">\n        <!-- Active dancing fire tongues like Purple Flame -->\n        <path d=\"M60 -6 C48 12 42 18 48 30 C54 22 60 22 66 30 C72 18 68 12 60 -6 Z\" fill=\"#f97316\">\n          <animate attributeName=\"d\" dur=\"0.65s\" repeatCount=\"indefinite\" values=\"M60 -6 C48 12 42 18 48 30 C54 22 60 22 66 30 C72 18 68 12 60 -6 Z;M54 -10 C45 10 44 18 49 30 C56 20 62 24 67 30 C72 14 64 8 54 -10 Z;M66 -8 C50 12 44 18 48 30 C55 24 61 20 66 30 C74 16 70 10 66 -8 Z;M60 -6 C48 12 42 18 48 30 C54 22 60 22 66 30 C72 18 68 12 60 -6 Z\"/>\n        </path>\n        <path d=\"M60 2 C53 14 50 18 54 26 C57 22 63 22 66 26 C70 18 67 14 60 2 Z\" fill=\"#fef08a\"/>\n        <path d=\"M22 96 C6 76 10 56 18 46 C22 64 28 76 34 86 Z\" fill=\"#ea580c\">\n          <animate attributeName=\"d\" dur=\"0.8s\" repeatCount=\"indefinite\" values=\"M22 96 C6 76 10 56 18 46 C22 64 28 76 34 86 Z;M22 96 C2 70 8 48 16 38 C22 60 28 74 34 86 Z;M22 96 C6 76 10 56 18 46 C22 64 28 76 34 86 Z\"/>\n        </path>\n        <path d=\"M98 96 C114 76 110 56 102 46 C98 64 92 76 86 86 Z\" fill=\"#fb923c\">\n          <animate attributeName=\"d\" dur=\"0.75s\" begin=\"-0.3s\" repeatCount=\"indefinite\" values=\"M98 96 C114 76 110 56 102 46 C98 64 92 76 86 86 Z;M98 96 C118 70 112 48 104 38 C98 60 92 74 86 86 Z;M98 96 C114 76 110 56 102 46 C98 64 92 76 86 86 Z\"/>\n        </path>\n      </g>\n      <circle cx=\"28\" cy=\"60\" r=\"2.8\" fill=\"#fef08a\" class=\"rise-1\"/>\n      <circle cx=\"92\" cy=\"56\" r=\"2.6\" fill=\"#fdba74\" class=\"rise-2\"/>\n      <circle cx=\"60\" cy=\"18\" r=\"2.4\" fill=\"#fb923c\" class=\"rise-3\"/>\n    </svg>"
  },
  "frame-verdant-circuit": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#052e16,#4ade80,#dcfce7,#16a34a,#052e16)",
    "glow": "#4ade80",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <filter id=\"g-vc\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.2\" flood-color=\"#4ade80\"/></filter>\n      </defs>\n      <g filter=\"url(#g-vc)\" fill=\"none\" stroke=\"#4ade80\" stroke-width=\"2.4\" stroke-linecap=\"round\">\n        <path d=\"M18 32 L6 20 L6 8\" stroke-dasharray=\"10 6\" class=\"dash-flow\"/>\n        <path d=\"M102 32 L114 20 L114 8\" stroke-dasharray=\"10 6\" class=\"dash-flow\"/>\n        <path d=\"M16 80 L4 92 L4 106\" stroke-dasharray=\"10 6\" class=\"dash-flow-rev\"/>\n        <path d=\"M104 80 L116 92 L116 106\" stroke-dasharray=\"10 6\" class=\"dash-flow-rev\"/>\n      </g>\n      <g class=\"bob-med\">\n        <circle cx=\"6\" cy=\"8\" r=\"4\" fill=\"#dcfce7\"/>\n        <circle cx=\"114\" cy=\"8\" r=\"4\" fill=\"#4ade80\"/>\n        <circle cx=\"4\" cy=\"106\" r=\"4\" fill=\"#86efac\"/>\n        <circle cx=\"116\" cy=\"106\" r=\"4\" fill=\"#4ade80\"/>\n      </g>\n    </svg>"
  },
  "frame-aurora-meridian": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#06b6d4,#a78bfa,#2dd4bf,#f0abfc,#06b6d4)",
    "glow": "#67e8f9",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <linearGradient id=\"au1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#22d3ee\"/><stop offset=\"50%\" stop-color=\"#c084fc\"/><stop offset=\"100%\" stop-color=\"#2dd4bf\"/></linearGradient>\n        <filter id=\"g-au\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"4\" flood-color=\"#67e8f9\"/></filter>\n      </defs>\n      <g filter=\"url(#g-au)\">\n        <g class=\"bob-slow\">\n          <path d=\"M4 42 C24 -6 52 14 68 0 C86 -12 110 16 116 44 C100 20 82 16 66 20 C46 28 24 14 4 42 Z\" fill=\"url(#au1)\" opacity=\"0.92\">\n            <animate attributeName=\"d\" dur=\"3.4s\" repeatCount=\"indefinite\" values=\"M4 42 C24 -6 52 14 68 0 C86 -12 110 16 116 44 C100 20 82 16 66 20 C46 28 24 14 4 42 Z;M4 38 C28 10 50 -10 68 10 C88 -4 110 22 116 46 C98 20 80 24 66 16 C46 14 24 26 4 38 Z;M4 42 C24 -6 52 14 68 0 C86 -12 110 16 116 44 C100 20 82 16 66 20 C46 28 24 14 4 42 Z\"/>\n          </path>\n        </g>\n        <path d=\"M12 88 C30 120 90 120 108 88 C90 108 30 108 12 88 Z\" fill=\"url(#au1)\" opacity=\"0.82\"/>\n      </g>\n      <circle cx=\"34\" cy=\"8\" r=\"2.2\" fill=\"#fff\" class=\"twinkle\"/>\n      <circle cx=\"88\" cy=\"10\" r=\"2.4\" fill=\"#e0e7ff\" class=\"twinkle\" style=\"animation-delay:-0.8s\"/>\n    </svg>"
  },
  "frame-mosaic-current": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#4f46e5,#f472b6,#22d3ee,#fbbf24,#4f46e5)",
    "glow": "#a78bfa",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <filter id=\"g-ms\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3\" flood-color=\"#a78bfa\"/></filter>\n      </defs>\n      <g filter=\"url(#g-ms)\" class=\"spin-med\">\n        <polygon points=\"60,-4 70,10 60,18 50,10\" fill=\"#818cf8\"/>\n        <polygon points=\"108,22 120,26 108,40 100,32\" fill=\"#f472b6\"/>\n        <polygon points=\"122,68 108,78 102,64 112,56\" fill=\"#22d3ee\"/>\n        <polygon points=\"90,114 102,104 86,98 80,108\" fill=\"#a78bfa\"/>\n        <polygon points=\"30,114 18,104 34,98 40,108\" fill=\"#34d399\"/>\n        <polygon points=\"-2,68 12,58 18,72 8,80\" fill=\"#fbbf24\"/>\n        <polygon points=\"12,22 0,26 12,40 20,32\" fill=\"#38bdf8\"/>\n      </g>\n    </svg>"
  },
  "frame-pearlshift": {
    "mythical": false,
    "ringClass": "",
    "glossBg": "conic-gradient(#e2e8f0,#c4b5fd,#a5f3fc,#ffffff,#e2e8f0)",
    "glow": "#ddd6fe",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"frame-svg\">\n      <defs>\n        <linearGradient id=\"pr1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#ffffff\"/><stop offset=\"50%\" stop-color=\"#ddd6fe\"/><stop offset=\"100%\" stop-color=\"#a5f3fc\"/></linearGradient>\n        <filter id=\"g-pr\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.4\" flood-color=\"#e9d5ff\"/></filter>\n      </defs>\n      <g filter=\"url(#g-pr)\">\n        <g class=\"bob-slow\">\n          <path d=\"M18 30 C-2 26 -4 56 14 70 C2 78 12 100 30 98 C20 82 16 60 18 30 Z\" fill=\"url(#pr1)\"/>\n          <path d=\"M102 30 C122 26 124 56 106 70 C118 78 108 100 90 98 C100 82 104 60 102 30 Z\" fill=\"url(#pr1)\"/>\n        </g>\n        <!-- Levitating luminous pearl -->\n        <g class=\"bob-med\">\n          <circle cx=\"60\" cy=\"6\" r=\"7\" fill=\"url(#pr1)\"/>\n          <circle cx=\"57.5\" cy=\"3.5\" r=\"2.2\" fill=\"#ffffff\"/>\n        </g>\n      </g>\n    </svg>"
  },
  "frame-infinite-loom": {
    "mythical": true,
    "ringClass": "fx-silk-ring",
    "glossBg": "conic-gradient(#fde68a,#f0abfc,#ffffff,#c084fc,#fde68a)",
    "glow": "#f0abfc",
    "backSvg": "<svg viewBox=\"0 0 140 140\" class=\"mythic-back-svg\">\n            <defs>\n              <linearGradient id=\"slk1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fff\"/><stop offset=\"45%\" stop-color=\"#e879f9\"/><stop offset=\"100%\" stop-color=\"#fde68a\"/></linearGradient>\n              <filter id=\"slk-g\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"4\" flood-color=\"#f0abfc\"/></filter>\n            </defs>\n            <g filter=\"url(#slk-g)\" class=\"silk-f\">\n              <path d=\"M18 32 C-12 20 8 -8 42 18 C28 24 24 32 30 42 Z\" fill=\"url(#slk1)\" opacity=\"0.92\"/>\n              <path d=\"M122 108 C152 120 132 148 98 122 C112 116 116 108 110 98 Z\" fill=\"url(#slk1)\" opacity=\"0.92\"/>\n              <path d=\"M108 26 C134 2 146 32 118 52 C116 40 112 32 108 26 Z\" fill=\"#c084fc\" opacity=\"0.78\"/>\n            </g>\n          </svg>",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"mythic-front-svg\">\n            <defs>\n              <filter id=\"slk-fg\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.2\" flood-color=\"#fde047\"/></filter>\n            </defs>\n            <g filter=\"url(#slk-fg)\">\n              <path d=\"M40 10 C48 -8 60 6 60 14 C60 6 72 -8 80 10 C74 18 66 20 60 16 C54 20 46 18 40 10 Z\" fill=\"#fef08a\">\n                <animate attributeName=\"d\" dur=\"2.2s\" repeatCount=\"indefinite\" values=\"M40 10 C48 -8 60 6 60 14 C60 6 72 -8 80 10 C74 18 66 20 60 16 C54 20 46 18 40 10 Z;M36 6 C46 -12 60 8 60 14 C60 8 74 -12 84 6 C76 18 66 20 60 16 C54 20 44 18 36 6 Z;M40 10 C48 -8 60 6 60 14 C60 6 72 -8 80 10 C74 18 66 20 60 16 C54 20 46 18 40 10 Z\"/>\n              </path>\n              <path d=\"M8 78 C2 100 18 112 36 106 C24 102 18 92 18 82 Z\" fill=\"#f5d0fe\" class=\"bob-med\"/>\n              <path d=\"M112 42 C118 20 102 8 84 14 C96 18 102 28 102 38 Z\" fill=\"#fde68a\" class=\"bob-slow\"/>\n            </g>\n            <circle cx=\"16\" cy=\"48\" r=\"2.6\" fill=\"#fff\" class=\"rise-1\"/>\n            <circle cx=\"104\" cy=\"72\" r=\"2.8\" fill=\"#fde047\" class=\"rise-2\"/>\n          </svg>"
  },
  "frame-abyssal-resonance": {
    "mythical": true,
    "ringClass": "fx-abyss-ring",
    "glossBg": "conic-gradient(#082f49,#22d3ee,#ecfeff,#4f46e5,#06b6d4,#082f49)",
    "glow": "#22d3ee",
    "backSvg": "<svg viewBox=\"0 0 140 140\" class=\"mythic-back-svg\">\n            <circle cx=\"70\" cy=\"70\" r=\"46\" fill=\"none\" stroke=\"#22d3ee\" stroke-width=\"2.4\" class=\"sonar sonar-1\"/>\n            <circle cx=\"70\" cy=\"70\" r=\"46\" fill=\"none\" stroke=\"#818cf8\" stroke-width=\"1.6\" class=\"sonar sonar-2\"/>\n          </svg>",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"mythic-front-svg\">\n            <defs>\n              <linearGradient id=\"tr-g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#ecfeff\"/><stop offset=\"45%\" stop-color=\"#06b6d4\"/><stop offset=\"100%\" stop-color=\"#1e1b4b\"/></linearGradient>\n              <filter id=\"tr-f\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.6\" flood-color=\"#22d3ee\"/></filter>\n            </defs>\n            <g filter=\"url(#tr-f)\">\n              <!-- Sharp sculpted abyssal trident/coral horns curving upward -->\n              <path d=\"M18 46 C-4 28 -2 -6 22 6 C14 14 14 28 24 38 Z\" fill=\"url(#tr-g)\" class=\"wing-l\"/>\n              <path d=\"M102 46 C124 28 122 -6 98 6 C106 14 106 28 96 38 Z\" fill=\"url(#tr-g)\" class=\"wing-r\"/>\n              <!-- Center sharp crown fin -->\n              <polygon points=\"60,-10 66,8 60,16 54,8\" fill=\"#a5f3fc\" class=\"bob-med\"/>\n              <!-- Waving glowing jellyfish tendrils hanging below -->\n              <path d=\"M30 96 C22 108 32 118 24 130\" fill=\"none\" stroke=\"#22d3ee\" stroke-width=\"2.8\" stroke-linecap=\"round\">\n                <animate attributeName=\"d\" dur=\"2.1s\" repeatCount=\"indefinite\" values=\"M30 96 C22 108 32 118 24 130;M30 96 C36 108 20 118 30 130;M30 96 C22 108 32 118 24 130\"/>\n              </path>\n              <path d=\"M90 96 C98 108 88 118 96 130\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.8\" stroke-linecap=\"round\">\n                <animate attributeName=\"d\" dur=\"2.3s\" repeatCount=\"indefinite\" values=\"M90 96 C98 108 88 118 96 130;M90 96 C84 108 100 118 90 130;M90 96 C98 108 88 118 96 130\"/>\n              </path>\n              <path d=\"M60 104 C54 114 66 122 58 134\" fill=\"none\" stroke=\"#bae6fd\" stroke-width=\"2.6\" stroke-linecap=\"round\">\n                <animate attributeName=\"d\" dur=\"1.9s\" repeatCount=\"indefinite\" values=\"M60 104 C54 114 66 122 58 134;M60 104 C66 114 54 122 62 134;M60 104 C54 114 66 122 58 134\"/>\n              </path>\n            </g>\n            <circle cx=\"14\" cy=\"72\" r=\"3\" fill=\"#ecfeff\" class=\"rise-1\"/>\n            <circle cx=\"106\" cy=\"70\" r=\"2.8\" fill=\"#67e8f9\" class=\"rise-2\"/>\n          </svg>"
  },
  "frame-eclipse-first-cell": {
    "mythical": true,
    "ringClass": "fx-solar-ring",
    "glossBg": "conic-gradient(#020617 0deg 170deg,#f59e0b 210deg,#fef08a 260deg,#ffffff 290deg,#020617 360deg)",
    "glow": "#fde047",
    "backSvg": "<svg viewBox=\"0 0 140 140\" class=\"mythic-back-svg\">\n            <g class=\"ec-phase\">\n              <!-- Asymmetric erupting solar spikes on right/top only, dark left -->\n              <path d=\"M84 12 L94 -12 L100 18 L128 8 L108 36 L138 48 L110 62 L134 84 L104 86 L108 112 L84 96\" fill=\"#fde047\" opacity=\"0.65\"/>\n            </g>\n          </svg>",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"mythic-front-svg\">\n            <defs>\n              <filter id=\"ec-fg\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"4.5\" flood-color=\"#facc15\"/></filter>\n            </defs>\n            <g filter=\"url(#ec-fg)\">\n              <!-- Thin bright crescent rim on dark left side -->\n              <path d=\"M44 12 A49 49 0 0 0 22 92\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"2\" opacity=\"0.9\"/>\n              <!-- Blazing molten prominence on right -->\n              <path d=\"M92 18 C118 28 122 60 106 82 C110 62 106 38 92 18 Z\" fill=\"#f59e0b\">\n                <animate attributeName=\"opacity\" values=\"0.65;1;0.65\" dur=\"2.1s\" repeatCount=\"indefinite\"/>\n              </path>\n              <!-- Huge diamond-ring starburst flare -->\n              <g class=\"dburst\">\n                <path d=\"M92 20 L95 -6 L98 20 L124 23 L98 26 L95 52 L92 26 L66 23 Z\" fill=\"#ffffff\"/>\n              </g>\n            </g>\n          </svg>"
  },
  "frame-genesis-engine": {
    "mythical": true,
    "ringClass": "fx-glitch-ring",
    "glossBg": "conic-gradient(#0f172a,#22d3ee,#f43f5e,#e879f9,#0f172a)",
    "glow": "#22d3ee",
    "backSvg": "",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"mythic-front-svg\">\n            <defs>\n              <filter id=\"me-f\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3\" flood-color=\"#22d3ee\"/></filter>\n            </defs>\n            <g filter=\"url(#me-f)\" class=\"jaw-snap\">\n              <!-- 4 Angular Mecha Armor Clamps -->\n              <path d=\"M40 12 L48 0 L72 0 L80 12 L68 12 L64 6 L56 6 L52 12 Z\" fill=\"#0f172a\" stroke=\"#22d3ee\" stroke-width=\"1.8\"/>\n              <path d=\"M40 108 L48 120 L72 120 L80 108 L68 108 L64 114 L56 114 L52 108 Z\" fill=\"#0f172a\" stroke=\"#f43f5e\" stroke-width=\"1.8\"/>\n              <path d=\"M12 40 L0 48 L0 72 L12 80 L12 68 L6 64 L6 56 L12 52 Z\" fill=\"#0f172a\" stroke=\"#22d3ee\" stroke-width=\"1.8\"/>\n              <path d=\"M108 40 L120 48 L120 72 L108 80 L108 68 L114 64 L114 56 L108 52 Z\" fill=\"#0f172a\" stroke=\"#e879f9\" stroke-width=\"1.8\"/>\n            </g>\n            <!-- Real horizontal chromatic glitch tear bars (ice-glitch style!) -->\n            <rect x=\"-4\" y=\"28\" width=\"38\" height=\"4\" fill=\"#22d3ee\" class=\"gl-bar-1\"/>\n            <rect x=\"86\" y=\"84\" width=\"38\" height=\"4\" fill=\"#f43f5e\" class=\"gl-bar-2\"/>\n            <rect x=\"74\" y=\"20\" width=\"28\" height=\"2.5\" fill=\"#e879f9\" class=\"gl-bar-1\"/>\n            <rect x=\"14\" y=\"94\" width=\"30\" height=\"2.5\" fill=\"#38bdf8\" class=\"gl-bar-2\"/>\n          </svg>"
  },
  "frame-paradox-architecture": {
    "mythical": true,
    "ringClass": "",
    "glossBg": "conic-gradient(#312e81,#e879f9,#bae6fd,#6366f1,#f5d0fe,#312e81)",
    "glow": "#a78bfa",
    "backSvg": "<svg viewBox=\"0 0 140 140\" class=\"mythic-back-svg\">\n            <g class=\"spin-slow\">\n              <polygon points=\"70,4 127,37 127,103 70,136 13,103 13,37\" fill=\"none\" stroke=\"#c4b5fd\" stroke-width=\"2\" stroke-dasharray=\"16 8\" opacity=\"0.8\"/>\n            </g>\n          </svg>",
    "frontSvg": "<svg viewBox=\"0 0 120 120\" class=\"mythic-front-svg\">\n            <defs>\n              <linearGradient id=\"pa-g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f5f3ff\"/><stop offset=\"50%\" stop-color=\"#a855f7\"/><stop offset=\"100%\" stop-color=\"#312e81\"/></linearGradient>\n              <filter id=\"pa-f\"><feDropShadow dx=\"0\" dy=\"0\" stdDeviation=\"3.8\" flood-color=\"#a78bfa\"/></filter>\n            </defs>\n            <g filter=\"url(#pa-f)\">\n              <g class=\"spire-a\">\n                <polygon points=\"60,-10 75,14 60,26 45,14\" fill=\"url(#pa-g)\" stroke=\"#e0e7ff\" stroke-width=\"1.2\"/>\n                <polygon points=\"60,-10 67,14 60,26\" fill=\"#ffffff\" opacity=\"0.35\"/>\n              </g>\n              <g class=\"spire-b\">\n                <polygon points=\"6,24 22,12 22,42 6,46\" fill=\"#818cf8\" stroke=\"#e0e7ff\" stroke-width=\"1\"/>\n                <polygon points=\"114,24 98,12 98,42 114,46\" fill=\"#38bdf8\" stroke=\"#e0f2fe\" stroke-width=\"1\"/>\n              </g>\n              <g class=\"spire-a\" style=\"animation-delay:-1.2s\">\n                <polygon points=\"10,98 26,80 28,112 8,108\" fill=\"#a855f7\" stroke=\"#f5d0fe\" stroke-width=\"1\"/>\n                <polygon points=\"110,98 94,80 92,112 112,108\" fill=\"#e879f9\" stroke=\"#f5d0fe\" stroke-width=\"1\"/>\n              </g>\n              <circle cx=\"60\" cy=\"4\" r=\"2.8\" fill=\"#fff\" class=\"twinkle\"/>\n            </g>\n            <circle cx=\"30\" cy=\"20\" r=\"2\" fill=\"#e0e7ff\" class=\"rise-1\"/>\n            <circle cx=\"90\" cy=\"22\" r=\"2\" fill=\"#f0abfc\" class=\"rise-2\"/>\n          </svg>"
  }
};

const FRUIT_AVATAR_ICONS = [
  { key: "strawberry", emoji: "🍓", label: "Berry Spark", desc: "Stroberi ceria & berani", bg: "bg-gradient-to-br from-rose-500 to-red-700" },
  { key: "peach", emoji: "🍑", label: "Peach Glow", desc: "Persik hangat & elegan", bg: "bg-gradient-to-br from-orange-300 via-rose-400 to-pink-500" },
  { key: "citrus", emoji: "🍊", label: "Yuzu Zest", desc: "Jeruk segar & energik", bg: "bg-gradient-to-br from-amber-400 to-orange-600" },
  { key: "grape", emoji: "🍇", label: "Grape Nova", desc: "Anggur mistis & tajam", bg: "bg-gradient-to-br from-violet-500 to-purple-900" },
  { key: "kiwi", emoji: "🥝", label: "Kiwi Mint", desc: "Kiwi fresh & fokus", bg: "bg-gradient-to-br from-emerald-400 to-teal-700" },
] as const;

function scopeSvgPair(backSvg: string, frontSvg: string, scopeId: string): { back: string; front: string } {
  const stripWarp = (s: string) =>
    s
      .replace(/filter="url\(#(?:orderWarp|singWarp|kronWarp)\)"/g, "")
      .replace(/<filter[^>]*id="(?:orderWarp|singWarp|kronWarp)"[\s\S]*?<\/filter>/g, "");

  let back = backSvg ? stripWarp(backSvg) : "";
  let front = frontSvg ? stripWarp(frontSvg) : "";

  // Collect ALL <defs> IDs across BOTH backSvg and frontSvg so frontSvg references match backSvg defs!
  const ids = new Set<string>();
  const collect = (s: string) => {
    s.replace(/\bid="([^"]+)"/g, (_, id) => {
      ids.add(id);
      return _;
    });
  };
  collect(back);
  collect(front);

  if (ids.size > 0) {
    const applyScope = (s: string) => {
      let out = s;
      ids.forEach((id) => {
        const scoped = `${scopeId}_${id}`;
        const esc = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        out = out
          .replace(new RegExp(`\\bid="${esc}"`, "g"), `id="${scoped}"`)
          .replace(new RegExp(`url\\(#${esc}\\)`, "g"), `url(#${scoped})`)
          .replace(new RegExp(`href="#${esc}"`, "g"), `href="#${scoped}"`);
      });
      return out;
    };
    if (back) back = applyScope(back);
    if (front) front = applyScope(front);
  }
  return { back, front };
}

const AvatarWithFrame = memo(function AvatarWithFrame({
  initials,
  frame,
  size = "sm",
  avatarIcon = "",
}: {
  initials: string;
  frame: AvatarFrame;
  size?: "sm" | "lg";
  avatarIcon?: string;
}) {
  const rawScopeId = useId();
  const svgScopeId = rawScopeId.replace(/[^a-zA-Z0-9_-]/g, "");
  const fruitObj = avatarIcon ? FRUIT_AVATAR_ICONS.find((i) => i.key === avatarIcon) : undefined;
  const innerContent = fruitObj ? (
    <span className={size === "lg" ? "text-3xl leading-none select-none" : "text-base leading-none select-none"}>
      {fruitObj.emoji}
    </span>
  ) : (
    initials
  );
  const expInnerBg = fruitObj ? fruitObj.bg : "bg-gradient-to-br from-indigo-950 to-indigo-700";
  const legacyInnerBg = fruitObj ? fruitObj.bg : "bg-brand-light";
  const isAdminFrame = frame.startsWith("frame-admin-");

  const expAsset = EXPANSION_FRAME_ASSETS[frame];
  const scopedPair = useMemo(
    () => (expAsset ? scopeSvgPair(expAsset.backSvg || "", expAsset.frontSvg || "", svgScopeId) : { back: "", front: "" }),
    [expAsset, svgScopeId]
  );
  const backHtmlObj = useMemo(
    () => (scopedPair.back ? { __html: scopedPair.back } : undefined),
    [scopedPair.back]
  );
  const frontHtmlObj = useMemo(
    () => (scopedPair.front ? { __html: scopedPair.front } : undefined),
    [scopedPair.front]
  );
  if (expAsset) {
    const dim = size === "lg" ? "w-20 h-20 text-xl fe-lg" : "w-9 h-9 text-[11px]";
    return (
      <div
        className={`fe-av-wrap shrink-0 ${dim}`}
        style={{ ["--glow" as string]: expAsset.glow }}
      >
        {backHtmlObj && (
          <div
            className={isAdminFrame ? "absolute inset-0 pointer-events-none" : "contents"}
            style={isAdminFrame ? { zIndex: 0 } : undefined}
            dangerouslySetInnerHTML={backHtmlObj}
          />
        )}
        <div
          className={`avatar-ring ${isAdminFrame ? "!p-0 !bg-transparent relative z-[2]" : ""} ${expAsset.mythical ? "fe-mythic-ring" : ""} ${expAsset.ringClass}`}
        >
          {!isAdminFrame && (
            <div
              className={`gloss-spin ${expAsset.mythical ? "fe-mythic-gloss" : ""}`}
              style={{ background: expAsset.glossBg }}
            />
          )}
          <div className={`relative z-[3] w-full h-full rounded-full ${expInnerBg} text-white font-black flex items-center justify-center`}>
            {innerContent}
          </div>
        </div>
        {frontHtmlObj && (
          <div
            className={isAdminFrame ? "absolute inset-0 pointer-events-none" : "contents"}
            style={isAdminFrame ? { zIndex: 4 } : undefined}
            dangerouslySetInnerHTML={frontHtmlObj}
          />
        )}
      </div>
    );
  }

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
              : frame === "frame-jade-resonance"
                ? "bg-gradient-to-tr from-emerald-600 via-teal-200 to-emerald-400 shadow-sm shadow-emerald-400/50"
                : frame === "frame-cobalt-pulse"
                  ? "bg-gradient-to-tr from-blue-700 via-sky-300 to-indigo-500 shadow-sm shadow-blue-400/50"
                  : frame === "frame-chrono-dial"
                    ? "bg-gradient-to-tr from-slate-500 via-sky-200 to-blue-600 shadow-sm shadow-sky-400/40"
                    : frame === "frame-tidal-glass"
                      ? "bg-gradient-to-tr from-cyan-600 via-teal-100 to-sky-400 shadow-sm shadow-cyan-400/50"
                      : frame === "frame-obsidian-pendulum"
                        ? "bg-gradient-to-tr from-zinc-900 via-violet-400 to-slate-600 shadow-sm shadow-violet-500/40"
                        : frame === "frame-magnetic-flux"
                          ? "bg-gradient-to-tr from-indigo-600 via-fuchsia-300 to-cyan-400 shadow-sm shadow-indigo-400/50"
                          : frame === "frame-deepfield-atlas"
                            ? "bg-gradient-to-tr from-slate-900 via-blue-400 to-indigo-700 shadow-sm shadow-blue-500/45"
                            : frame === "frame-ember-sigil"
                              ? "bg-gradient-to-tr from-red-600 via-amber-300 to-orange-500 shadow-sm shadow-orange-400/50"
                              : frame === "frame-verdant-circuit"
                                ? "bg-gradient-to-tr from-green-600 via-lime-300 to-emerald-500 shadow-sm shadow-emerald-400/50"
                                : frame === "frame-aurora-meridian"
                                  ? "bg-gradient-to-tr from-teal-400 via-indigo-400 to-purple-500 shadow-sm shadow-teal-400/50"
                                  : frame === "frame-mosaic-current"
                                    ? "bg-gradient-to-tr from-sky-400 via-amber-200 to-violet-500 shadow-sm shadow-sky-400/45"
                                    : frame === "frame-pearlshift"
                                      ? "bg-gradient-to-tr from-rose-200 via-white to-sky-300 shadow-sm shadow-slate-300/60"
                                      : frame === "frame-infinite-loom"
                                        ? "bg-gradient-to-tr from-fuchsia-400 via-amber-200 to-violet-500 fe-fx-silk"
                                        : frame === "frame-abyssal-resonance"
                                          ? "bg-gradient-to-tr from-cyan-400 via-blue-600 to-indigo-900 fe-fx-abyss"
                                          : frame === "frame-eclipse-first-cell"
                                            ? "bg-gradient-to-tr from-amber-300 via-slate-950 to-yellow-500 fe-fx-solar"
                                            : frame === "frame-genesis-engine"
                                              ? "bg-gradient-to-tr from-cyan-300 via-rose-500 to-fuchsia-500 fe-fx-glitch"
                                              : frame === "frame-paradox-architecture"
                                                ? "bg-gradient-to-tr from-amber-200 via-purple-400 to-cyan-300 fe-fx-silk"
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
      {frame === "frame-infinite-loom" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10 overflow-visible">
          <g transform="translate(50,50)">
            <ellipse rx="50" ry="20" fill="none" stroke="#F0ABFC" strokeWidth="1.8" strokeDasharray="16 8">
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5.5s" repeatCount="indefinite" />
            </ellipse>
            <ellipse rx="22" ry="50" fill="none" stroke="#FDE68A" strokeWidth="1.6" strokeDasharray="12 10">
              <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="7s" repeatCount="indefinite" />
            </ellipse>
            <circle cx="0" cy="-49" r="3" fill="#FFF" />
            <circle cx="0" cy="49" r="3" fill="#F0ABFC" />
          </g>
        </svg>
      )}
      {frame === "frame-abyssal-resonance" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10 overflow-visible">
          <circle cx="50" cy="50" r="46" fill="none" stroke="#38BDF8" strokeWidth="1.8" opacity="0.85">
            <animate attributeName="r" values="42;56;42" dur="2.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0;0.9" dur="2.6s" repeatCount="indefinite" />
          </circle>
          <polygon points="50,-3 55,8 50,14 45,8" fill="#67E8F9" />
          <polygon points="4,46 12,50 4,54 -4,50" fill="#38BDF8" />
          <polygon points="96,46 104,50 96,54 88,50" fill="#38BDF8" />
        </svg>
      )}
      {frame === "frame-eclipse-first-cell" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10 overflow-visible">
          <g transform="translate(50,50)">
            <g>
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="8s" repeatCount="indefinite" />
              <polygon points="0,-55 4,-43 -4,-43" fill="#FEF08A" />
              <polygon points="0,55 4,43 -4,43" fill="#F59E0B" />
              <polygon points="-55,0 -43,4 -43,-4" fill="#FDE047" />
              <polygon points="55,0 43,4 43,-4" fill="#FDE047" />
            </g>
            <circle r="47" fill="none" stroke="#FEF08A" strokeWidth="1.5" opacity="0.9" />
          </g>
        </svg>
      )}
      {frame === "frame-genesis-engine" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10 overflow-visible">
          <polygon points="50,-4 57,9 50,16 43,9" fill="#22D3EE" />
          <polygon points="50,104 57,91 50,84 43,91" fill="#F43F5E" />
          <rect x="0" y="24" width="24" height="3" fill="#22D3EE" opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" dur="2.1s" repeatCount="indefinite" />
          </rect>
          <rect x="76" y="72" width="24" height="3" fill="#F43F5E" opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" dur="2.3s" begin="-0.7s" repeatCount="indefinite" />
          </rect>
        </svg>
      )}
      {frame === "frame-paradox-architecture" && (
        <svg viewBox="0 0 100 100" className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] pointer-events-none z-10 overflow-visible">
          <g transform="translate(50,50)">
            <polygon points="0,-52 46,-26 46,26 0,52 -46,26 -46,-26" fill="none" stroke="#99F6E4" strokeWidth="1.5" strokeDasharray="12 6">
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="9s" repeatCount="indefinite" />
            </polygon>
            <polygon points="0,-46 42,0 0,46 -42,0" fill="none" stroke="#C4B5FD" strokeWidth="1.4">
              <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="7s" repeatCount="indefinite" />
            </polygon>
          </g>
        </svg>
      )}
      {frame !== "default" &&
        frame !== "frame-gold-halo" &&
        frame !== "frame-amber-prism" &&
        frame !== "frame-solar-gleam" &&
        frame !== "frame-purple-flame" &&
        frame !== "frame-glitch-ice" &&
        frame !== "frame-infinite-loom" &&
        frame !== "frame-abyssal-resonance" &&
        frame !== "frame-eclipse-first-cell" &&
        frame !== "frame-genesis-engine" &&
        frame !== "frame-paradox-architecture" && (
          <svg viewBox="0 0 100 100" className="absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] pointer-events-none z-10 overflow-visible">
            <g transform="translate(50,50)">
              <g>
                <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="10s" repeatCount="indefinite" />
                <polygon
                  points="0,-49 5,-42 0,-36 -5,-42"
                  fill={
                    frame === "frame-jade-resonance" ? "#34D399"
                      : frame === "frame-cobalt-pulse" ? "#38BDF8"
                        : frame === "frame-chrono-dial" ? "#93C5FD"
                          : frame === "frame-tidal-glass" ? "#22D3EE"
                            : frame === "frame-obsidian-pendulum" ? "#A78BFA"
                              : frame === "frame-magnetic-flux" ? "#E879F9"
                                : frame === "frame-deepfield-atlas" ? "#60A5FA"
                                  : frame === "frame-ember-sigil" ? "#FB923C"
                                    : frame === "frame-verdant-circuit" ? "#4ADE80"
                                      : frame === "frame-aurora-meridian" ? "#2DD4BF"
                                        : frame === "frame-mosaic-current" ? "#FDE047"
                                          : "#F8FAFC"
                  }
                />
                <circle r="46" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="8 6" />
              </g>
            </g>
          </svg>
        )}
      <div className={`w-full h-full rounded-full p-[3px] flex items-center justify-center ${ring}`}>
        <div className={`w-full h-full rounded-full ${legacyInnerBg} text-white font-black flex items-center justify-center`}>
          {innerContent}
        </div>
      </div>
    </div>
  );
});

const LOOKUP_REF_FORMULAS = new Set(["VLOOKUP", "HLOOKUP", "XLOOKUP", "INDEX", "MATCH", "IFNA"]);

const CURRICULUM_FORMULAS_POOL: { name: string; group: string; taskLabel: string; hint: string; colLabel: string; targetType: "row" | "kpi" }[] = [
  { name: "SUM", group: "Basic", taskLabel: "Total Nilai Pendapatan", hint: "Tim Keuangan (Bapak Dimas) membutuhkan total keseluruhan nilai dari kolom Revenue. Isilah dengan rumus yang kamu pahami pada sel target yang ditandai.", colLabel: "Total_Pendapatan", targetType: "kpi" },
  { name: "AVERAGE", group: "Basic", taskLabel: "Rata-Rata Pendapatan", hint: "Manajemen meminta nilai rata-rata kolom Revenue per karyawan untuk evaluasi kinerja bulan ini. Isilah hasilnya pada sel target yang ditandai.", colLabel: "Rata_Pendapatan", targetType: "kpi" },
  { name: "COUNT", group: "Basic", taskLabel: "Jumlah Data Keterlambatan", hint: "Tim HR ingin mengetahui berapa banyak baris pada kolom Late_Min yang berisi angka valid. Isilah pada sel target yang ditandai.", colLabel: "Jumlah_Data_Late", targetType: "kpi" },
  { name: "COUNTA", group: "Basic", taskLabel: "Total Karyawan Terdaftar", hint: "Admin HR memerlukan jumlah seluruh data karyawan yang terisi pada kolom Emp_ID. Isilah pada sel target yang ditandai.", colLabel: "Total_Karyawan", targetType: "kpi" },
  { name: "MEDIAN", group: "Basic", taskLabel: "Nilai Tengah Pendapatan", hint: "Analis Keuangan membutuhkan angka tengah dari kolom Revenue agar tidak bias oleh nilai tertinggi atau terendah.", colLabel: "Median_Pendapatan", targetType: "kpi" },
  { name: "ROUND", group: "Basic", taskLabel: "Estimasi Cicilan Dibulatkan", hint: "Hitung kolom Revenue dibagi 3 untuk simulasi cicilan, lalu bulatkan hasilnya menjadi bilangan bulat tanpa desimal.", colLabel: "Cicilan_Bulat", targetType: "row" },
  { name: "SUMPRODUCT", group: "Basic", taskLabel: "Grand Total Penjualan", hint: "Hitung total nilai penjualan keseluruhan langsung dari perkalian kolom Qty dan Unit_Price dalam satu sel tanpa kolom bantu.", colLabel: "Grand_Total_Sales", targetType: "kpi" },
  { name: "SUMIFS", group: "Aggregation", taskLabel: "Total Revenue Jakarta (Late)", hint: "PT Nusantara membutuhkan total Revenue khusus untuk karyawan di kota Jakarta yang berstatus Late.", colLabel: "Revenue_JKT_Late", targetType: "kpi" },
  { name: "COUNTIF", group: "Aggregation", taskLabel: "Jumlah Karyawan Late", hint: "Manajer Operasional ingin mengetahui berapa orang karyawan yang tercatat memiliki status Late.", colLabel: "Jumlah_Late", targetType: "kpi" },
  { name: "COUNTIFS", group: "Aggregation", taskLabel: "Karyawan Late > 15 Menit", hint: "Tim HR ingin menghitung jumlah karyawan berstatus Late yang memiliki keterlambatan lebih dari 15 menit.", colLabel: "Late_Di_Atas_15m", targetType: "kpi" },
  { name: "AVERAGEIFS", group: "Aggregation", taskLabel: "Rata-Rata Revenue Bandung (Late)", hint: "Tim Keuangan meminta rata-rata Revenue khusus untuk cabang Bandung dengan status Late.", colLabel: "Avg_BDG_Late", targetType: "kpi" },
  { name: "IF", group: "Logic", taskLabel: "Status Evaluasi Kehadiran", hint: "Tentukan status otomatis tiap baris: jika keterlambatan (Late_Min) >= 15 tampilkan \"Evaluasi\", selain itu tampilkan \"Aman\".", colLabel: "Status_Evaluasi", targetType: "row" },
  { name: "IFS", group: "Logic", taskLabel: "Kategori Tier Revenue", hint: "Klasifikasikan setiap transaksi Revenue menjadi: \"High\" (>= Rp1.400.000), \"Medium\" (>= Rp1.000.000), dan \"Low\" untuk sisanya.", colLabel: "Tier_Revenue", targetType: "row" },
  { name: "AND", group: "Logic", taskLabel: "Penanda Prioritas Teguran", hint: "Tandai TRUE hanya jika karyawan berstatus Late dan keterlambatannya lebih dari 20 menit; selain itu FALSE.", colLabel: "Perlu_Teguran", targetType: "row" },
  { name: "OR", group: "Logic", taskLabel: "Penanda Izin / Sakit", hint: "Tandai TRUE apabila status karyawan tercatat Sick atau Permit; selain itu FALSE.", colLabel: "Flag_Izin_Sakit", targetType: "row" },
  { name: "IFERROR", group: "Logic", taskLabel: "Rasio Revenue per Menit", hint: "Hitung Revenue dibagi Late_Min tiap baris; jika terjadi error pembagian nol, tampilkan teks \"0 / Tepat Waktu\".", colLabel: "Rasio_Aman", targetType: "row" },
  { name: "IFNA", group: "Logic", taskLabel: "Kode Area Aman", hint: "Ambil Kode_Area untuk tiap City dari tab Tabel_Referensi. Bila tidak ditemukan, tampilkan \"Belum Terdaftar\".", colLabel: "Kode_Area_Aman", targetType: "row" },
  { name: "VLOOKUP", group: "Lookup", taskLabel: "Kode Area Cabang", hint: "Tarik kolom Kode_Area untuk masing-masing kota (City) berdasarkan daftar referensi pada tab Tabel_Referensi.", colLabel: "Kode_Area", targetType: "row" },
  { name: "HLOOKUP", group: "Lookup", taskLabel: "Tarif Tunjangan Hadir", hint: "Ambil nominal Tunjangan_Hadir sesuai Status karyawan dari tabel horizontal pada tab Tabel_Referensi.", colLabel: "Tunjangan_Hadir", targetType: "row" },
  { name: "XLOOKUP", group: "Lookup", taskLabel: "Nama Regional Manager", hint: "Cari nama Regional Manager untuk tiap kota (City) berdasarkan tab Tabel_Referensi. Jika tidak ketemu, tampilkan \"Tidak Ditemukan\".", colLabel: "Regional_Manager", targetType: "row" },
  { name: "INDEX", group: "Lookup", taskLabel: "Target Revenue Cabang", hint: "Ambil nilai Target_Revenue untuk masing-masing kota (City) dengan mencocokkannya pada tab Tabel_Referensi.", colLabel: "Target_Revenue", targetType: "row" },
  { name: "MATCH", group: "Lookup", taskLabel: "Urutan Prioritas Kota", hint: "Temukan nomor urut posisi masing-masing kota (City) di dalam daftar Kota_Prioritas pada tab Tabel_Referensi.", colLabel: "Urutan_Prioritas", targetType: "row" },
  { name: "TRIM", group: "Text", taskLabel: "Nama Karyawan Bersih", hint: "Rapikan data Name_Raw dengan menghapus spasi berlebih di awal atau akhir teks.", colLabel: "Nama_Bersih", targetType: "row" },
  { name: "CLEAN", group: "Text", taskLabel: "Departemen Bersih", hint: "Bersihkan kemungkinan karakter tersembunyi non-cetak dari kolom Dept_Raw agar siap diolah.", colLabel: "Dept_Bersih", targetType: "row" },
  { name: "PROPER", group: "Text", taskLabel: "Format Nama Kapital", hint: "Ubah penulisan nama pada kolom Name_Raw menjadi rapi (huruf kapital di awal tiap kata).", colLabel: "Nama_Kapital", targetType: "row" },
  { name: "LEFT", group: "Text", taskLabel: "Kode Prefix Kota", hint: "Ambil 3 karakter pertama dari kolom Ref_Code sebagai penanda singkatan kota.", colLabel: "Prefix_Kota", targetType: "row" },
  { name: "LEN", group: "Text", taskLabel: "Audit Panjang Karakter", hint: "Hitung jumlah karakter asli pada kolom Name_Raw untuk memeriksa keberadaan spasi berlebih.", colLabel: "Panjang_Teks", targetType: "row" },
  { name: "FIND", group: "Text", taskLabel: "Posisi Pemisah Kode", hint: "Cari posisi angka dari tanda pemisah \"-\" di dalam teks kolom Ref_Code.", colLabel: "Posisi_Strip", targetType: "row" },
  { name: "SUBSTITUTE", group: "Text", taskLabel: "Normalisasi Kode Referensi", hint: "Ubah seluruh tanda \"-\" pada kolom Ref_Code menjadi tanda garis miring \"/\".", colLabel: "Ref_Code_Baru", targetType: "row" },
  { name: "TEXTJOIN", group: "Text", taskLabel: "Label Identitas Ringkas", hint: "Gabungkan Emp_ID, City, dan Status menjadi satu teks ringkas dengan pemisah \" | \".", colLabel: "Label_Ringkas", targetType: "row" },
  { name: "DATE", group: "Date", taskLabel: "Tanggal Cut-Off Resmi", hint: "Bangun format tanggal valid untuk 15 Desember 2026 sebagai acuan cut-off laporan.", colLabel: "Tgl_CutOff", targetType: "row" },
  { name: "TODAY", group: "Date", taskLabel: "Umur Data Berjalan", hint: "Hitung selisih hari dari Start_Date hingga tanggal hari ini secara otomatis.", colLabel: "Umur_Hari", targetType: "row" },
  { name: "EOMONTH", group: "Date", taskLabel: "Tanggal Akhir Bulan", hint: "Tentukan tanggal terakhir pada bulan dari masing-masing Start_Date.", colLabel: "Akhir_Bulan", targetType: "row" },
  { name: "NETWORKDAYS", group: "Date", taskLabel: "Durasi Hari Kerja", hint: "Hitung jumlah hari kerja bersih (Senin–Jumat) di antara Start_Date dan End_Date.", colLabel: "Durasi_Hari_Kerja", targetType: "row" },
  { name: "WORKDAY", group: "Date", taskLabel: "Target Jatuh Tempo", hint: "Tentukan tanggal batas penyelesaian tepat 5 hari kerja setelah Start_Date.", colLabel: "Jatuh_Tempo", targetType: "row" },
  { name: "UNIQUE", group: "Dynamic", taskLabel: "Daftar Kota Unik", hint: "Tampilkan daftar nama kota tanpa duplikat dari kolom City.", colLabel: "Kota_Unik", targetType: "kpi" },
  { name: "FILTER", group: "Dynamic", taskLabel: "Daftar Karyawan Late", hint: "Saring dan tampilkan daftar nama karyawan yang memiliki Status = \"Late\".", colLabel: "Karyawan_Late", targetType: "kpi" },
  { name: "SORT", group: "Dynamic", taskLabel: "Urutan Revenue Tertinggi", hint: "Urutkan seluruh nilai Revenue dari yang terbesar hingga terkecil secara otomatis.", colLabel: "Revenue_Urut", targetType: "kpi" },
];

function buildNestingTask(fms: string[]): { fnA: string; fnB: string; label: string; hint: string; colLabel: string; targetType: "row" | "kpi" } | null {
  if (fms.length !== 3) return null;
  const s = new Set(fms);
  const pairs: [string, string, string, string, string, "row" | "kpi"][] = [
    ["INDEX", "MATCH", "Target Revenue Dinamis (Gabungan)", "Ambil nominal Target_Revenue berdasarkan kota (City) pada tab Tabel_Referensi dengan menggabungkan dua fungsi pencarian secara dinamis.", "Target_Dinamis", "row"],
    ["IFERROR", "VLOOKUP", "Kode Area Bebas Error (Gabungan)", "Tarik Kode_Area dari tab Tabel_Referensi berdasarkan City; tangkap error jika data tidak ditemukan agar tampil \"Tidak Ada\".", "Kode_Area_Clean", "row"],
    ["IFERROR", "XLOOKUP", "Manager Bebas Error (Gabungan)", "Tarik Regional_Manager dari tab Tabel_Referensi berdasarkan City dengan penanganan error rapi apabila data hilang.", "Manager_Clean", "row"],
    ["IFNA", "VLOOKUP", "Kode Area Aman N/A (Gabungan)", "Cari Kode_Area dari tab Tabel_Referensi berdasarkan City dan tangani nilai tidak ditemukan dengan teks \"Belum Ada\".", "Kode_Area_NA", "row"],
    ["PROPER", "TRIM", "Nama Standar Perusahaan (Gabungan)", "Bersihkan spasi berlebih sekaligus rapikan kapitalisasi tiap kata pada kolom Name_Raw dalam satu rumus gabungan.", "Nama_Standar", "row"],
    ["TRIM", "CLEAN", "Departemen Bersih Total (Gabungan)", "Hapus spasi berlebih dan karakter non-cetak tersembunyi pada kolom Dept_Raw dalam satu rumus gabungan.", "Dept_Clean_Total", "row"],
    ["ROUND", "AVERAGE", "Rata-Rata Revenue Bulat (Gabungan)", "Hitung rata-rata kolom Revenue lalu bulatkan langsung menjadi bilangan bulat tanpa desimal dalam satu sel.", "Avg_Rev_Bulat", "kpi"],
    ["ROUND", "SUM", "Total Revenue Skala Ribuan (Gabungan)", "Hitung total seluruh Revenue lalu bulatkan ke angka bulat terdekat dalam satu rumus gabungan.", "Sum_Rev_Bulat", "kpi"],
    ["ROUND", "SUMIFS", "Total Jakarta Late Bulat (Gabungan)", "Hitung total Revenue untuk City Jakarta berstatus Late, lalu bulatkan dalam satu rumus gabungan.", "Sumifs_Bulat", "kpi"],
    ["IF", "AND", "Evaluasi Risiko Tinggi (Gabungan)", "Tampilkan \"SP-1\" hanya jika karyawan berstatus Late DAN Late_Min > 20 menit; selain itu tampilkan \"Normal\".", "Evaluasi_SP", "row"],
    ["IF", "OR", "Klasifikasi Absensi Khusus (Gabungan)", "Tampilkan \"Absen Terkendali\" jika status Sick ATAU Permit; selain itu tampilkan \"Aktif\".", "Status_Absensi", "row"],
    ["LEFT", "FIND", "Ekstrak Kode Depan Dinamis (Gabungan)", "Ambil seluruh karakter sebelum tanda \"-\" pada kolom Ref_Code secara otomatis (tidak hardcode angka panjang).", "Kode_Depan", "row"],
  ];
  for (const [a, b, label, hint, colLabel, targetType] of pairs) {
    if (s.has(a) && s.has(b)) return { fnA: a, fnB: b, label, hint, colLabel, targetType };
  }
  const [a, b] = [fms[0], fms[1]];
  return {
    fnA: a,
    fnB: b,
    label: `Analisis Gabungan (${a} + ${b})`,
    hint: `Manajemen meminta satu output terpadu yang mengombinasikan logika ${CURRICULUM_FORMULAS_POOL.find((x) => x.name === a)?.taskLabel || "tugas pertama"} dan ${CURRICULUM_FORMULAS_POOL.find((x) => x.name === b)?.taskLabel || "tugas kedua"} dalam satu rumus bersarang (nesting).`,
    colLabel: "Hasil_Gabungan",
    targetType: "row",
  };
}

const AI_USAGE_PENALTY = 15;

function xmlEscExcel(val: string | number): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function generateCustomFormulaDataset(seedStr: string, chosenFormulas: string[] = []): {
  company: string;
  stakeholder: string;
  domain: string;
  headers: string[];
  rows: (string | number)[][];
  targetCity: string;
  lateThresh: number;
  highRevThresh: number;
  medRevThresh: number;
  workdayOffset: number;
  colNames: { id: string; name: string; dept: string; city: string; dStart: string; dEnd: string; qty: string; price: string; rev: string; late: string; status: string; code: string };
} {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rng = () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
  const randInt = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  const shuffle = <T,>(arr: T[]): T[] => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const fSet = new Set(chosenFormulas.map((x) => x.toUpperCase()));
  const needsLookup = fSet.has("VLOOKUP") || fSet.has("HLOOKUP") || fSet.has("XLOOKUP") || fSet.has("INDEX") || fSet.has("MATCH") || fSet.has("IFNA");
  const needsDatePair = fSet.has("NETWORKDAYS") || fSet.has("WORKDAY") || fSet.has("EOMONTH") || fSet.has("TODAY") || fSet.has("DATE");
  const needsCalcPair = fSet.has("SUMPRODUCT") || fSet.has("ROUND");

  const themes = [
    {
      domain: "HR & Kehadiran",
      companies: ["PT Nusantara Karya", "PT Cakrawala Talenta", "PT Bintang Mandiri HR", "PT Sinar Insan"],
      stakeholders: ["Bapak Dimas", "Ibu Laras", "Bapak Hendra", "Ibu Wulan"],
      idPrefix: "EMP",
      colNames: { id: "Emp_ID", name: "Name_Raw", dept: "Dept_Raw", city: "City", dStart: "Start_Date", dEnd: "End_Date", qty: "Qty_Shift", price: "Unit_Price", rev: "Revenue", late: "Late_Min", status: "Status", code: "Ref_Code" },
      depts: ["hrd", "IT support", "Sales", "operations", "finance", "logistics"],
      statuses: ["Present", "Late", "Sick", "Permit"],
      codePrefixes: ["JKT", "BDG", "MDN", "SBY"],
      extras: [
        { header: "Shift", gen: () => pick(["Pagi", "Siang", "Malam"]) },
        { header: "Masa_Kerja_Bln", gen: () => randInt(3, 84) },
        { header: "Status_Kontrak", gen: () => pick(["PKWT", "Tetap", "Probation"]) },
      ],
    },
    {
      domain: "Retail & Penjualan",
      companies: ["PT Sentra Niaga", "CV Berkah Retailindo", "PT Maju Ritel Nusantara", "PT Kirana Mart"],
      stakeholders: ["Ibu Nadia", "Bapak Raka", "Ibu Sinta", "Bapak Reza"],
      idPrefix: "TRX",
      colNames: { id: "Trx_ID", name: "Customer_Raw", dept: "Category_Raw", city: "Branch_City", dStart: "Tgl_Order", dEnd: "Tgl_Kirim", qty: "Qty_Unit", price: "Harga_Satuan", rev: "Revenue", late: "Delay_Min", status: "Status_Order", code: "SKU_Code" },
      depts: ["elektronik", "fashion", "FMCG", "home living", "aksesoris", "kosmetik"],
      statuses: ["Delivered", "Late", "Pending", "Cancel"],
      codePrefixes: ["ELK", "FSH", "FMC", "HML"],
      extras: [
        { header: "Channel", gen: () => pick(["Store", "Shopee", "Tokopedia", "Web"]) },
        { header: "Diskon_Pct", gen: () => pick([0, 5, 10, 15, 20]) },
        { header: "Rating_Toko", gen: () => Number((3.8 + rng() * 1.2).toFixed(1)) },
      ],
    },
    {
      domain: "Logistik & Pengiriman",
      companies: ["PT Lintas Cepat Cargo", "PT Garuda Ekspres", "PT Samudra Logistik", "PT Roda Nusantara"],
      stakeholders: ["Bapak Bima", "Ibu Tari", "Bapak Arman", "Ibu Dewi"],
      idPrefix: "AWB",
      colNames: { id: "AWB_ID", name: "Recipient_Raw", dept: "Service_Raw", city: "Kota_Tujuan", dStart: "Tgl_Pickup", dEnd: "Tgl_Tiba", qty: "Koli", price: "Tarif_Kirim", rev: "Revenue", late: "Telat_Min", status: "Status_Kirim", code: "Route_Code" },
      depts: ["reguler", "ekspres", "cargo darat", "same day", "cold chain", "prioritas"],
      statuses: ["On Time", "Late", "Hold", "Return"],
      codePrefixes: ["REG", "EXP", "CRG", "SMD"],
      extras: [
        { header: "Berat_Kg", gen: () => randInt(1, 45) },
        { header: "Armada", gen: () => pick(["Blind Van", "CDE", "Wingbox", "Motor"]) },
        { header: "Jarak_Km", gen: () => randInt(15, 950) },
      ],
    },
    {
      domain: "Keuangan & Billing",
      companies: ["PT Prima Finansia", "PT Artha Sejahtera", "PT Mitra Akuntansi", "PT Kapital Mandiri"],
      stakeholders: ["Ibu Putri", "Bapak Fajar", "Ibu Maya", "Bapak Yoga"],
      idPrefix: "INV",
      colNames: { id: "Inv_ID", name: "Client_Raw", dept: "Segment_Raw", city: "Wilayah", dStart: "Tgl_Invoice", dEnd: "Tgl_Bayar", qty: "Qty_Item", price: "Nominal_Unit", rev: "Revenue", late: "Overdue_Min", status: "Status_Bayar", code: "Acc_Code" },
      depts: ["enterprise", "SME", "retail corp", "public sector", "startup", "fintech"],
      statuses: ["Paid", "Late", "Pending", "Dispute"],
      codePrefixes: ["ENT", "SME", "GOV", "STP"],
      extras: [
        { header: "Term_Net", gen: () => pick(["NET-14", "NET-30", "NET-45", "COD"]) },
        { header: "Pajak_Pct", gen: () => pick([0, 11, 2]) },
        { header: "Bank_Tujuan", gen: () => pick(["BCA", "Mandiri", "BNI", "BRI"]) },
      ],
    },
  ];

  const theme = pick(themes);
  const c = theme.colNames;
  const firstNames = ["andi", "budi", "citra", "dina", "eko", "fani", "gilang", "hana", "indra", "joko", "kartika", "lukman", "maya", "nanda", "opik", "putri", "rama", "sari", "tono", "vina"];
  const lastNames = ["pratama", "santoso", "dewi", "lestari", "wijaya", "rahma", "saputra", "puspita", "gunawan", "susilo", "hakim", "kurnia", "utami", "perdana", "maulana"];
  const cities = ["Jakarta", "Bandung", "Medan", "Surabaya"];
  const rowCount = randInt(12, 18);
  const startMonth = randInt(1, 11);

  // Build base raw records first
  const rawRecords: Record<string, string | number>[] = [];
  for (let i = 0; i < rowCount; i++) {
    const idNum = 101 + i + randInt(0, 40) * 10;
    const rawFirst = pick(firstNames);
    const rawLast = pick(lastNames);
    const styleName = rng();
    const messyName =
      styleName < 0.33
        ? `  ${rawFirst} ${rawLast} `
        : styleName < 0.66
          ? `${rawFirst.toUpperCase()}  ${rawLast.toUpperCase()}`
          : ` ${rawFirst} ${rawLast.charAt(0).toUpperCase() + rawLast.slice(1)}  `;
    const rawDept = pick(theme.depts);
    const messyDept = rng() < 0.5 ? `  ${rawDept} ` : `${rawDept}  `;
    const city = pick(cities);
    const dayStart = randInt(1, 18);
    const dayEnd = dayStart + randInt(2, 8);
    const pad2 = (n: number) => String(n).padStart(2, "0");
    const d1 = `2026-${pad2(startMonth)}-${pad2(dayStart)}`;
    const d2 = `2026-${pad2(startMonth)}-${pad2(Math.min(28, dayEnd))}`;
    const qty = randInt(1, 9);
    const unitPrice = randInt(15, 75) * 10000;
    const rev = qty * unitPrice;
    const isLate = rng() < 0.45;
    const lateMin = isLate ? randInt(5, 55) : 0;
    const status = isLate ? "Late" : pick(theme.statuses.filter((s) => s !== "Late"));
    const code = `${pick(theme.codePrefixes)}-${pad2(i + 1)}`;
    const rec: Record<string, string | number> = {
      [c.id]: `${theme.idPrefix}-${idNum}`,
      [c.name]: messyName,
      [c.dept]: messyDept,
      [c.city]: city,
      [c.dStart]: d1,
      [c.dEnd]: d2,
      [c.qty]: qty,
      [c.price]: unitPrice,
      [c.rev]: rev,
      [c.late]: lateMin,
      [c.status]: status,
      [c.code]: code,
    };
    theme.extras.forEach((ex) => {
      rec[ex.header] = ex.gen();
    });
    rawRecords.push(rec);
  }

  // Decide which columns appear and SHUFFLE their order so no two datasets look identical!
  const chosenExtras = shuffle(theme.extras).slice(0, randInt(1, 3)).map((e) => e.header);
  const middleCols: string[] = [c.name, c.dept, c.city, c.rev, c.late, c.status, c.code, ...chosenExtras];
  if (needsDatePair || rng() < 0.65) middleCols.push(c.dStart);
  if (needsDatePair || rng() < 0.45) middleCols.push(c.dEnd);
  if (needsCalcPair || rng() < 0.55) {
    middleCols.push(c.qty, c.price);
  }
  const orderedHeaders = needsLookup
    ? [c.id, c.city, ...shuffle(middleCols.filter((x) => x !== c.city))]
    : [c.id, ...shuffle(middleCols)];

  const rows = rawRecords.map((rec) => orderedHeaders.map((col) => rec[col]));
  return {
    company: pick(theme.companies),
    stakeholder: pick(theme.stakeholders),
    domain: theme.domain,
    headers: orderedHeaders,
    rows,
    targetCity: pick(cities),
    lateThresh: pick([10, 15, 20, 25]),
    highRevThresh: pick([1400000, 1600000, 1800000]),
    medRevThresh: pick([900000, 1000000, 1100000]),
    workdayOffset: pick([3, 5, 7]),
    colNames: c,
  };
}

const EXCEL_VERSION_OPTIONS = [
  "Microsoft 365",
  "Excel 2024 (Office LTSC 2024)",
  "Excel 2021",
  "Excel 2019",
  "Excel 2016 / Older",
] as const;

const EXCEL_COMPAT_RULES: Record<string, { label: string; m365Only: string; altHint: string; badgeNote: string }> = {
  "Microsoft 365": {
    label: "Microsoft 365 (Terbaru)",
    m365Only: "Semua fungsi modern aktif (XLOOKUP, FILTER, UNIQUE, GROUPBY, PIVOTBY, REGEXTEST, Python in Excel).",
    altHint: "Gunakan formula modern yang paling bersih dan tahan error dengan IFERROR.",
    badgeNote: "Kompatibilitas penuh",
  },
  "Excel 2024 (Office LTSC 2024)": {
    label: "Excel 2024 (Office LTSC 2024)",
    m365Only: "Mendukung XLOOKUP, FILTER, UNIQUE, LET, LAMBDA, TEXTSPLIT, VSTACK/HSTACK. GROUPBY, PIVOTBY, REGEXTEST, & Python in Excel hanya tersedia di Microsoft 365.",
    altHint: "Gunakan PivotTable / SUMIFS sebagai pengganti GROUPBY/PIVOTBY, dan formula teks klasik untuk regex.",
    badgeNote: "Tanpa GROUPBY/PIVOTBY/Python",
  },
  "Excel 2021": {
    label: "Excel 2021",
    m365Only: "Mendukung XLOOKUP, FILTER, UNIQUE, SORT, LET. Tidak mendukung TEXTSPLIT, VSTACK, GROUPBY, PIVOTBY, REGEXTEST, atau Python in Excel.",
    altHint: "Gunakan INDEX/MATCH bila workbook dibagikan ke Excel 2019 ke bawah.",
    badgeNote: "Tanpa TEXTSPLIT/VSTACK/GROUPBY",
  },
  "Excel 2019": {
    label: "Excel 2019",
    m365Only: "Mendukung IFS, SWITCH, MAXIFS, MINIFS, TEXTJOIN. Tidak mendukung XLOOKUP, FILTER, UNIQUE, SORT, LET, TEXTSPLIT, GROUPBY.",
    altHint: "Ganti XLOOKUP dengan INDEX/MATCH atau VLOOKUP, dan ganti FILTER/UNIQUE dengan PivotTable.",
    badgeNote: "Gunakan INDEX/MATCH",
  },
  "Excel 2016 / Older": {
    label: "Excel 2016 / Older",
    m365Only: "Tidak mendukung XLOOKUP, IFS, TEXTJOIN, MAXIFS, FILTER, UNIQUE, SORT, LET, maupun GROUPBY.",
    altHint: "Gunakan fungsi universal: INDEX/MATCH, VLOOKUP, SUMIFS, COUNTIFS, Nested IF, dan IFERROR.",
    badgeNote: "Mode Universal Klasik",
  },
};

function buildStyledExcelWorkbook(opts: {
  sheetName: string;
  headers: string[];
  rows: (string | number)[][];
  tasks: { id: string; label: string; prompt: string; colLabel: string; targetType: "row" | "kpi"; weight: number; conceptHint?: string }[];
  projectTitle: string;
  includeRefSheet?: boolean;
  excelVer?: string;
  story?: {
    companyName?: string;
    industry?: string;
    stakeholderName?: string;
    stakeholderRole?: string;
    userRole?: string;
    reportingPeriod?: string;
    cutOffDate?: string;
    problemFocusTag?: string;
    companyBackground?: string;
    currentSituation?: string;
    businessProblem?: string;
    assignment?: string;
    businessRules?: string;
    dataNotes?: string;
    functionHints?: string[];
  };
}): string {
  const { sheetName, headers, rows, tasks, projectTitle, includeRefSheet = false, excelVer = "Microsoft 365", story } = opts;
  const safeSheet = sheetName.replace(/[^A-Za-z0-9_]/g, "_").slice(0, 28) || "Data_Latihan";
  const rowTasks = tasks.filter((t) => t.targetType === "row");
  const kpiTasks = tasks.filter((t) => t.targetType === "kpi");
  const totalDataCols = headers.length;
  const totalRowTaskCols = rowTasks.length;

  const colLetter = (idx0: number): string => {
    let n = idx0 + 1;
    let s = "";
    while (n > 0) {
      const r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  };

  const colsXml: string[] = [];
  headers.forEach((h) => colsXml.push(`<Column ss:Width="${Math.max(92, Math.min(180, h.length * 10 + 36))}"/>`));
  rowTasks.forEach((t) => colsXml.push(`<Column ss:Width="${Math.max(125, Math.min(200, t.colLabel.length * 9 + 42))}"/>`));
  if (kpiTasks.length > 0) {
    colsXml.push(`<Column ss:Width="28"/>`);
    colsXml.push(`<Column ss:Width="290"/>`);
    colsXml.push(`<Column ss:Width="150"/>`);
  }

  const headerCells: string[] = [];
  headers.forEach((h) => {
    headerCells.push(`<Cell ss:StyleID="sRawHeader"><Data ss:Type="String">${xmlEscExcel(h)}</Data></Cell>`);
  });
  const excelCommentXml = (hint?: string) => {
    if (!hint || !hint.trim()) return "";
    const safe = xmlEscExcel(hint).replace(/\n/g, "&#10;");
    return `<Comment ss:Author="FUNCEL Hint"><ss:Data xmlns="http://www.w3.org/TR/REC-html40"><Font>${safe}</Font></ss:Data></Comment>`;
  };
  rowTasks.forEach((t, idx) => {
    const style = idx % 3 === 0 ? "sTargetHeadIndigo" : idx % 3 === 1 ? "sTargetHeadEmerald" : "sTargetHeadAmber";
    headerCells.push(`<Cell ss:StyleID="${style}"><Data ss:Type="String">[${t.id.toUpperCase()}] ${xmlEscExcel(t.colLabel)}</Data>${excelCommentXml(t.conceptHint)}</Cell>`);
  });
  if (kpiTasks.length > 0) {
    headerCells.push(`<Cell ss:StyleID="sSpacer"/>`);
    headerCells.push(`<Cell ss:StyleID="sKpiHead"><Data ss:Type="String">KPI / RINGKASAN (Isi Rumus di Kanan →)</Data></Cell>`);
    headerCells.push(`<Cell ss:StyleID="sKpiHeadFlag"><Data ss:Type="String">SEL JAWABAN (FLAG)</Data></Cell>`);
  }

  const rowsXml: string[] = [`<Row ss:Height="26">${headerCells.join("")}</Row>`];

  const maxRows = Math.max(rows.length, kpiTasks.length + 2);
  for (let ri = 0; ri < maxRows; ri++) {
    const cells: string[] = [];
    const dataRow = rows[ri];
    if (dataRow) {
      dataRow.forEach((val, colIdx) => {
        const hUpper = String(headers[colIdx] || "").toUpperCase();
        const isCurrencyCol = /REVENUE|PRICE|COST|MARGIN|SALARY|SALES|AMOUNT|TOTAL|PROFIT|BUDGET|RATE_IDR|NILAI|TARIF|TUNJANGAN|BIAYA|DENDA|LABA|HPP|ANGGARAN|REALISASI|NOMINAL|MRR|PENALTY|FREIGHT|FUEL|SURCHARGE|COGS|SPEND|HARGA|PENDAPATAN|OMSET/.test(hUpper);
        const isIntCol = /QTY|LATE_MIN|UNITS|COUNT|JUMLAH|HARI|MIN|TELAT|DELAY|JAM|OVERTIME|STOK|STOCK|INVENTORY|BUFFER|KOLI|OVERDUE/.test(hUpper);
        const isDateCol = /DATE|TGL|TANGGAL/.test(hUpper);
        const num = typeof val === "number" ? val : (String(val).trim() !== "" && !isNaN(Number(String(val))) && !/^0\d+/.test(String(val).trim()) ? Number(String(val)) : null);
        if (num !== null) {
          const styleId = isCurrencyCol ? "sDataCurrency" : isIntCol ? "sDataInt" : "sDataNum";
          cells.push(`<Cell ss:StyleID="${styleId}"><Data ss:Type="Number">${num}</Data></Cell>`);
        } else if (isDateCol && /^\d{4}-\d{2}-\d{2}$/.test(String(val).trim())) {
          cells.push(`<Cell ss:StyleID="sDataDate"><Data ss:Type="DateTime">${String(val).trim()}T00:00:00.000</Data></Cell>`);
        } else {
          cells.push(`<Cell ss:StyleID="sDataText"><Data ss:Type="String">${xmlEscExcel(val)}</Data></Cell>`);
        }
      });
      rowTasks.forEach(() => {
        cells.push(`<Cell ss:StyleID="sTargetEmpty"><Data ss:Type="String"></Data></Cell>`);
      });
    } else {
      for (let c = 0; c < totalDataCols + totalRowTaskCols; c++) {
        cells.push(`<Cell/>`);
      }
    }

    if (kpiTasks.length > 0) {
      cells.push(`<Cell ss:StyleID="sSpacer"/>`);
      if (ri < kpiTasks.length) {
        const kt = kpiTasks[ri];
        const flagStyle = ri % 3 === 0 ? "sFlagYellow" : ri % 3 === 1 ? "sFlagGreen" : "sFlagBlue";
        cells.push(`<Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">[${kt.id.toUpperCase()}] ${xmlEscExcel(kt.label)}</Data>${excelCommentXml(kt.conceptHint)}</Cell>`);
        cells.push(`<Cell ss:StyleID="${flagStyle}"><Data ss:Type="String"></Data></Cell>`);
      } else if (ri === kpiTasks.length) {
        cells.push(`<Cell ss:StyleID="sLegendNote"><Data ss:Type="String">Petunjuk warna:</Data></Cell>`);
        cells.push(`<Cell ss:StyleID="sTargetEmpty"><Data ss:Type="String">Abu-abu = Range Formula Baris</Data></Cell>`);
      } else if (ri === kpiTasks.length + 1) {
        cells.push(`<Cell ss:StyleID="sLegendNote"><Data ss:Type="String">Lihat tab Panduan_Task →</Data></Cell>`);
        cells.push(`<Cell ss:StyleID="sFlagYellow"><Data ss:Type="String">Berwarna = Sel Jawaban KPI</Data></Cell>`);
      }
    }
    rowsXml.push(`<Row ss:Height="20">${cells.join("")}</Row>`);
  }

  const verRule = EXCEL_COMPAT_RULES[excelVer] || EXCEL_COMPAT_RULES["Microsoft 365"];
  const guideRows: string[] = [
    `<Row ss:Height="28"><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">BRIEF TUGAS — ${xmlEscExcel(projectTitle)}</Data></Cell><Cell ss:StyleID="sRawHeader"/><Cell ss:StyleID="sRawHeader"/><Cell ss:StyleID="sRawHeader"/></Row>`,
    `<Row ss:Height="22"><Cell ss:StyleID="sTargetHeadIndigo"><Data ss:Type="String">A. PROJECT OVERVIEW</Data></Cell><Cell ss:StyleID="sTargetHeadIndigo"/><Cell ss:StyleID="sTargetHeadIndigo"/><Cell ss:StyleID="sTargetHeadIndigo"/></Row>`,
    `<Row ss:Height="20"><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Perusahaan</Data></Cell><Cell ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.companyName || "-")}</Data></Cell><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Periode</Data></Cell><Cell ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.reportingPeriod || "-")}${story?.cutOffDate ? ` (Cut-Off: ${story.cutOffDate})` : ""}</Data></Cell></Row>`,
    `<Row ss:Height="20"><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Fungsi Bisnis</Data></Cell><Cell ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.industry || "-")}</Data></Cell><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Stakeholder</Data></Cell><Cell ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(`${story?.stakeholderName || "Stakeholder"}${story?.stakeholderRole ? ` (${story.stakeholderRole})` : ""}`)}</Data></Cell></Row>`,
    `<Row ss:Height="20"><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Peranmu</Data></Cell><Cell ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.userRole || "Excel Business Analyst")}</Data></Cell><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Fokus Kasus</Data></Cell><Cell ss:StyleID="sFlagBlue"><Data ss:Type="String">${xmlEscExcel(story?.problemFocusTag || "Business Simulation")}</Data></Cell></Row>`,
    `<Row ss:Height="10"><Cell/><Cell/><Cell/><Cell/></Row>`,
    `<Row ss:Height="22"><Cell ss:StyleID="sTargetHeadIndigo"><Data ss:Type="String">B. COMPANY BACKGROUND</Data></Cell><Cell ss:StyleID="sTargetHeadIndigo"/><Cell ss:StyleID="sTargetHeadIndigo"/><Cell ss:StyleID="sTargetHeadIndigo"/></Row>`,
    `<Row ss:Height="42"><Cell ss:MergeAcross="3" ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.companyBackground || "Perusahaan sedang menjalankan evaluasi operasional dan keuangan untuk mendukung pengambilan keputusan manajemen.")}</Data></Cell></Row>`,
    `<Row ss:Height="22"><Cell ss:StyleID="sTargetHeadIndigo"><Data ss:Type="String">C. CURRENT BUSINESS SITUATION</Data></Cell><Cell ss:StyleID="sTargetHeadIndigo"/><Cell ss:StyleID="sTargetHeadIndigo"/><Cell ss:StyleID="sTargetHeadIndigo"/></Row>`,
    `<Row ss:Height="42"><Cell ss:MergeAcross="3" ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.currentSituation || "Pada peninjauan periode terakhir ditemukan kondisi yang membutuhkan pemeriksaan data lebih rinci.")}</Data></Cell></Row>`,
    `<Row ss:Height="22"><Cell ss:StyleID="sTargetHeadAmber"><Data ss:Type="String">D. MAIN BUSINESS PROBLEM</Data></Cell><Cell ss:StyleID="sTargetHeadAmber"/><Cell ss:StyleID="sTargetHeadAmber"/><Cell ss:StyleID="sTargetHeadAmber"/></Row>`,
    `<Row ss:Height="42"><Cell ss:MergeAcross="3" ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.businessProblem || "Stakeholder membutuhkan analisis yang terstruktur, akurat, dan dapat ditelusuri ke data sumber.")}</Data></Cell></Row>`,
    `<Row ss:Height="22"><Cell ss:StyleID="sTargetHeadEmerald"><Data ss:Type="String">E. YOUR ASSIGNMENT</Data></Cell><Cell ss:StyleID="sTargetHeadEmerald"/><Cell ss:StyleID="sTargetHeadEmerald"/><Cell ss:StyleID="sTargetHeadEmerald"/></Row>`,
    `<Row ss:Height="40"><Cell ss:MergeAcross="3" ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.assignment || "Siapkan analisis, ringkasan, dan indikator keputusan sesuai target di bawah ini untuk ditinjau oleh stakeholder.")}</Data></Cell></Row>`,
    `<Row ss:Height="10"><Cell/><Cell/><Cell/><Cell/></Row>`,
    `<Row ss:Height="22"><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">F. TASKS &amp; DELIVERABLES</Data></Cell><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">Lokasi Sel / Kolom</Data></Cell><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">Bobot</Data></Cell><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">Kebutuhan Output Bisnis</Data></Cell></Row>`,
  ];
  let rowColCursor = totalDataCols;
  let kpiRowCursor = 2;
  tasks.forEach((t) => {
    let locText = "";
    if (t.targetType === "row") {
      const cLet = colLetter(rowColCursor++);
      locText = `Kolom ${cLet} (${cLet}2:${cLet}${rows.length + 1}) — sel abu-abu terang`;
    } else {
      const cLet = colLetter(totalDataCols + totalRowTaskCols + 2);
      locText = `Sel ${cLet}${kpiRowCursor++} — sel berwarna (FLAG)`;
    }
    guideRows.push(
      `<Row ss:Height="46">` +
        `<Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">[${t.id.toUpperCase()}] Deliverable</Data></Cell>` +
        `<Cell ss:StyleID="sFlagYellow"><Data ss:Type="String">${xmlEscExcel(locText)}</Data></Cell>` +
        `<Cell ss:StyleID="sDataNum"><Data ss:Type="Number">${t.weight}</Data></Cell>` +
        `<Cell ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(t.label)}</Data></Cell>` +
      `</Row>`
    );
  });

  guideRows.push(
    `<Row ss:Height="10"><Cell/><Cell/><Cell/><Cell/></Row>`,
    `<Row ss:Height="22"><Cell ss:StyleID="sTargetHeadIndigo"><Data ss:Type="String">G. DATASET NOTES &amp; BUSINESS RULES</Data></Cell><Cell ss:StyleID="sTargetHeadIndigo"/><Cell ss:StyleID="sTargetHeadIndigo"/><Cell ss:StyleID="sTargetHeadIndigo"/></Row>`,
    `<Row ss:Height="36"><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Aturan Bisnis</Data></Cell><Cell ss:MergeAcross="2" ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.businessRules || "Gunakan seluruh aturan dan batas waktu (cut-off) yang tercantum pada brief kasus ini.")}</Data></Cell></Row>`,
    `<Row ss:Height="36"><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Catatan Data</Data></Cell><Cell ss:MergeAcross="2" ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(story?.dataNotes || "Data sumber berada pada worksheet utama. Pastikan hasil rekap dapat direkonsiliasi ke data transaksi.")}</Data></Cell></Row>`,
    `<Row ss:Height="30"><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Target Versi Excel</Data></Cell><Cell ss:StyleID="sFlagGreen"><Data ss:Type="String">${xmlEscExcel(verRule.label)}</Data></Cell><Cell ss:MergeAcross="1" ss:StyleID="sWrapText"><Data ss:Type="String">${xmlEscExcel(verRule.altHint)}</Data></Cell></Row>`,
    `<Row ss:Height="10"><Cell/><Cell/><Cell/><Cell/></Row>`,
    `<Row ss:Height="22"><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">H. FUNCTION HINTS (NAMA FUNGSI SAJA)</Data></Cell><Cell ss:MergeAcross="2" ss:StyleID="sFlagBlue"><Data ss:Type="String">${xmlEscExcel((story?.functionHints && story.functionHints.length > 0 ? story.functionHints.join(" · ") : "SUMIFS · COUNTIFS · IF · IFERROR") + "  (tanpa syntax — tentukan sendiri cara penerapannya)")}</Data></Cell></Row>`
  );

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="Calibri" ss:Size="11"/></Style>
  <Style ss:ID="sRawHeader"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#1E293B" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
  <Style ss:ID="sTargetHeadIndigo"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#4338CA" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
  <Style ss:ID="sTargetHeadEmerald"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#047857" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
  <Style ss:ID="sTargetHeadAmber"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#B45309" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
  <Style ss:ID="sKpiHead"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#0F766E" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
  <Style ss:ID="sKpiHeadFlag"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#1E293B"/><Interior ss:Color="#FDE047" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/></Style>
  <Style ss:ID="sDataText"><Font ss:FontName="Calibri" ss:Size="11" ss:Color="#0F172A"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="sDataNum"><Font ss:FontName="Calibri" ss:Size="11" ss:Color="#0F172A"/><Alignment ss:Horizontal="Right"/><NumberFormat ss:Format="#,##0.##"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="sDataInt"><Font ss:FontName="Calibri" ss:Size="11" ss:Color="#0F172A"/><Alignment ss:Horizontal="Right"/><NumberFormat ss:Format="#,##0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="sDataCurrency"><Font ss:FontName="Calibri" ss:Size="11" ss:Color="#0F172A"/><Alignment ss:Horizontal="Right"/><NumberFormat ss:Format="&quot;Rp&quot;#,##0"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="sDataDate"><Font ss:FontName="Calibri" ss:Size="11" ss:Color="#0F172A"/><Alignment ss:Horizontal="Center"/><NumberFormat ss:Format="dd mmm yyyy"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
  <Style ss:ID="sTargetEmpty"><Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/><Font ss:FontName="Calibri" ss:Size="10" ss:Color="#64748B"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
  <Style ss:ID="sFlagYellow"><Interior ss:Color="#FEF9C3" ss:Pattern="Solid"/><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#854D0E"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FACC15"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FACC15"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FACC15"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FACC15"/></Borders></Style>
  <Style ss:ID="sFlagGreen"><Interior ss:Color="#DCFCE7" ss:Pattern="Solid"/><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#166534"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#4ADE80"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#4ADE80"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#4ADE80"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#4ADE80"/></Borders></Style>
  <Style ss:ID="sFlagBlue"><Interior ss:Color="#DBEAFE" ss:Pattern="Solid"/><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#1E40AF"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#60A5FA"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#60A5FA"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#60A5FA"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#60A5FA"/></Borders></Style>
  <Style ss:ID="sKpiLabel"><Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#1E293B"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
  <Style ss:ID="sLegendNote"><Font ss:FontName="Calibri" ss:Size="10" ss:Italic="1" ss:Color="#475569"/></Style>
  <Style ss:ID="sWrapText"><Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/><Alignment ss:Vertical="Center" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
  <Style ss:ID="sSpacer"/>
 </Styles>
 <Worksheet ss:Name="${safeSheet}">
  <Table>
   ${colsXml.join("\n   ")}
   ${rowsXml.join("\n   ")}
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Panduan_Task">
  <Table>
   <Column ss:Width="210"/>
   <Column ss:Width="240"/>
   <Column ss:Width="65"/>
   <Column ss:Width="520"/>
   ${guideRows.join("\n   ")}
  </Table>
 </Worksheet>${includeRefSheet ? `
 <Worksheet ss:Name="Tabel_Referensi">
  <Table>
   <Column ss:Width="150"/>
   <Column ss:Width="105"/>
   <Column ss:Width="145"/>
   <Column ss:Width="130"/>
   <Column ss:Width="110"/>
   <Row ss:Height="26"><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">Tabel A — Referensi Kota &amp; Target (untuk VLOOKUP, XLOOKUP, INDEX+MATCH, IFNA)</Data></Cell><Cell ss:StyleID="sRawHeader"/><Cell ss:StyleID="sRawHeader"/><Cell ss:StyleID="sRawHeader"/></Row>
   <Row ss:Height="22"><Cell ss:StyleID="sTargetHeadIndigo"><Data ss:Type="String">City</Data></Cell><Cell ss:StyleID="sTargetHeadIndigo"><Data ss:Type="String">Kode_Area</Data></Cell><Cell ss:StyleID="sTargetHeadIndigo"><Data ss:Type="String">Regional_Manager</Data></Cell><Cell ss:StyleID="sTargetHeadIndigo"><Data ss:Type="String">Target_Revenue</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sDataText"><Data ss:Type="String">Jakarta</Data></Cell><Cell ss:StyleID="sDataText"><Data ss:Type="String">JKT</Data></Cell><Cell ss:StyleID="sDataText"><Data ss:Type="String">Raka Pratama</Data></Cell><Cell ss:StyleID="sDataCurrency"><Data ss:Type="Number">1500000</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sDataText"><Data ss:Type="String">Bandung</Data></Cell><Cell ss:StyleID="sDataText"><Data ss:Type="String">BDG</Data></Cell><Cell ss:StyleID="sDataText"><Data ss:Type="String">Nadia Kusuma</Data></Cell><Cell ss:StyleID="sDataCurrency"><Data ss:Type="Number">1200000</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sDataText"><Data ss:Type="String">Medan</Data></Cell><Cell ss:StyleID="sDataText"><Data ss:Type="String">MDN</Data></Cell><Cell ss:StyleID="sDataText"><Data ss:Type="String">Bima Siregar</Data></Cell><Cell ss:StyleID="sDataCurrency"><Data ss:Type="Number">1350000</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sDataText"><Data ss:Type="String">Surabaya</Data></Cell><Cell ss:StyleID="sDataText"><Data ss:Type="String">SBY</Data></Cell><Cell ss:StyleID="sDataText"><Data ss:Type="String">Sinta Wijaya</Data></Cell><Cell ss:StyleID="sDataCurrency"><Data ss:Type="Number">1400000</Data></Cell></Row>
   <Row ss:Height="14"/>
   <Row ss:Height="24"><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">Tabel B — Tarif Tunjangan Status (Horizontal, untuk HLOOKUP)</Data></Cell><Cell ss:StyleID="sRawHeader"/><Cell ss:StyleID="sRawHeader"/><Cell ss:StyleID="sRawHeader"/><Cell ss:StyleID="sRawHeader"/></Row>
   <Row ss:Height="22"><Cell ss:StyleID="sTargetHeadEmerald"><Data ss:Type="String">Status</Data></Cell><Cell ss:StyleID="sTargetHeadEmerald"><Data ss:Type="String">Present</Data></Cell><Cell ss:StyleID="sTargetHeadEmerald"><Data ss:Type="String">Late</Data></Cell><Cell ss:StyleID="sTargetHeadEmerald"><Data ss:Type="String">Sick</Data></Cell><Cell ss:StyleID="sTargetHeadEmerald"><Data ss:Type="String">Permit</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sKpiLabel"><Data ss:Type="String">Tunjangan_Hadir</Data></Cell><Cell ss:StyleID="sDataCurrency"><Data ss:Type="Number">150000</Data></Cell><Cell ss:StyleID="sDataCurrency"><Data ss:Type="Number">50000</Data></Cell><Cell ss:StyleID="sDataCurrency"><Data ss:Type="Number">75000</Data></Cell><Cell ss:StyleID="sDataCurrency"><Data ss:Type="Number">100000</Data></Cell></Row>
   <Row ss:Height="14"/>
   <Row ss:Height="24"><Cell ss:StyleID="sRawHeader"><Data ss:Type="String">Tabel C — Daftar Urutan Prioritas Kota (untuk MATCH)</Data></Cell></Row>
   <Row ss:Height="22"><Cell ss:StyleID="sTargetHeadAmber"><Data ss:Type="String">Kota_Prioritas</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sDataText"><Data ss:Type="String">Surabaya</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sDataText"><Data ss:Type="String">Medan</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sDataText"><Data ss:Type="String">Jakarta</Data></Cell></Row>
   <Row ss:Height="20"><Cell ss:StyleID="sDataText"><Data ss:Type="String">Bandung</Data></Cell></Row>
  </Table>
 </Worksheet>` : ""}
</Workbook>`;
}

export default function PlatformAppPage() {
  const [route, setRoute] = useState<RouteKey>("dashboard");
  const [dark, setDark] = useState(false);
  const [sfxEnabled, setSfxEnabledState] = useState(true);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const heroRafRef = useRef<number | null>(null);

  useEffect(() => {
    setSfxEnabledState(getSfxEnabled());
    return () => {
      if (heroRafRef.current !== null) cancelAnimationFrame(heroRafRef.current);
    };
  }, []);

  const toggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabledState(next);
    setSfxEnabled(next);
    if (next) playAchievementUnlock();
    showToast(next ? "Sound Effects aktif (volume lembut 12%)." : "Sound Effects dinonaktifkan.");
  };

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroRef.current) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    if (heroRafRef.current !== null) cancelAnimationFrame(heroRafRef.current);
    heroRafRef.current = requestAnimationFrame(() => {
      heroRef.current?.style.setProperty("--mx", `${x}%`);
      heroRef.current?.style.setProperty("--my", `${y}%`);
    });
  };
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState<string>("");
  const [lang, setLang] = useState<"ID" | "EN">("ID");
  const [notifs, setNotifs] = useState<
    { id: string; title: string; body: string; time: string; read: boolean; targetRoute?: RouteKey }[]
  >([]);
  const pushNotif = (title: string, body: string, targetRoute?: RouteKey) => {
    const id = `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setNotifs((prev) => [{ id, title, body, time, read: false, targetRoute }, ...prev].slice(0, 15));
  };
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    document.title = "FUNCEL : Learn Excel with Fun";
    try {
      const savedSess = localStorage.getItem("funcel_cloud_session");
      if (savedSess) setCloudSession(JSON.parse(savedSess) as CloudSession);
    } catch {
      // ignore
    }
    consumeOAuthSession().then((cloud) => {
      if (!cloud) return;
      setCloudSession(cloud);
      try {
        localStorage.setItem("funcel_cloud_session", JSON.stringify(cloud));
      } catch {
        // ignore
      }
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
  const [learnMode, setLearnMode] = useState<"learn" | "mastery" | "challenge" | "result">("learn");
  const [learnModuleOpen, setLearnModuleOpen] = useState(false);
  const [quickSimFormula, setQuickSimFormula] = useState("");
  const [quickSimFeedback, setQuickSimFeedback] = useState<{ ok: boolean; errCode: string; detail: string; expected: string } | null>(null);
  const [dragStart, setDragStart] = useState<{ r: number; c: number } | null>(null);
  const [dragEnd, setDragEnd] = useState<{ r: number; c: number } | null>(null);
  const [isDraggingCells, setIsDraggingCells] = useState(false);
  const [quickDragStart, setQuickDragStart] = useState<{ r: number; c: number } | null>(null);
  const [quickDragEnd, setQuickDragEnd] = useState<{ r: number; c: number } | null>(null);
  const [isQuickDragging, setIsQuickDragging] = useState(false);
  const [lastResultView, setLastResultView] = useState<{
    type: "mastery" | "challenge";
    moduleId: string;
    moduleTitle: string;
    score: number;
    correct: number;
    total: number;
    passed: boolean;
    passingScore: number;
    items: { id: string; prompt: string; options: string[]; answer: number; chosen: number; explain: string }[];
  } | null>(null);
  const [assessmentHistory, setAssessmentHistory] = useState<Record<string, { score: number; correct: number; total: number; passed: boolean; date: string; type: "mastery" | "challenge" }>>({});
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
  const uploadedFileRef = useRef<{ name: string; size: number; bytes: Uint8Array } | null>(null);
  const [selectedAssessment, setSelectedAssessment] = useState<AssessmentResult | null>(null);
  const [isAssessing, setIsAssessing] = useState(false);
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});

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
  const [achStatus, setAchStatus] = useState<"all" | "earned" | "locked">("all");
  const [selectedAch, setSelectedAch] = useState<Achievement | null>(null);

  // Leaderboard & Cloud Sync state
  const [lbCat, setLbCat] = useState<string>("Project Performance");
  const [lbPeriod, setLbPeriod] = useState<string>("Monthly");
  const [cloudSession, setCloudSession] = useState<CloudSession | null>(null);
  const [cloudReady, setCloudReady] = useState<boolean>(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<"idle" | "syncing" | "synced" | "expired" | "error">("idle");
  const [cloudLastSyncAt, setCloudLastSyncAt] = useState<string>("");
  const [cloudLastError, setCloudLastError] = useState<string>("");
  const [revealReplayKey, setRevealReplayKey] = useState<number>(0);
  const [revealActive, setRevealActive] = useState<boolean>(false);
  const [cloudLbRows, setCloudLbRows] = useState<LeaderboardRow[]>([]);
  const [cloudLbLoading, setCloudLbLoading] = useState<boolean>(false);
  const [projMode, setProjMode] = useState<"role" | "formula">("role");
  const [selectedFormulaPicks, setSelectedFormulaPicks] = useState<string[]>(["XLOOKUP", "TRIM", "PROPER"]);
  const [allowNestingPick, setAllowNestingPick] = useState(false);
  const [timedOutProjNotice, setTimedOutProjNotice] = useState<string>("");

  // Load user & theme on mount
  useEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) === "dark") {
        setDark(true);
        document.documentElement.classList.add("dark");
      }
      const savedLang = localStorage.getItem("funcel_lang");
      if (savedLang === "ID" || savedLang === "EN") setLang(savedLang);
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

  // Live countdown ticker for active project when NOT paused (auto-fail cleanly on timeout, zero saved record!)
  useEffect(() => {
    if (!prog.activeProject || prog.activeProject.paused) return;
    const id = setInterval(() => {
      setProg((prev) => {
        if (!prev.activeProject || prev.activeProject.paused) return prev;
        const nextSec = prev.activeProject.remainingSec - 1;
        if (nextSec <= 0) {
          const failedTitle = prev.activeProject.id === "PRJ-FORMULA-CUSTOM"
            ? `Latihan Formula (${(prev.activeProject.customFormulas || []).join(", ")})`
            : PROJECTS.find((p) => p.id === prev.activeProject?.id)?.title || prev.activeProject.id;
          setTimeout(() => {
            setOpenProjectView(false);
            setTimedOutProjNotice(`Waktu habis untuk "${failedTitle}". Proyek dinyatakan gagal dan tidak disimpan ke rekor progresmu — kamu bisa mulai ulang kapan saja.`);
            showToast("Waktu habis! Proyek tidak dicatat ke rekor progres.");
          }, 0);
          return { ...prev, activeProject: null };
        }
        return {
          ...prev,
          activeProject: {
            ...prev.activeProject,
            remainingSec: nextSec,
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
    const a = ALL_ACHIEVEMENTS.find((x) => x.id === badgeId);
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
    setCloudSession(null);
    try {
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem("funcel_cloud_session");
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
  const totalPartsCount = CURRICULUM_MODULES.length;
  const completedPartsCount = (prog.completedLearnIds || []).length;
  const learningPct = Math.round((completedPartsCount / Math.max(1, totalPartsCount)) * 100);
  const earnedList = useMemo(
    () => ALL_ACHIEVEMENTS.filter((a) => prog.earnedBadgeIds.includes(a.id)),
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

  // Strictly enforce all 22 Legendary & Mythical avatar frame unlock requirements
  const effectiveFrameDef = ALL_FRAME_DEFINITIONS.find((f) => f.key === prog.frame);
  const effectiveFrame: AvatarFrame =
    effectiveFrameDef && (!effectiveFrameDef.badgeId || prog.earnedBadgeIds.includes(effectiveFrameDef.badgeId))
      ? effectiveFrameDef.key
      : "default";
  const unlockedFramesCount = ALL_FRAME_DEFINITIONS.filter(
    (f) => !f.badgeId || prog.earnedBadgeIds.includes(f.badgeId)
  ).length;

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
    setDiagnosis({ ...res });
    if (res.ok) {
      playSuccess();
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
      playError();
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
  const activeProjectDef = useMemo(() => {
    if (!prog.activeProject) return null;
    if (prog.activeProject.id === "PRJ-FORMULA-CUSTOM") {
      const fms = (prog.activeProject.customFormulas && prog.activeProject.customFormulas.length > 0)
        ? prog.activeProject.customFormulas
        : ["SUMIFS"];
      const nestTask = prog.activeProject.allowNesting ? buildNestingTask(fms) : null;
      const tasks = nestTask
        ? (() => {
            const remFn = fms.find((fn) => fn !== nestTask.fnA && fn !== nestTask.fnB) || fms[2];
            const remMeta = CURRICULUM_FORMULAS_POOL.find((x) => x.name === remFn);
            return [
              { id: "t1", label: nestTask.label, weight: 60, hint: nestTask.hint },
              { id: "t2", label: remMeta?.taskLabel || "Analisis Data", weight: 40, hint: remMeta?.hint || "Kerjakan sesuai kebutuhan data pada workbook." },
            ];
          })()
        : (() => {
            const baseW = Math.floor(100 / fms.length);
            return fms.map((fn, idx) => {
              const meta = CURRICULUM_FORMULAS_POOL.find((x) => x.name === fn);
              return {
                id: `t${idx + 1}`,
                label: meta?.taskLabel || `Analisis Kolom ${idx + 1}`,
                weight: idx === fms.length - 1 ? 100 - baseW * (fms.length - 1) : baseW,
                hint: meta?.hint || "Selesaikan permintaan data sesuai brief bisnis.",
              };
            });
          })();
      return {
        id: "PRJ-FORMULA-CUSTOM",
        code: "PRJ-CUSTOM",
        title: `Latihan Formula: ${fms.join(" + ")}`,
        level: "Custom" as const,
        durationMin: 35,
        pass: 70,
        skills: fms.join(", "),
        brief: `Simulasi terarah khusus untuk melatih ${fms.length} formula pilihanmu (${fms.join(", ")}). Unduh file Excel (.xls) yang sudah dilengkapi kolom target abu-abu terang & sel flag berwarna.`,
        rewardBadgeId: "a10",
        tasks,
      };
    }
    return PROJECTS.find((p) => p.id === prog.activeProject?.id) || null;
  }, [prog.activeProject?.id, prog.activeProject?.customFormulas, prog.activeProject?.allowNesting]);

  const startCustomFormulaProject = () => {
    if (selectedFormulaPicks.length === 0) {
      showToast("Pilih minimal 1 formula (maksimal 3) terlebih dahulu!");
      return;
    }
    if (prog.activeProject && prog.activeProject.id !== "PRJ-FORMULA-CUSTOM") {
      showToast("Selesaikan atau batalkan proyek aktifmu dulu sebelum memulai latihan baru.");
      return;
    }
    setTimedOutProjNotice("");
    const uniqueSeed = `${user?.email || "guest"}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    setProg((prev) => ({
      ...prev,
      activeProject: {
        id: "PRJ-FORMULA-CUSTOM",
        sessionSeed: uniqueSeed,
        customFormulas: [...selectedFormulaPicks],
        allowNesting: selectedFormulaPicks.length === 3 ? allowNestingPick : false,
        startedAt: Date.now(),
        remainingSec: 35 * 60,
        paused: false,
        pauseCount: 0,
        checkedTasks: [],
        formulaInputs: {},
        verifiedTasks: [],
        aiDeclared: false,
        validationStatus: undefined,
        attemptNumber: 1,
      },
    }));
    setOpenProjectView(true);
    showToast(`Proyek khusus formula (${selectedFormulaPicks.join(", ")}) dimulai!`);
  };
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
          const uniqueSeed = `${user?.email || "guest"}:${p.id}:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
          setProg((prev) => {
            const recentForProj = (prev.recentArchetypeHistory?.[p.id] || []).slice(-8);
            const previewPack = generateProjectPack(p.id, uniqueSeed, {
              recentArchetypeIds: recentForProj,
              excelVer: prev.excelVer,
            });
            const nextHistory = previewPack.archetypeId
              ? [...recentForProj, previewPack.archetypeId].slice(-10)
              : recentForProj;
            return {
            ...prev,
            recentArchetypeHistory: {
              ...(prev.recentArchetypeHistory || {}),
              [p.id]: nextHistory,
            },
            activeProject: {
              id: p.id,
              sessionSeed: uniqueSeed,
              scenarioArchetypeId: previewPack.archetypeId,
              recentArchetypes: recentForProj,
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
          };
          });
          window.setTimeout(() => {
            setGenProject(null);
            pushNotif(
              lang === "ID" ? "Kasus Proyek Baru Siap!" : "New Project Case Ready!",
              lang === "ID"
                ? `Variasi kasus unik untuk "${p.title}" selesai dibuat. Klik untuk langsung mengerjakan.`
                : `A fresh unique case for "${p.title}" is ready. Click to open it.`,
              "projects"
            );
            showToast(
              lang === "ID"
                ? `Kasus baru "${p.title}" siap dikerjakan!`
                : `New case "${p.title}" is ready!`
            );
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
    const aiPenalty = prog.activeProject.aiDeclared ? AI_USAGE_PENALTY : 0;
    const finalScore = Math.max(0, rawScore - pausePenalty - aiPenalty);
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

  const shareTextFor = (a: Achievement) => {
    const pts = RARITY_POINTS[a.rarity];
    const cleanDesc = a.desc.replace(/\.+$/, "");
    const intro =
      a.rarity === "Mythical"
        ? `✨ PENCAPAIAN MYTHICAL! Aku baru saja meraih badge "${a.title}" (+${pts} pts) di FUNCEL!`
        : a.rarity === "Legendary"
          ? `🏆 PENCAPAIAN LEGENDARY! Aku baru saja meraih badge "${a.title}" (+${pts} pts) di FUNCEL!`
          : `🎉 Aku baru saja mendapatkan badge ${a.rarity} "${a.title}" (+${pts} pts) di FUNCEL!`;
    return `${intro}\n\nDidapatkan dari: ${cleanDesc}.\nYuk asah skill Excel lewat studi kasus bisnis nyata di excel-competency-platform.vercel.app 🚀\n\n#FUNCEL #BelajarExcel #ExcelIndonesia #Achievement`;
  };

  const drawWrappedCanvasText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    maxLines: number,
    align: CanvasTextAlign = "left"
  ): number => {
    ctx.textAlign = align;
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
        if (lines.length >= maxLines) break;
      } else {
        current = test;
      }
    }
    if (lines.length < maxLines && current) lines.push(current);
    if (lines.length === maxLines && words.length > 0) {
      const joined = lines.join(" ");
      if (joined.length < text.length) {
        lines[maxLines - 1] = lines[maxLines - 1].replace(/[.,;:!?\s]+$/, "") + "…";
      }
    }
    lines.forEach((ln, i) => ctx.fillText(ln, x, y + i * lineHeight));
    return y + lines.length * lineHeight;
  };

  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) => {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  };

  const downloadShareTemplate = (a: Achievement, orientation: "portrait" | "landscape") => {
    if (!prog.earnedBadgeIds.includes(a.id)) {
      showToast("Kartu masih terkunci! Raih badge ini dulu untuk mendownload.");
      return;
    }
    const W = orientation === "portrait" ? 1080 : 1920;
    const H = orientation === "portrait" ? 1920 : 1080;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pts = RARITY_POINTS[a.rarity];
    const isMythic = a.rarity === "Mythical";
    const isLeg = a.rarity === "Legendary";
    const isPortrait = orientation === "portrait";
    const learnerName = (displayName || "Learner FUNCEL").trim();
    const earnedDate = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

    // Palette per tier (Mythical > Legendary > Default rarity-tinted)
    const rarityMeta: Record<string, { primary: string; secondary: string; glow: string; bg1: string; bg2: string; seal: string }> = {
      Mythical: {
        primary: "#E879F9",
        secondary: "#38BDF8",
        glow: "rgba(192,132,252,0.48)",
        bg1: "#090418",
        bg2: "#170B33",
        seal: "◆  MYTHICAL TIER  •  MASTERPIECE  ◆",
      },
      Legendary: {
        primary: "#FDE047",
        secondary: "#F59E0B",
        glow: "rgba(251,191,36,0.42)",
        bg1: "#180E03",
        bg2: "#2C1804",
        seal: "★  LEGENDARY TIER  •  PRESTIGE  ★",
      },
      Epic: {
        primary: "#C084FC",
        secondary: "#818CF8",
        glow: "rgba(168,85,247,0.28)",
        bg1: "#0F0A1F",
        bg2: "#1E1438",
        seal: "FUNCEL  •  EPIC ACHIEVEMENT",
      },
      Rare: {
        primary: "#60A5FA",
        secondary: "#38BDF8",
        glow: "rgba(59,130,246,0.28)",
        bg1: "#071226",
        bg2: "#0F254A",
        seal: "FUNCEL  •  RARE ACHIEVEMENT",
      },
      Uncommon: {
        primary: "#34D399",
        secondary: "#2DD4BF",
        glow: "rgba(20,184,166,0.25)",
        bg1: "#051B19",
        bg2: "#0A302C",
        seal: "FUNCEL  •  UNCOMMON ACHIEVEMENT",
      },
      Common: {
        primary: "#94A3B8",
        secondary: "#CBD5E1",
        glow: "rgba(148,163,184,0.2)",
        bg1: "#0B1120",
        bg2: "#162036",
        seal: "FUNCEL  •  ACHIEVEMENT",
      },
    };
    const theme = rarityMeta[a.rarity] || rarityMeta.Common;

    // 1. Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, theme.bg1);
    bgGrad.addColorStop(0.55, theme.bg2);
    bgGrad.addColorStop(1, theme.bg1);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Center medallion coordinates
    const cardCx = isPortrait ? W / 2 : 520;
    const cardCy = isPortrait ? 650 : H / 2 - 10;

    // 3. Rarity-specific atmospheric background overlays
    if (isMythic) {
      // Sweeping dual aurora ribbons
      const aur1 = ctx.createRadialGradient(cardCx - 160, cardCy - 180, 40, cardCx, cardCy, isPortrait ? 760 : 880);
      aur1.addColorStop(0, "rgba(232,121,249,0.40)");
      aur1.addColorStop(0.45, "rgba(56,189,248,0.22)");
      aur1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aur1;
      ctx.fillRect(0, 0, W, H);

      const aur2 = ctx.createRadialGradient(W * 0.84, H * 0.78, 30, W * 0.84, H * 0.78, 680);
      aur2.addColorStop(0, "rgba(253,224,71,0.22)");
      aur2.addColorStop(0.5, "rgba(168,85,247,0.16)");
      aur2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aur2;
      ctx.fillRect(0, 0, W, H);

      // Celestial stardust & 4-point starbursts
      for (let i = 0; i < 95; i++) {
        const sx = ((i * 397 + 113) % 1000) / 1000 * W;
        const sy = ((i * 613 + 71) % 1000) / 1000 * H;
        const sr = (i % 4 === 0 ? 3.2 : 1.6);
        ctx.fillStyle = i % 3 === 0 ? "rgba(253,224,71,0.72)" : i % 2 === 0 ? "rgba(125,211,252,0.7)" : "rgba(245,208,254,0.75)";
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      const drawStar = (x: number, y: number, r: number, color: string) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.24, -r * 0.24);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.24, r * 0.24);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.24, r * 0.24);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.24, -r * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawStar(isPortrait ? 180 : 190, isPortrait ? 270 : 190, 26, "#FDE047");
      drawStar(isPortrait ? 900 : 1710, isPortrait ? 310 : 210, 22, "#7DD3FC");
      drawStar(isPortrait ? 880 : 1680, isPortrait ? 1560 : 860, 24, "#F5D0FE");
      drawStar(isPortrait ? 200 : 230, isPortrait ? 1520 : 880, 18, "#E879F9");
    } else if (isLeg) {
      // Imperial warm radial golden glow
      const goldHalo = ctx.createRadialGradient(cardCx, cardCy, 50, cardCx, cardCy, isPortrait ? 780 : 860);
      goldHalo.addColorStop(0, "rgba(253,224,71,0.36)");
      goldHalo.addColorStop(0.42, "rgba(245,158,11,0.20)");
      goldHalo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = goldHalo;
      ctx.fillRect(0, 0, W, H);

      // 16 rotating-feel golden sunrays behind the medallion
      ctx.save();
      ctx.translate(cardCx, cardCy);
      for (let i = 0; i < 16; i++) {
        ctx.rotate((Math.PI * 2) / 16);
        ctx.fillStyle = i % 2 === 0 ? "rgba(254,240,138,0.065)" : "rgba(245,158,11,0.04)";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-34, -900);
        ctx.lineTo(34, -900);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Warm gold ember flecks
      for (let i = 0; i < 55; i++) {
        const ex = ((i * 521 + 89) % 1000) / 1000 * W;
        const ey = ((i * 337 + 43) % 1000) / 1000 * H;
        ctx.fillStyle = i % 2 === 0 ? "rgba(254,240,138,0.55)" : "rgba(245,158,11,0.45)";
        ctx.beginPath();
        ctx.arc(ex, ey, i % 3 === 0 ? 3.5 : 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Refined default editorial ambient glow + subtle dot grid
      const amb = ctx.createRadialGradient(cardCx, cardCy, 40, cardCx, cardCy, isPortrait ? 650 : 720);
      amb.addColorStop(0, theme.glow);
      amb.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "rgba(255,255,255,0.045)";
      for (let x = 60; x < W; x += 64) {
        for (let y = 60; y < H; y += 64) {
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4. Outer Luxury Frame Borders
    const pad = isPortrait ? 48 : 44;
    if (isMythic) {
      const holoGrad = ctx.createLinearGradient(0, 0, W, H);
      holoGrad.addColorStop(0, "#FF7CE5");
      holoGrad.addColorStop(0.33, "#38BDF8");
      holoGrad.addColorStop(0.66, "#FDE047");
      holoGrad.addColorStop(1, "#A855F7");
      ctx.strokeStyle = holoGrad;
      ctx.lineWidth = 8;
      drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 40);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255,255,255,0.32)";
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, pad + 18, pad + 18, W - (pad + 18) * 2, H - (pad + 18) * 2, 30);
      ctx.stroke();
    } else if (isLeg) {
      const goldGrad = ctx.createLinearGradient(0, 0, W, H);
      goldGrad.addColorStop(0, "#FEF08A");
      goldGrad.addColorStop(0.5, "#D97706");
      goldGrad.addColorStop(1, "#FDE047");
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 7;
      drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 36);
      ctx.stroke();

      ctx.strokeStyle = "rgba(251,191,36,0.38)";
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, pad + 18, pad + 18, W - (pad + 18) * 2, H - (pad + 18) * 2, 26);
      ctx.stroke();

      // Corner gold diamond studs
      const studs: [number, number][] = [
        [pad + 18, pad + 18],
        [W - pad - 18, pad + 18],
        [pad + 18, H - pad - 18],
        [W - pad - 18, H - pad - 18],
      ];
      studs.forEach(([cx, cy]) => {
        ctx.fillStyle = "#FEF08A";
        ctx.beginPath();
        ctx.moveTo(cx, cy - 12);
        ctx.lineTo(cx + 12, cy);
        ctx.lineTo(cx, cy + 12);
        ctx.lineTo(cx - 12, cy);
        ctx.closePath();
        ctx.fill();
      });
    } else {
      ctx.strokeStyle = theme.primary + "66";
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 32);
      ctx.stroke();
    }

    // 5. Badge Medallion Showcase Card (Left in Landscape, Top in Portrait)
    const medW = isPortrait ? 520 : 540;
    const medH = isPortrait ? 640 : 690;
    const medX = cardCx - medW / 2;
    const medY = cardCy - medH / 2;

    // Medallion glass backdrop
    const medFill = ctx.createLinearGradient(medX, medY, medX, medY + medH);
    medFill.addColorStop(0, isMythic ? "rgba(26,11,56,0.92)" : isLeg ? "rgba(44,24,4,0.92)" : "rgba(15,23,42,0.88)");
    medFill.addColorStop(1, "rgba(7,10,20,0.94)");
    ctx.fillStyle = medFill;
    drawRoundedRect(ctx, medX, medY, medW, medH, 38);
    ctx.fill();

    const medBorder = ctx.createLinearGradient(medX, medY, medX + medW, medY + medH);
    if (isMythic) {
      medBorder.addColorStop(0, "#FF7CE5");
      medBorder.addColorStop(0.5, "#38BDF8");
      medBorder.addColorStop(1, "#FDE047");
    } else if (isLeg) {
      medBorder.addColorStop(0, "#FEF08A");
      medBorder.addColorStop(0.5, "#D97706");
      medBorder.addColorStop(1, "#FDE68A");
    } else {
      medBorder.addColorStop(0, theme.primary);
      medBorder.addColorStop(1, theme.secondary);
    }
    ctx.strokeStyle = medBorder;
    ctx.lineWidth = isMythic ? 6 : isLeg ? 5 : 3;
    drawRoundedRect(ctx, medX, medY, medW, medH, 38);
    ctx.stroke();

    // Inner sacred ring / dashed halo around icon
    const iconY = medY + (isPortrait ? 250 : 265);
    ctx.save();
    ctx.strokeStyle = theme.primary + (isMythic || isLeg ? "AA" : "66");
    ctx.lineWidth = isMythic || isLeg ? 3 : 2;
    if (isMythic) {
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(cardCx, iconY, 138, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#38BDF8AA";
      ctx.beginPath();
      ctx.arc(cardCx, iconY, 118, 0, Math.PI * 2);
      ctx.stroke();
    } else if (isLeg) {
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(cardCx, iconY, 130, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = theme.primary + "22";
    ctx.beginPath();
    ctx.arc(cardCx, iconY, 102, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = medBorder;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Rarity label top inside medallion
    ctx.fillStyle = theme.primary;
    ctx.font = "900 22px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${a.rarity.toUpperCase()}  •  +${pts} PTS`, cardCx, medY + 72);

    // Emoji Icon
    ctx.font = "112px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(a.icon || "🏆", cardCx, iconY + 4);
    ctx.textBaseline = "alphabetic";

    // Category pill inside medallion
    ctx.fillStyle = theme.primary + "26";
    drawRoundedRect(ctx, cardCx - 175, medY + medH - 190, 350, 48, 24);
    ctx.fill();
    ctx.strokeStyle = theme.primary + "66";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 18px Inter, Arial, sans-serif";
    ctx.fillText(a.cat.toUpperCase().slice(0, 26), cardCx, medY + medH - 160);

    // Tier seal bottom inside medallion
    ctx.fillStyle = theme.primary;
    ctx.font = "800 17px Inter, Arial, sans-serif";
    ctx.fillText(theme.seal, cardCx, medY + medH - 58);

    // 6. Narrative Copy Block (Below medallion in Portrait, Right side in Landscape)
    const tx = isPortrait ? W / 2 : 910;
    const align: CanvasTextAlign = isPortrait ? "center" : "left";
    const maxTextW = isPortrait ? 860 : 880;
    let curY = isPortrait ? 1090 : 210;

    // Eyebrow pill
    const eyebrowText = "PENCAPAIAN BARU  •  FUNCEL";
    ctx.font = "800 20px Inter, Arial, sans-serif";
    const ebW = ctx.measureText(eyebrowText).width + 52;
    const ebX = isPortrait ? tx - ebW / 2 : tx;
    ctx.fillStyle = theme.primary + "22";
    drawRoundedRect(ctx, ebX, curY - 30, ebW, 44, 22);
    ctx.fill();
    ctx.strokeStyle = theme.primary + "80";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = theme.primary;
    ctx.textAlign = "center";
    ctx.fillText(eyebrowText, ebX + ebW / 2, curY - 1);
    curY += 68;

    // Lead-in sentence
    ctx.fillStyle = "#CBD5E1";
    ctx.font = isPortrait ? "600 32px Inter, Arial, sans-serif" : "600 30px Inter, Arial, sans-serif";
    ctx.textAlign = align;
    ctx.fillText("Aku baru saja mendapatkan badge", tx, curY);
    curY += isPortrait ? 66 : 64;

    // Big Badge Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = isPortrait ? "900 56px Inter, Arial, sans-serif" : "900 54px Inter, Arial, sans-serif";
    curY = drawWrappedCanvasText(ctx, a.title, tx, curY, maxTextW, isPortrait ? 68 : 66, 2, align);
    curY += 22;

    // Story line: what the user actually did to earn it
    ctx.fillStyle = "#E2E8F0";
    ctx.font = isPortrait ? "500 29px Inter, Arial, sans-serif" : "500 27px Inter, Arial, sans-serif";
    const storyLine = `dari menyelesaikan: ${a.desc}`;
    curY = drawWrappedCanvasText(ctx, storyLine, tx, curY + 12, maxTextW, 42, 3, align);
    curY += 46;

    // Stats / metadata pills row
    const pills = [
      { label: "RARITY", val: a.rarity },
      { label: "REWARD", val: `+${pts} PTS` },
      { label: "TANGGAL", val: earnedDate },
    ];
    const pillW = isPortrait ? 268 : 262;
    const pillH = 92;
    const gap = 22;
    const totalPillsW = pillW * 3 + gap * 2;
    const startPillX = isPortrait ? tx - totalPillsW / 2 : tx;
    pills.forEach((p, idx) => {
      const px = startPillX + idx * (pillW + gap);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      drawRoundedRect(ctx, px, curY, pillW, pillH, 18);
      ctx.fill();
      ctx.strokeStyle = theme.primary + "44";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = "#94A3B8";
      ctx.font = "800 15px Inter, Arial, sans-serif";
      ctx.fillText(p.label, px + 22, curY + 34);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 23px Inter, Arial, sans-serif";
      ctx.fillText(p.val.slice(0, 18), px + 22, curY + 68);
    });
    curY += pillH + 58;

    // Divider line
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (isPortrait) {
      ctx.moveTo(140, curY);
      ctx.lineTo(W - 140, curY);
    } else {
      ctx.moveTo(tx, curY);
      ctx.lineTo(W - 120, curY);
    }
    ctx.stroke();
    curY += 54;

    // Learner Credit & Brand Footer
    ctx.textAlign = align;
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 28px Inter, Arial, sans-serif";
    ctx.fillText(`Diraih oleh ${learnerName}`, tx, curY);
    ctx.fillStyle = theme.primary;
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText("FUNCEL : Learn Excel with Fun  •  excel-competency-platform.vercel.app", tx, curY + 38);

    // 7. Export PNG
    canvas.toBlob((blob) => {
      if (!blob) {
        showToast("Gagal membuat gambar template.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `funcel-${a.id}-${a.rarity.toLowerCase()}-${orientation}.png`;
      link.click();
      URL.revokeObjectURL(url);
      showToast(
        orientation === "portrait"
          ? "Template Portrait (IG Story 1080×1920) berhasil diunduh!"
          : "Template Landscape (Presentasi 1920×1080) berhasil diunduh!"
      );
    }, "image/png");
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
    showToast("Kartu badge SVG berhasil diunduh!");
  };

  const copyShareCaption = async (a: Achievement) => {
    try {
      await navigator.clipboard.writeText(shareTextFor(a));
    } catch {
      // noop
    }
    showToast("Caption disalin — siap ditempel di IG Story / LinkedIn / X!");
  };

  // Restore user profile & progress from Supabase on login / new device (union merge — zero progress loss!)
  const hydrateFromCloud = async (sess: CloudSession, showFeedback = false) => {
    setCloudSyncStatus("syncing");
    const snap = await fetchCloudUserSnapshot(sess);
    if (!snap) {
      setCloudSyncStatus("error");
      setCloudLastError("Tidak dapat menjangkau server Supabase");
      setCloudReady(true);
      if (showFeedback) showToast("Gagal terhubung ke cloud. Periksa koneksi internetmu.");
      return;
    }
    if (snap.unauthorized) {
      setCloudSyncStatus("expired");
      setCloudLastError("Token sesi login berakhir — silakan Keluar & Masuk ulang");
      setCloudReady(false);
      if (showFeedback) showToast("Sesi Google berakhir. Silakan Keluar lalu Masuk ulang agar sinkronisasi aktif kembali.");
      return;
    }
    if (snap.refreshedSession) {
      setCloudSession(snap.refreshedSession);
      try {
        localStorage.setItem("funcel_cloud_session", JSON.stringify(snap.refreshedSession));
      } catch {
        // ignore
      }
    }
    if (snap.profile) {
      const p = snap.profile;
      if (p.display_name && p.display_name.trim().length >= 2) {
        setUser((prev) =>
          prev
            ? {
                ...prev,
                name: p.display_name || prev.name,
                initials: p.initials || getInitials(p.display_name || prev.name),
              }
            : prev
        );
        setEditName(p.display_name);
      }
    }
    if (snap.progress || snap.profile) {
      const g = snap.progress || {};
      const p = snap.profile || {};
      setProg((prev) => {
        const mergeArr = (a: string[] = [], b: string[] = []) => Array.from(new Set([...a, ...b]));
        const mergedParts: Record<string, number[]> = { ...prev.completedModuleParts };
        if (g.completed_module_parts) {
          for (const [k, v] of Object.entries(g.completed_module_parts)) {
            if (Array.isArray(v)) {
              mergedParts[k] = Array.from(new Set([...(mergedParts[k] || []), ...v]));
            }
          }
        }
        const projMap = new Map<string, { id: string; score: number; completedAt: string }>();
        for (const pr of [...(g.completed_projects || []), ...prev.completedProjects]) {
          const existing = projMap.get(pr.id);
          if (!existing || pr.score >= existing.score) projMap.set(pr.id, pr);
        }
        return {
          ...prev,
          completedModuleParts: mergedParts,
          solvedModules: mergeArr(prev.solvedModules, g.solved_modules || []),
          completedLearnIds: mergeArr(prev.completedLearnIds, g.completed_learn_ids || []),
          masteredModuleIds: mergeArr(prev.masteredModuleIds, g.mastered_module_ids || []),
          frameEquipHistory: Array.from(
            new Map(
              [
                ...(prev.frameEquipHistory || []),
                ...(Array.isArray(g.frame_equip_history)
                  ? g.frame_equip_history.map((item) =>
                      typeof item === "string"
                        ? { frameId: item, date: new Date().toISOString().slice(0, 10) }
                        : item
                    )
                  : []),
              ].map((x) => [x.frameId, x])
            ).values()
          ),
          completedProjects: Array.from(projMap.values()),
          earnedBadgeIds: mergeArr(prev.earnedBadgeIds, g.earned_badge_ids || []),
          revealedBadgeIds: mergeArr(prev.revealedBadgeIds || [], g.revealed_badge_ids || []),
          streakDays: Math.max(prev.streakDays, g.streak_days || 0),
          // Cloud-wins for profile settings so Laptop & HP always converge cleanly
          highlighted: Array.isArray(p.highlighted_badges) && p.highlighted_badges.length > 0
            ? p.highlighted_badges.slice(0, 3)
            : prev.highlighted,
          lbOptIn: typeof p.lb_opt_in === "boolean" ? p.lb_opt_in : prev.lbOptIn,
          excelVer: p.excel_ver || prev.excelVer,
          avatarIcon: typeof p.avatar_icon === "string" && p.avatar_icon.length > 0
            ? p.avatar_icon
            : (prev.avatarIcon || ""),
          frame: p.avatar_frame && p.avatar_frame !== "default"
            ? (p.avatar_frame as AvatarFrame)
            : prev.frame,
        };
      });
    }
    setCloudReady(true);
    setCloudSyncStatus("synced");
    setCloudLastError("");
    setCloudLastSyncAt(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    if (showFeedback) showToast("Progres berhasil disinkronkan dari cloud!");
  };

  const cloudHydratedRef = useRef<string>("");
  useEffect(() => {
    if (!cloudSession || !isRegistered) return;
    if (cloudHydratedRef.current === cloudSession.userId) return;
    cloudHydratedRef.current = cloudSession.userId;
    hydrateFromCloud(cloudSession, false);
  }, [cloudSession, isRegistered]);

  // Trigger 3D Badge Card Reveal + Web Audio SFX on first view of an earned badge
  useEffect(() => {
    if (!selectedAch) {
      setRevealActive(false);
      return;
    }
    const isUnlocked = prog.earnedBadgeIds.includes(selectedAch.id);
    const alreadyRevealed = (prog.revealedBadgeIds || []).includes(selectedAch.id);
    if (!isUnlocked) {
      setRevealActive(false);
      return;
    }
    if (!alreadyRevealed || revealReplayKey > 0) {
      setRevealActive(true);
      playBadgeReveal(selectedAch.rarity);
      const r = selectedAch.rarity.toLowerCase();
      const dur = r === "mythical" ? 2100 : r === "legendary" ? 1800 : r === "epic" ? 1450 : 1150;
      const t = setTimeout(() => {
        if (!alreadyRevealed) {
          setProg((prev) => ({
            ...prev,
            revealedBadgeIds: Array.from(new Set([...(prev.revealedBadgeIds || []), selectedAch.id])),
          }));
        }
      }, dur);
      return () => clearTimeout(t);
    }
    setRevealActive(false);
  }, [selectedAch?.id, revealReplayKey]);

  // Re-pull cloud snapshot automatically whenever user switches back to this tab / device
  useEffect(() => {
    if (!cloudSession || !isRegistered) return;
    const onFocus = () => {
      if (document.visibilityState === "visible") {
        hydrateFromCloud(cloudSession, false);
      }
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [cloudSession, isRegistered]);

  // Centralized Auto-Unlock Evaluator for all real-data-backed badges (zero fake unlocks for BLOCKED telemetry badges!)
  useEffect(() => {
    if (!isRegistered) return;
    const toUnlock: string[] = [];
    const earnedSet = new Set(prog.earnedBadgeIds);
    const masteredSet = new Set(prog.masteredModuleIds || []);
    const equipHist = new Set((prog.frameEquipHistory || []).map((x) => x.frameId));

    // 0. Ensure a1 unlocks naturally on first Learn milestone
    const hasFirstLearn =
      Object.values(prog.completedModuleParts).reduce((s, arr) => s + arr.length, 0) >= 1 ||
      (prog.completedLearnIds || []).length >= 1 ||
      prog.solvedModules.length >= 1 ||
      masteredSet.size >= 1;
    if (!earnedSet.has("a1") && hasFirstLearn) {
      toUnlock.push("a1");
    }

    // 1. Existing a1-a39 badges with real progressKey metrics
    for (const a of ACHIEVEMENTS) {
      if (earnedSet.has(a.id)) continue;
      if (a.progressKey && a.progressTarget && a.progressTarget > 0) {
        let cur = 0;
        if (a.progressKey === "modules_solved") cur = Math.max(prog.solvedModules.length, masteredSet.size);
        else if (a.progressKey === "projects_passed") cur = prog.completedProjects.length;
        else if (a.progressKey === "streak_days") cur = prog.streakDays;
        else if (a.progressKey === "points_total") cur = earnedPoints;
        else if (a.progressKey === "badges_earned") cur = prog.earnedBadgeIds.length;
        if (cur >= a.progressTarget) toUnlock.push(a.id);
      }
    }

    // 2. Ready Expansion badges (a40, a50, a52, a56)
    if (!earnedSet.has("a40") && CORE_SIX_MODULE_IDS.every((mid) => masteredSet.has(mid))) {
      toUnlock.push("a40");
    }
    if (!earnedSet.has("a52") && masteredSet.size >= FULL_CURRICULUM_MODULE_COUNT) {
      toUnlock.push("a52");
    }
    if (!earnedSet.has("a50") && equipHist.size >= 3) {
      toUnlock.push("a50");
    }
    const legIds = ["a40", "a41", "a42", "a43", "a44", "a45", "a46", "a47", "a48", "a49", "a50", "a51"];
    if (!earnedSet.has("a56") && legIds.every((id) => earnedSet.has(id))) {
      toUnlock.push("a56");
    }

    if (toUnlock.length > 0) {
      setProg((prev) => {
        const nextSet = new Set(prev.earnedBadgeIds);
        let changed = false;
        for (const id of toUnlock) {
          if (!nextSet.has(id)) {
            nextSet.add(id);
            changed = true;
          }
        }
        return changed ? { ...prev, earnedBadgeIds: Array.from(nextSet) } : prev;
      });
      const firstBadge = ALL_ACHIEVEMENTS.find((x) => x.id === toUnlock[0]);
      if (firstBadge) {
        const msg =
          toUnlock.length === 1
            ? `Selamat! Badge "${firstBadge.title}" (+${RARITY_POINTS[firstBadge.rarity]} pts) berhasil terbuka!`
            : `${toUnlock.length} badge baru berhasil terbuka! Cek koleksimu di Achievements.`;
        showToast(`🏆 ${msg}`);
        pushNotif(
          lang === "ID" ? "🏆 Badge Baru Terbuka!" : "🏆 New Badge Unlocked!",
          msg,
          "achievements"
        );
      }
    }
  }, [
    isRegistered,
    prog.solvedModules.length,
    prog.masteredModuleIds,
    prog.completedProjects.length,
    prog.streakDays,
    prog.earnedBadgeIds,
    prog.frameEquipHistory,
    earnedPoints,
  ]);

  // Sync current registered user snapshot to Supabase for global Leaderboard & cross-device persistence
  useEffect(() => {
    if (!cloudSession || !isRegistered || !cloudReady) return;
    const timer = setTimeout(() => {
      setCloudSyncStatus("syncing");
      syncCloudUserSnapshot(cloudSession, {
        display_name: displayName,
        email: user?.email || cloudSession.email,
        initials: displayInitials,
        avatar_frame: effectiveFrame,
        avatar_icon: prog.avatarIcon || "",
        excel_ver: prog.excelVer,
        lb_opt_in: prog.lbOptIn,
        highlighted_badges: prog.highlighted,
        completed_module_parts: prog.completedModuleParts,
        solved_modules: prog.solvedModules,
        completed_learn_ids: prog.completedLearnIds,
        mastered_module_ids: prog.masteredModuleIds,
        frame_equip_history: (prog.frameEquipHistory || []).map((x) => x.frameId),
        completed_projects: prog.completedProjects,
        earned_badge_ids: prog.earnedBadgeIds,
        revealed_badge_ids: prog.revealedBadgeIds || [],
        streak_days: prog.streakDays,
        total_points: earnedPoints,
        avg_project_score: avgProjectScore,
      }).then((ok) => {
        setCloudSyncStatus(ok ? "synced" : "error");
        if (ok) {
          setCloudLastError("");
          setCloudLastSyncAt(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
        } else {
          setCloudLastError("Gagal menyimpan ke Supabase (cek koneksi / sesi)");
        }
        if (ok && route === "leaderboard") {
          fetchCloudLeaderboard().then(setCloudLbRows);
        }
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [
    cloudSession,
    isRegistered,
    cloudReady,
    displayName,
    displayInitials,
    effectiveFrame,
    prog.avatarIcon,
    prog.excelVer,
    prog.lbOptIn,
    prog.highlighted,
    prog.completedModuleParts,
    prog.solvedModules,
    prog.completedLearnIds,
    prog.masteredModuleIds,
    prog.frameEquipHistory,
    prog.completedProjects,
    prog.earnedBadgeIds,
    prog.revealedBadgeIds,
    prog.streakDays,
    earnedPoints,
    avgProjectScore,
    user?.email,
    route,
  ]);

  // Fetch global Leaderboard rows from Supabase when opening leaderboard
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    if (route !== "leaderboard" && cloudLbRows.length > 0) return;
    setCloudLbLoading(true);
    fetchCloudLeaderboard()
      .then((rows) => setCloudLbRows(rows))
      .finally(() => setCloudLbLoading(false));
  }, [route]);

  const filteredAch = useMemo(
    () =>
      ALL_ACHIEVEMENTS.filter((a) => {
        const catOk = achCat === "All" || a.cat === achCat;
        const isEarned = prog.earnedBadgeIds.includes(a.id);
        const statusOk = achStatus === "all" || (achStatus === "earned" ? isEarned : !isEarned);
        return catOk && statusOk;
      }),
    [achCat, achStatus, prog.earnedBadgeIds]
  );

  // Global Supabase Leaderboard merged with current user (ZERO fake users!)
  const realLbRows = useMemo(() => {
    const scoreForSelf =
      lbCat === "Achievement Points"
        ? earnedPoints
        : lbCat === "Consistent Progress"
          ? prog.streakDays
          : avgProjectScore ?? 0;
    const formatScore = (num: number | null) =>
      lbCat === "Achievement Points"
        ? `${num ?? 0} pts`
        : lbCat === "Consistent Progress"
          ? `${num ?? 0} hari`
          : lbCat === "Competency Mastery"
            ? num !== null
              ? `${num}`
              : "—"
            : `${num ?? 0}`;

    const rows: {
      id: string;
      name: string;
      initials: string;
      frame: AvatarFrame;
      scoreNum: number;
      score: string;
      me: boolean;
      badges: string[];
    }[] = [];

    const selfUid = cloudSession?.userId || "";
    const mappedCloud = cloudLbRows.map((c) => {
      const isMe = Boolean(selfUid && c.user_id === selfUid);
      const rawScore =
        lbCat === "Achievement Points"
          ? c.total_points || 0
          : lbCat === "Consistent Progress"
            ? c.streak_days || 0
            : c.avg_project_score ?? 0;
      const validFrame = ALL_FRAME_DEFINITIONS.some((f) => f.key === c.avatar_frame)
        ? (c.avatar_frame as AvatarFrame)
        : "default";
      return {
        id: c.user_id,
        name: isMe ? displayName : c.display_name,
        initials: isMe ? displayInitials : c.initials || getInitials(c.display_name),
        frame: isMe ? effectiveFrame : validFrame,
        scoreNum: Number(rawScore) || 0,
        score: formatScore(rawScore),
        me: isMe,
        badges: isMe ? prog.highlighted : Array.isArray(c.highlighted_badges) ? c.highlighted_badges.slice(0, 3) : [],
      };
    });

    rows.push(...mappedCloud);

    const hasSelf = rows.some((r) => r.me);
    if (prog.lbOptIn && !hasSelf) {
      rows.push({
        id: "self-local",
        name: displayName,
        initials: displayInitials,
        frame: effectiveFrame,
        scoreNum: scoreForSelf,
        score:
          lbCat === "Accuracy & Efficiency"
            ? `${prog.solvedModules.length}/${CURRICULUM_MODULES.length}`
            : formatScore(lbCat === "Competency Mastery" ? avgProjectScore : scoreForSelf),
        me: true,
        badges: prog.highlighted,
      });
    }

    rows.sort((a, b) => b.scoreNum - a.scoreNum);
    return rows;
  }, [
    prog.lbOptIn,
    lbCat,
    earnedPoints,
    prog.streakDays,
    avgProjectScore,
    prog.solvedModules.length,
    displayName,
    displayInitials,
    effectiveFrame,
    prog.highlighted,
    cloudLbRows,
    cloudSession,
  ]);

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
          {NAV_ITEMS.map((item) => {
            const lockedByProj = Boolean(prog.activeProject) && item.key !== "projects";
            return (
              <button
                key={item.key}
                onClick={() => {
                  if (lockedByProj) {
                    showToast("Selesaikan atau batalkan projek aktif terlebih dahulu sebelum pindah menu.");
                    return;
                  }
                  setRoute(item.key);
                  if (item.key !== "projects") setOpenProjectView(false);
                  setMobileNav(false);
                }}
                className={`bouncy-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left ${
                  route === item.key
                    ? "bg-brand-light text-white shadow-md"
                    : lockedByProj
                      ? "opacity-45 cursor-not-allowed"
                      : "hover:bg-indigo-50/70 dark:hover:bg-slate-800/70"
                }`}
              >
                <span className="w-5 text-center">{lockedByProj ? "🔒" : item.icon}</span>
                <span className="truncate flex-1">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200/70 dark:border-slate-700/60 space-y-3">
          <div className="flex items-center gap-2.5">
            <AvatarWithFrame initials={displayInitials} frame={effectiveFrame} size="sm" avatarIcon={prog.avatarIcon || ""} />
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
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
            <Link
              href="/"
              className="text-brand-light dark:text-brand-dark hover:underline"
            >
              {lang === "ID" ? "← Landing Page" : "← Home"}
            </Link>
            <Link
              href="/privacy"
              className="text-slate-500 hover:text-brand-light dark:hover:text-brand-dark hover:underline"
            >
              Privacy Policy
            </Link>
          </div>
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
                title={lang === "ID" ? "Notifikasi" : "Notifications"}
                className="bouncy-btn relative w-8 h-8 rounded-full glass-card flex items-center justify-center text-xs font-bold"
              >
                🔔
                {notifs.some((n) => !n.read) && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 glass-card rounded-2xl p-3.5 shadow-2xl z-40 space-y-2 text-xs">
                  <div className="flex justify-between items-center font-extrabold">
                    <span>{lang === "ID" ? "Notifikasi" : "Notifications"}</span>
                    <div className="flex items-center gap-2">
                      {notifs.some((n) => !n.read) && (
                        <button
                          onClick={() => setNotifs((prev) => prev.map((n) => ({ ...n, read: true })))}
                          className="text-[10px] font-bold text-brand-light hover:underline"
                        >
                          {lang === "ID" ? "Tandai dibaca" : "Mark all read"}
                        </button>
                      )}
                      <button onClick={() => setNotifOpen(false)} className="text-slate-400">✕</button>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifs.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          setNotifs((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                          if (n.targetRoute) {
                            setRoute(n.targetRoute);
                            if (n.targetRoute === "projects" && prog.activeProject) setOpenProjectView(true);
                          }
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border transition ${
                          n.read
                            ? "bg-white/40 dark:bg-slate-800/30 border-transparent"
                            : "bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-700/60"
                        }`}
                      >
                        <div className="flex justify-between gap-2">
                          <span className="font-bold">{n.title}</span>
                          <span className="text-[10px] text-slate-400 shrink-0">{n.time}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{n.body}</div>
                      </button>
                    ))}
                    <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-800/40">
                      <div className="font-bold">
                        {lang === "ID" ? "Pengingat Progresmu" : "Your Progress Reminder"}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                        {lang === "ID"
                          ? `Mastery: ${(prog.masteredModuleIds || []).length}/${CURRICULUM_MODULES.length} modul · Badge: ${earnedList.length}/${ALL_ACHIEVEMENTS.length}. Lanjutkan 1 langkah hari ini untuk membuka badge berikutnya!`
                          : `Mastery: ${(prog.masteredModuleIds || []).length}/${CURRICULUM_MODULES.length} modules · Badges: ${earnedList.length}/${ALL_ACHIEVEMENTS.length}. Take one step today to unlock your next badge!`}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={() =>
                setLang((l) => {
                  const next = l === "ID" ? "EN" : "ID";
                  try {
                    localStorage.setItem("funcel_lang", next);
                  } catch {
                    // ignore
                  }
                  return next;
                })
              }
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
                onClick={() => { if (prog.activeProject) { showToast("Selesaikan atau batalkan projek aktif terlebih dahulu sebelum membuka profil."); return; } setRoute("profile"); }}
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
            <div className="space-y-6 ma-page-enter">
              <div
                ref={heroRef}
                onMouseMove={handleHeroPointerMove}
                className="ma-hero-surface rounded-2xl p-5 sm:p-6 transition-colors"
              >
                <h1 className="text-xl sm:text-2xl font-black">
                  {isRegistered ? `Halo, ${displayName}!` : "Selamat datang!"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {completedPartsCount === 0 && prog.completedProjects.length === 0
                    ? (lang === "ID" ? "Akun baru siap dipakai! Mulai dari modul pertama atau buka simulasi proyek." : "Your workspace is ready! Start with module M01 or launch a business simulation.")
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
                    {completedPartsCount} / {totalPartsCount} modul · Mastery: {(prog.masteredModuleIds || []).length}/20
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
                    {earnedList.length} / {ALL_ACHIEVEMENTS.length} badge terbuka
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h2 className="text-base font-extrabold">{lang === "ID" ? "Langkah Berikutnya" : "Next Steps"}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {lang === "ID" ? <>Pilih dari <strong>{CURRICULUM_MODULES.length} modul belajar</strong> (Intermediate &amp; Advanced) atau mulai salah satu dari <strong>{PROJECTS.length} simulasi proyek bisnis</strong>.</> : <>Choose from <strong>{CURRICULUM_MODULES.length} curated modules</strong> (Intermediate &amp; Advanced) or start one of <strong>{PROJECTS.length} business project simulations</strong>.</>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setRoute("learn")}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                    >
                      {lang === "ID" ? `Buka Learn (${CURRICULUM_MODULES.length} Modul) →` : `Open Learn (${CURRICULUM_MODULES.length} Modules) →`}
                    </button>
                    <button
                      onClick={() => setRoute("projects")}
                      className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card"
                    >
                      {lang === "ID" ? `Lihat ${PROJECTS.length} Proyek` : `View ${PROJECTS.length} Projects`}
                    </button>
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">{lang === "ID" ? "Badge Pilihanmu" : "Highlighted Badges"}</h2>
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
                        const a = ALL_ACHIEVEMENTS.find((x) => x.id === id);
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
          {route === "competencies" && (() => {
            const masteredList = prog.masteredModuleIds || [];
            const learningList = prog.completedLearnIds || [];
            return (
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
                    <div className="text-2xl font-black mt-1 text-violetx-light">
                      {masteredList.length} / {CURRICULUM_MODULES.length} Modul
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Mastery Achieved: <strong>{masteredList.length}/{CURRICULUM_MODULES.length}</strong> · Learning Completed: <strong>{learningList.length}/{CURRICULUM_MODULES.length}</strong>
                    </div>
                  </div>
                  <div className="glass-card rounded-2xl p-5">
                    <div className="text-xs font-bold text-slate-500">3. Verification Status</div>
                    <div className="text-2xl font-black mt-1 text-amber-500">
                      {masteredList.length > 0 ? "In Progress" : "Pending (12 bln)"}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">Reassessment berkala tiap 12 bulan — tidak otomatis menggugurkan kompetensi.</div>
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold">
                      Individual Module &amp; Function Proficiency ({CURRICULUM_MODULES.length} Modul)
                    </h2>
                    <span className="text-[11px] font-bold text-slate-500">
                      {CURRICULUM_CATEGORIES.length} kategori · Intermediate &amp; Advanced
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    {CURRICULUM_MODULES.map((m) => {
                      const isMastered = masteredList.includes(m.id);
                      const isLearned = learningList.includes(m.id);
                      return (
                        <div
                          key={m.id}
                          className="p-3.5 rounded-xl bg-white/60 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold text-slate-500">
                              {m.id} · {m.category} · {m.difficulty}
                            </div>
                            <div className="font-bold truncate">{m.title}</div>
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-black ${
                              isMastered
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : isLearned
                                  ? "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                                  : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {isMastered ? "Mastered" : isLearned ? "Learned" : "Not Started"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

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
              setLearnModuleOpen(true);
              setLearnMode("learn");
              setMasteryAnswers({});
              setChallengeAnswers({});
              setMasteryOutcome(null);
              setChallengeOutcome(null);
              setQuickSimFormula("");
              setQuickSimFeedback(null);
              playTabSwitch();
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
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
              playSubmit();
              if (passed) playSuccess(); else playError();
              setAssessmentHistory((prev) => ({
                ...prev,
                [`${activeCurrMod.id}:mastery`]: { score, correct, total: masteryBank.length, passed, date: new Date().toLocaleDateString("id-ID"), type: "mastery" },
              }));
              setLastResultView({
                type: "mastery",
                moduleId: activeCurrMod.id,
                moduleTitle: activeCurrMod.title,
                score,
                correct,
                total: masteryBank.length,
                passed,
                passingScore: 75,
                items: masteryBank.map((q) => ({ ...q, chosen: masteryAnswers[q.id] ?? -1 })),
              });
              setMasteryOutcome({
                score,
                passed,
                msg: passed
                  ? isRegistered
                    ? `Lulus Mastery Assessment (${correct}/5 • ${score}/100)! Status Mastery Achieved tersimpan.`
                    : `Skor latihan ${correct}/5 (${score}/100). Daftar / Masuk gratis untuk menyimpan status Mastery!`
                  : `Belum lulus (${correct}/5 • ${score}/100, minimal 75). Review materi PDF & coba lagi!`,
              });
              setLearnMode("result");
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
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
              playSubmit();
              if (passed) playSuccess(); else playError();
              setAssessmentHistory((prev) => ({
                ...prev,
                [`${activeCurrMod.id}:challenge`]: { score, correct, total: challengeBank.length, passed, date: new Date().toLocaleDateString("id-ID"), type: "challenge" },
              }));
              setLastResultView({
                type: "challenge",
                moduleId: activeCurrMod.id,
                moduleTitle: activeCurrMod.title,
                score,
                correct,
                total: challengeBank.length,
                passed,
                passingScore: 70,
                items: challengeBank.map((q) => ({ ...q, chosen: challengeAnswers[q.id] ?? -1 })),
              });
              setChallengeOutcome({
                score,
                passed,
                msg: passed
                  ? isRegistered
                    ? `Prior Competency Recognized (${correct}/10 • ${score}/100)! Status Mastery Achieved terbuka.`
                    : `Skor preview ${correct}/10 (${score}/100). Daftar / Masuk gratis untuk menyimpan status Mastery!`
                  : `Skor ${correct}/10 (${score}/100, minimal 70). Pelajari lewat jalur Learn & Mastery Assessment.`,
              });
              setLearnMode("result");
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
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

                {/* ASSESSMENT RESULT REVIEW PAGE (PIE CHART + QUESTION REVIEW + REMEDIAL / NEXT / RETAKE) */}
                {learnMode === "result" && lastResultView && (() => {
                  const pct = lastResultView.score;
                  const wrong = lastResultView.total - lastResultView.correct;
                  const r = 46;
                  const circ = 2 * Math.PI * r;
                  const correctLen = (lastResultView.correct / Math.max(1, lastResultView.total)) * circ;
                  const nextModIdx = CURRICULUM_MODULES.findIndex((m) => m.id === lastResultView.moduleId) + 1;
                  const nextMod = nextModIdx > 0 && nextModIdx < CURRICULUM_MODULES.length ? CURRICULUM_MODULES[nextModIdx] : null;
                  return (
                    <div className="space-y-5">
                      <button
                        onClick={() => { setLearnMode("learn"); setLearnModuleOpen(true); playTabSwitch(); }}
                        className="text-xs font-bold text-brand-light hover:underline"
                      >
                        ← Kembali ke Modul {lastResultView.moduleId}
                      </button>

                      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
                        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                          <svg viewBox="0 0 120 120" className="w-36 h-36 -rotate-90">
                            <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(244,63,94,0.35)" strokeWidth="14" />
                            <circle
                              cx="60"
                              cy="60"
                              r={r}
                              fill="none"
                              stroke="#10b981"
                              strokeWidth="14"
                              strokeDasharray={`${correctLen} ${circ}`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <div className={`text-2xl font-black ${lastResultView.passed ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {pct}%
                            </div>
                            <div className="text-[10px] font-bold text-slate-500">SKOR</div>
                          </div>
                        </div>

                        <div className="flex-1 space-y-3 text-center md:text-left">
                          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase">
                            <span className={`px-2.5 py-0.5 rounded-full ${lastResultView.passed ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"}`}>
                              {lastResultView.passed ? "✓ LULUS" : "PERLU REMEDIAL"}
                            </span>
                            <span className="text-slate-500">{lastResultView.type === "mastery" ? "Mastery Assessment" : "Challenge Assessment"} · {lastResultView.moduleId}</span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-black">{lastResultView.moduleTitle}</h2>
                          <div className="flex flex-wrap justify-center md:justify-start gap-3 text-xs font-bold">
                            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              ✓ Benar: {lastResultView.correct} soal
                            </span>
                            <span className="px-3 py-1 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">
                              ✗ Salah: {wrong} soal
                            </span>
                            <span className="px-3 py-1 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              Passing Score: {lastResultView.passingScore}%
                            </span>
                          </div>
                          <div className="flex flex-wrap justify-center md:justify-start gap-2.5 pt-2">
                            {lastResultView.passed && nextMod && (
                              <button
                                onClick={() => selectCurriculumModule(nextMod.id)}
                                className="bouncy-btn px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 text-white"
                              >
                                Lanjut ke {nextMod.id}: {nextMod.title} →
                              </button>
                            )}
                            {!lastResultView.passed && (
                              <button
                                onClick={() => {
                                  if (lastResultView.type === "mastery") { setMasteryAnswers({}); setMasteryOutcome(null); setLearnMode("mastery"); }
                                  else { setChallengeAnswers({}); setChallengeOutcome(null); setLearnMode("challenge"); }
                                  playTabSwitch();
                                }}
                                className="bouncy-btn px-4 py-2 rounded-xl text-xs font-extrabold bg-rose-600 text-white"
                              >
                                ↻ Mulai Remedial Sekarang
                              </button>
                            )}
                            <button
                              onClick={() => {
                                if (lastResultView.type === "mastery") { setMasteryAnswers({}); setMasteryOutcome(null); setLearnMode("mastery"); }
                                else { setChallengeAnswers({}); setChallengeOutcome(null); setLearnMode("challenge"); }
                                playUiClick();
                              }}
                              className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card"
                            >
                              Retake Assessment
                            </button>
                            <button
                              onClick={() => { setLearnMode("learn"); setLearnModuleOpen(false); playTabSwitch(); }}
                              className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card"
                            >
                              Kembali ke Roadmap
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-sm font-extrabold">Review Jawaban &amp; Pembahasan Lengkap</h3>
                        {lastResultView.items.map((item, idx) => {
                          const isCorrect = item.chosen === item.answer;
                          return (
                            <div
                              key={item.id}
                              className={`glass-card rounded-2xl p-4 border-l-4 space-y-2 ${isCorrect ? "border-l-emerald-500" : "border-l-rose-500"}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-xs sm:text-sm font-bold">
                                  {idx + 1}. {item.prompt}
                                </div>
                                <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isCorrect ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/15 text-rose-700 dark:text-rose-300"}`}>
                                  {isCorrect ? "✓ Benar" : "✗ Salah"}
                                </span>
                              </div>
                              <div className="space-y-1">
                                {item.options.map((opt, oi) => {
                                  const picked = item.chosen === oi;
                                  const right = item.answer === oi;
                                  return (
                                    <div
                                      key={oi}
                                      className={`px-3 py-1.5 rounded-lg text-xs border ${
                                        right
                                          ? "bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-400 text-emerald-900 dark:text-emerald-100 font-bold"
                                          : picked && !right
                                            ? "bg-rose-50/90 dark:bg-rose-950/35 border-rose-400 text-rose-900 dark:text-rose-100 font-bold"
                                            : "border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300"
                                      }`}
                                    >
                                      {right ? "✓ " : picked && !right ? "✗ " : "• "}{opt}
                                      {picked && !right && <span className="ml-2 text-[10px] font-semibold">(Pilihan kamu)</span>}
                                      {right && <span className="ml-2 text-[10px] font-semibold">(Jawaban benar)</span>}
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="p-2.5 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                                <strong>Kenapa begitu?</strong> {item.explain}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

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
                    {!learnModuleOpen ? (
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

                    </>
                    ) : (
                    <div className="space-y-4">
                      <button
                        onClick={() => { setLearnModuleOpen(false); playTabSwitch(); }}
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-light hover:underline"
                      >
                        ← Kembali ke Roadmap 20 Modul
                      </button>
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
                                                    {(() => {
                            const ex = getModuleVisualExample(activeCurrMod);
                            return (
                              <div className="mt-3 rounded-xl border border-slate-300/80 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-950 text-[10px]">
                                <div className="bg-emerald-700 text-white px-2.5 py-1 flex items-center justify-between font-bold">
                                  <span>Visual Contoh Nyata ({prog.excelVer})</span>
                                  <span className="font-mono text-emerald-200">Hasil {ex.resultCell} = {ex.resultValue}</span>
                                </div>
                                <div className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 font-mono text-indigo-700 dark:text-indigo-300 overflow-x-auto whitespace-nowrap">
                                  <span className="text-slate-400 mr-1.5">fx</span>{ex.formula}
                                </div>
                                <div className="overflow-x-auto">
                                  <table className="w-full font-mono border-collapse">
                                    <thead>
                                      <tr className="bg-slate-200/70 dark:bg-slate-800/80 text-slate-500 text-[9px]">
                                        <th className="w-6 py-0.5 border-r border-b border-slate-300/70 dark:border-slate-700"></th>
                                        {["A", "B", "C"].map((letter) => (
                                          <th key={letter} className="py-0.5 px-2 border-r border-b border-slate-300/70 dark:border-slate-700 text-center font-extrabold">{letter}</th>
                                        ))}
                                        <th className="py-0.5 px-2 border-b border-slate-300/70 dark:border-slate-700 text-center font-extrabold text-emerald-600">D</th>
                                      </tr>
                                      <tr className="bg-slate-100/80 dark:bg-slate-900/70 font-sans font-bold text-slate-600 dark:text-slate-300">
                                        <th className="py-1 text-center border-r border-b border-slate-200 dark:border-slate-800 text-slate-400 font-mono">1</th>
                                        {ex.columns.map((c) => (
                                          <th key={c} className="px-2 py-1 text-left border-r border-b border-slate-200 dark:border-slate-800">{c}</th>
                                        ))}
                                        <th className="px-2 py-1 text-left border-b border-slate-200 dark:border-slate-800 text-emerald-700 dark:text-emerald-300">Hasil (fx)</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {ex.rows.map((row, ri) => (
                                        <tr key={ri}>
                                          <td className="py-1 text-center border-r border-b border-slate-200 dark:border-slate-800 text-slate-400">{ri + 2}</td>
                                          {row.map((val, ci) => (
                                            <td key={ci} className="px-2 py-1 border-r border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                                              {typeof val === "number" ? val.toLocaleString("id-ID") : val}
                                            </td>
                                          ))}
                                          <td className={`px-2 py-1 border-b border-slate-200 dark:border-slate-800 whitespace-nowrap font-bold ${ri === 0 ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300" : "text-slate-400"}`}>
                                            {ri === 0 ? ex.resultValue : ""}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                                <div className="px-2.5 py-1.5 bg-emerald-50/50 dark:bg-emerald-950/20 text-[10px] text-slate-700 dark:text-slate-300 font-sans">
                                  <strong>Penjelasan:</strong> {ex.explanation}
                                </div>
                              </div>
                            );
                          })()}
                          {(prog.excelVer === "Excel 2019" || prog.excelVer === "Excel 2016 / Older") && (
                            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-300/70 text-[10px] text-amber-800 dark:text-amber-200">
                              💡 <strong>Kompatibilitas {prog.excelVer}:</strong> Gunakan <code>INDEX/MATCH</code>, <code>SUMIFS</code>, atau <code>IFERROR</code> sebagai pengganti fungsi dinamis 365 (seperti <code>XLOOKUP</code> / <code>FILTER</code>).
                            </div>
                          )}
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
                          <div className="pt-1 font-bold text-slate-600 dark:text-slate-300">Quick Practice (Interactive Spreadsheet Simulator):</div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 mb-1.5">
                            {activeCurrMod.practice[0] || "Coba ketik rumus Excel di bawah ini lalu klik Jalankan & Nilai."}
                          </div>
                          {(() => {
                            const ex = getModuleVisualExample(activeCurrMod);
                            const insertRef = (ref: string) => {
                              setQuickSimFormula((prev) => insertSmartCellRef(prev, ref));
                              playUiClick();
                            };
                            return (
                              <>
                                <div className="rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-950 text-[11px]">
                                  <div className="bg-slate-100 dark:bg-slate-900 px-2.5 py-1.5 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-mono font-bold text-[10px]">{ex.resultCell}</span>
                                    <span className="font-mono text-indigo-600 dark:text-indigo-300 font-bold">fx</span>
                                    <input
                                      value={quickSimFormula}
                                      onChange={(e) => setQuickSimFormula(e.target.value)}
                                      placeholder={`Contoh: ${ex.formula}`}
                                      className="flex-1 bg-transparent font-mono focus:outline-none text-[11px]"
                                    />
                                    <button
                                      onClick={() => {
                                        const raw = quickSimFormula.trim().toUpperCase();
                                        const exFnMatch = ex.formula.toUpperCase().match(/^=([A-Z0-9.]+)\(/);
                                        const exFn = exFnMatch ? exFnMatch[1] : "SUM";
                                        const normRaw = raw.replace(/\s+/g, "");
                                        const normEx = ex.formula.trim().toUpperCase().replace(/\s+/g, "");
                                        const altMatch = (prog.excelVer === "Excel 2016 / Older" || prog.excelVer === "Excel 2019") && exFn === "XLOOKUP" && (raw.includes("INDEX(") || raw.includes("VLOOKUP("));
                                        const openP = (raw.match(/\(/g) || []).length;
                                        const closeP = (raw.match(/\)/g) || []).length;
                                        const matchedModFn = activeCurrMod.functions.some((fn) => {
                                          const clean = fn.toUpperCase().split(/[\s(]/)[0].replace(/[^A-Z0-9.]/g, "");
                                          return clean.length >= 2 && raw.includes(clean + "(");
                                        });
                                        if (!raw) {
                                          setQuickSimFeedback({ ok: false, errCode: "#EMPTY!", detail: "Rumus masih kosong. Awali dengan tanda = lalu ketik atau drag sel di tabel.", expected: ex.formula });
                                          playError();
                                        } else if (!raw.startsWith("=")) {
                                          setQuickSimFeedback({ ok: false, errCode: "TEKS BIASA", detail: `Tanpa tanda = di awal, Excel menganggap "${quickSimFormula}" sebagai teks biasa.`, expected: `=${quickSimFormula.trim()}` });
                                          playError();
                                        } else if (openP !== closeP) {
                                          setQuickSimFeedback({ ok: false, errCode: "#VALUE!", detail: `Tanda kurung tidak seimbang: ada ${openP} "(" dan ${closeP} ")".`, expected: ex.formula });
                                          playError();
                                        } else if (raw.includes("XLOOKUP") && (prog.excelVer === "Excel 2016 / Older" || prog.excelVer === "Excel 2019")) {
                                          setQuickSimFeedback({ ok: false, errCode: "#NAME?", detail: `Versi ${prog.excelVer} belum mendukung XLOOKUP sehingga muncul #NAME?!`, expected: "=INDEX(C2:C4,MATCH(A2,A2:A4,0))" });
                                          playError();
                                        } else if (normRaw === normEx || raw.includes(exFn + "(") || altMatch || matchedModFn || (raw.includes("$") && ex.columns.length > 0)) {
                                          setQuickSimFeedback({ ok: true, errCode: ex.resultValue, detail: `Benar! ${ex.explanation}`, expected: ex.formula });
                                          playSuccess();
                                        } else {
                                          setQuickSimFeedback({ ok: false, errCode: "#VALUE!", detail: `Coba gunakan fungsi ${exFn} seperti contoh di samping (contoh: ${ex.formula}).`, expected: ex.formula });
                                          playError();
                                        }
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] shrink-0"
                                    >
                                      Jalankan &amp; Nilai
                                    </button>
                                  </div>
                                  <div
                                    className="overflow-x-auto select-none"
                                    onMouseUp={() => {
                                      if (isQuickDragging && quickDragStart && quickDragEnd) {
                                        const cols = ["A", "B", "C"];
                                        const r1 = Math.min(quickDragStart.r, quickDragEnd.r) + 2;
                                        const r2 = Math.max(quickDragStart.r, quickDragEnd.r) + 2;
                                        const c1 = Math.min(quickDragStart.c, quickDragEnd.c);
                                        const c2 = Math.max(quickDragStart.c, quickDragEnd.c);
                                        const ref = r1 === r2 && c1 === c2
                                          ? `${cols[c1]}${r1}`
                                          : `${cols[c1]}${r1}:${cols[c2]}${r2}`;
                                        insertRef(ref);
                                      }
                                      setIsQuickDragging(false);
                                    }}
                                    onMouseLeave={() => setIsQuickDragging(false)}
                                  >
                                    <table className="w-full font-mono text-[10px] border-collapse">
                                      <thead>
                                        <tr className="bg-slate-200/70 dark:bg-slate-800/80 text-slate-500 text-[9px]">
                                          <th className="w-6 py-0.5 border-r border-b border-slate-300/70 dark:border-slate-700"></th>
                                          {["A", "B", "C"].map((ltr) => (
                                            <th key={ltr} onClick={() => insertRef(`${ltr}2:${ltr}${ex.rows.length + 1}`)} title={`Klik untuk memasukkan ${ltr}2:${ltr}${ex.rows.length + 1}`} className="py-0.5 px-2 border-r border-b border-slate-300/70 dark:border-slate-700 text-center font-extrabold cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50">{ltr}</th>
                                          ))}
                                          <th className="py-0.5 px-2 border-b border-slate-300/70 dark:border-slate-700 text-center font-extrabold text-emerald-600">D</th>
                                        </tr>
                                        <tr className="bg-slate-50 dark:bg-slate-900/60 font-sans font-bold">
                                          <th className="py-1 border-r border-b border-slate-200 dark:border-slate-800 text-slate-400 font-mono">1</th>
                                          {ex.columns.map((c) => (
                                            <th key={c} className="px-2 py-1 text-left border-r border-b border-slate-200 dark:border-slate-800">{c}</th>
                                          ))}
                                          <th className="px-2 py-1 text-left border-b border-slate-200 dark:border-slate-800 text-emerald-700 dark:text-emerald-300">Output</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {ex.rows.map((row, ri) => (
                                          <tr key={ri}>
                                            <td className="py-1 text-center border-r border-b border-slate-200 dark:border-slate-800 text-slate-400">{ri + 2}</td>
                                            {row.map((val, ci) => {
                                              const minR = quickDragStart && quickDragEnd ? Math.min(quickDragStart.r, quickDragEnd.r) : -1;
                                              const maxR = quickDragStart && quickDragEnd ? Math.max(quickDragStart.r, quickDragEnd.r) : -1;
                                              const minC = quickDragStart && quickDragEnd ? Math.min(quickDragStart.c, quickDragEnd.c) : -1;
                                              const maxC = quickDragStart && quickDragEnd ? Math.max(quickDragStart.c, quickDragEnd.c) : -1;
                                              const inDrag = quickDragStart !== null && quickDragEnd !== null && ri >= minR && ri <= maxR && ci >= minC && ci <= maxC;
                                              const borderCls = inDrag
                                                ? `${ri === minR ? "border-t-2 border-t-dashed border-t-sky-400" : ""} ${ri === maxR ? "border-b-2 border-b-dashed border-b-sky-400" : ""} ${ci === minC ? "border-l-2 border-l-dashed border-l-sky-400" : ""} ${ci === maxC ? "border-r-2 border-r-dashed border-r-sky-400" : ""}`
                                                : "";
                                              return (
                                                <td
                                                  key={ci}
                                                  onMouseDown={(e) => {
                                                    e.preventDefault();
                                                    setQuickDragStart({ r: ri, c: ci });
                                                    setQuickDragEnd({ r: ri, c: ci });
                                                    setIsQuickDragging(true);
                                                  }}
                                                  onMouseEnter={() => {
                                                    if (isQuickDragging) setQuickDragEnd({ r: ri, c: ci });
                                                  }}
                                                  className={`px-2 py-1 border-r border-b border-slate-200 dark:border-slate-800 whitespace-nowrap cursor-crosshair ${
                                                    inDrag
                                                      ? `bg-sky-200/45 dark:bg-sky-800/40 ${borderCls}`
                                                      : "hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                                                  }`}
                                                >
                                                  {typeof val === "number" ? val.toLocaleString("id-ID") : val}
                                                </td>
                                              );
                                            })}
                                            <td className={`px-2 py-1 border-b border-slate-200 dark:border-slate-800 font-bold ${ri === 0 && quickSimFeedback ? (quickSimFeedback.ok ? "bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300" : "bg-rose-100/80 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300") : "text-slate-400"}`}>
                                              {ri === 0 ? (quickSimFeedback ? quickSimFeedback.errCode : "Menunggu...") : ""}
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                                {quickSimFeedback && (
                                  <div className={`mt-2 p-2.5 rounded-lg text-[11px] border space-y-1 ${quickSimFeedback.ok ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-900 dark:text-emerald-100" : "bg-rose-50 dark:bg-rose-950/30 border-rose-300 text-rose-900 dark:text-rose-100"}`}>
                                    <div className="font-extrabold">{quickSimFeedback.ok ? `✓ Hasil: ${quickSimFeedback.errCode}` : `✗ Error: ${quickSimFeedback.errCode}`}</div>
                                    <div>{quickSimFeedback.detail}</div>
                                    {!quickSimFeedback.ok && (
                                      <div className="font-mono text-[10px] pt-1">
                                        <strong>Contoh benar:</strong> <code>{quickSimFeedback.expected}</code>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Assessment CTA Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
                        <div className="text-[11px] text-slate-500">
                          Ingin membuka modul lanjutan? Ambil <strong>Mastery Assessment (5 soal)</strong> atau <strong>Challenge Assessment (10 soal)</strong>.
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {assessmentHistory[`${activeCurrMod.id}:mastery`] && (
                            <span className={`px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold self-center ${assessmentHistory[`${activeCurrMod.id}:mastery`].passed ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300"}`}>
                              Terakhir Mastery: {assessmentHistory[`${activeCurrMod.id}:mastery`].score}%
                            </span>
                          )}
                          <button
                            onClick={() => { setMasteryAnswers({}); setMasteryOutcome(null); setLearnMode("mastery"); playTabSwitch(); }}
                            className="bouncy-btn px-4 py-2 rounded-xl text-xs font-extrabold bg-brand-light text-white"
                          >
                            {assessmentHistory[`${activeCurrMod.id}:mastery`] ? "↻ Retake Mastery (5 Soal)" : "🧪 Mastery Assessment (5 Soal)"}
                          </button>
                          <button
                            onClick={() => { setChallengeAnswers({}); setChallengeOutcome(null); setLearnMode("challenge"); playTabSwitch(); }}
                            className="bouncy-btn px-4 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-brand-light to-violetx-light text-white"
                          >
                            {assessmentHistory[`${activeCurrMod.id}:challenge`] ? "↻ Retake Challenge (10 Soal)" : "⚡ Challenge (10 Soal)"}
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

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span>💡 <strong>Tips cepat:</strong> Klik huruf kolom (mis. <code>E</code>) atau <strong>klik &amp; drag sel</strong> di tabel untuk memasukkan referensi sel (mis. <code>E5:E28</code>) langsung ke kolom <code>fx</code>!</span>
                        </div>

                        <div
                          className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white/95 dark:bg-slate-950 select-none"
                          onMouseUp={() => {
                            if (isDraggingCells && dragStart && dragEnd) {
                              const colLtr = (c: number) => String.fromCharCode(65 + c);
                              const r1 = Math.min(dragStart.r, dragEnd.r) + 5;
                              const r2 = Math.max(dragStart.r, dragEnd.r) + 5;
                              const c1 = Math.min(dragStart.c, dragEnd.c);
                              const c2 = Math.max(dragStart.c, dragEnd.c);
                              const ref = r1 === r2 && c1 === c2
                                ? `${colLtr(c1)}${r1}`
                                : `${colLtr(c1)}${r1}:${colLtr(c2)}${r2}`;
                              setFormula((prev) => insertSmartCellRef(prev, ref));
                              playUiClick();
                            }
                            setIsDraggingCells(false);
                          }}
                          onMouseLeave={() => setIsDraggingCells(false)}
                        >
                          <div className="max-h-64 overflow-auto">
                            <table className="w-full text-[11px] font-mono border-collapse min-w-[460px]">
                              <thead className="sticky top-0 z-10">
                                <tr className="bg-slate-200/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                  <th className="w-9 px-2 py-1 text-center border-b border-r border-slate-300 dark:border-slate-700 text-[10px]"></th>
                                  {linkedEx.columns.map((col, idx) => {
                                    const ltr = String.fromCharCode(65 + idx);
                                    const rangeRef = `${ltr}5:${ltr}${4 + linkedEx.rows.length}`;
                                    return (
                                      <th
                                        key={`ltr-${ltr}`}
                                        onClick={() => { setFormula((prev) => insertSmartCellRef(prev, rangeRef)); playUiClick(); }}
                                        title={`Klik untuk menyisipkan range ${rangeRef}`}
                                        className="px-2.5 py-1 text-center font-extrabold text-[10px] border-b border-r last:border-r-0 border-slate-300 dark:border-slate-700 cursor-pointer hover:bg-indigo-200/70 dark:hover:bg-indigo-900/60"
                                      >
                                        {ltr}
                                      </th>
                                    );
                                  })}
                                </tr>
                                <tr className="bg-slate-100 dark:bg-slate-800/90">
                                  <th className="w-9 px-2 py-1.5 text-center border-b border-r border-slate-200 dark:border-slate-700 text-slate-400 text-[10px]">4</th>
                                  {linkedEx.columns.map((col, idx) => (
                                    <th key={col} className={`px-2.5 py-1.5 text-left border-b border-r last:border-r-0 border-slate-200 dark:border-slate-700 font-sans font-bold ${idx === linkedEx.columns.length - 1 ? "bg-indigo-100/80 dark:bg-indigo-900/50 text-brand-light" : "text-slate-600 dark:text-slate-300"}`}>
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {linkedEx.rows.map((row, rIdx) => (
                                  <tr key={rIdx} className={rIdx === 0 ? "bg-indigo-50/40 dark:bg-indigo-950/20" : rIdx % 2 === 1 ? "bg-slate-50/40 dark:bg-slate-900/30" : ""}>
                                    <td className="px-2 py-1 text-center text-slate-400 font-bold border-b border-r border-slate-200/70 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50">{rIdx + 5}</td>
                                    {row.map((val, cIdx) => {
                                      const isTarget = cIdx === row.length - 1 && rIdx === 0;
                                      const minR = dragStart && dragEnd ? Math.min(dragStart.r, dragEnd.r) : -1;
                                      const maxR = dragStart && dragEnd ? Math.max(dragStart.r, dragEnd.r) : -1;
                                      const minC = dragStart && dragEnd ? Math.min(dragStart.c, dragEnd.c) : -1;
                                      const maxC = dragStart && dragEnd ? Math.max(dragStart.c, dragEnd.c) : -1;
                                      const inDrag = dragStart !== null && dragEnd !== null && rIdx >= minR && rIdx <= maxR && cIdx >= minC && cIdx <= maxC;
                                      const dragBorder = inDrag
                                        ? `${rIdx === minR ? "border-t-2 border-t-dashed border-t-sky-400" : ""} ${rIdx === maxR ? "border-b-2 border-b-dashed border-b-sky-400" : ""} ${cIdx === minC ? "border-l-2 border-l-dashed border-l-sky-400" : ""} ${cIdx === maxC ? "border-r-2 border-r-dashed border-r-sky-400" : ""}`
                                        : "";
                                      const showVal = isTarget && diagnosis?.ok && diagnosis.previewValue
                                        ? diagnosis.previewValue
                                        : typeof val === "number" ? val.toLocaleString("id-ID") : val;
                                      return (
                                        <td
                                          key={cIdx}
                                          onMouseDown={(e) => { e.preventDefault(); setDragStart({ r: rIdx, c: cIdx }); setDragEnd({ r: rIdx, c: cIdx }); setIsDraggingCells(true); }}
                                          onMouseEnter={() => { if (isDraggingCells) setDragEnd({ r: rIdx, c: cIdx }); }}
                                          className={`px-2.5 py-1 border-b border-r last:border-r-0 border-slate-200/70 dark:border-slate-800 whitespace-nowrap cursor-crosshair ${
                                            inDrag
                                              ? `bg-sky-200/45 dark:bg-sky-800/40 ${dragBorder}`
                                              : isTarget
                                                ? diagnosis?.ok
                                                  ? "font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/70"
                                                  : "font-bold text-brand-light ring-2 ring-inset ring-brand-light"
                                                : ""
                                          }`}
                                        >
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
                          <button onClick={() => { setHintsUsed((h) => Math.min(h + 1, 3)); playToggle(true); }} disabled={hintsUsed >= 3} className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card disabled:opacity-50">
                            Buka Hint ({hintsUsed}/3)
                          </button>
                          <button onClick={() => { setFormula(""); setDiagnosis(null); setHintsUsed(0); playUiClick(); }} className="bouncy-btn px-3 py-2 rounded-xl text-xs font-bold glass-card text-slate-500">
                            Reset
                          </button>
                          <span className="text-xs font-bold text-slate-500">
                            Batas skor: {scoreCap}/100 · Gagal: {Math.min(modFails, 3)}/3
                          </span>
                        </div>

                        {hintsUsed > 0 && (
                          <div className="space-y-2">
                            {hintsUsed >= 1 && (
                              <div className="p-3 rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-100">
                                <strong>💡 Hint 1 (Fungsi yang Dipakai):</strong> Gunakan fungsi <code>{linkedEx.acceptedFunctions.join(" / ")}</code>. {linkedEx.clue}
                              </div>
                            )}
                            {hintsUsed >= 2 && (
                              <div className="p-3 rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-100">
                                <strong>🧭 Hint 2 (Rentang &amp; Argumen):</strong> Tabel berisi kolom <code>A–{String.fromCharCode(64 + linkedEx.columns.length)}</code> dan baris <code>5–{4 + linkedEx.rows.length}</code>. Minimal butuh <strong>{linkedEx.minArgs} argumen</strong> — klik atau drag sel langsung di tabel agar tidak salah ketik!
                              </div>
                            )}
                            {hintsUsed >= 3 && (
                              <div className="p-3 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-300/80 dark:border-indigo-700 text-xs text-indigo-950 dark:text-indigo-100 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <strong>🔑 Hint 3 (Pola Rumus Benar):</strong> <code className="font-mono font-bold">{linkedEx.exampleFormula}</code>
                                </div>
                                <button
                                  onClick={() => { setFormula(linkedEx.exampleFormula); playUiClick(); }}
                                  className="px-2.5 py-1 rounded-lg bg-brand-light text-white font-bold text-[10px]"
                                >
                                  Salin ke fx
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {modFails >= 3 && !diagnosis?.ok && (
                          <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-700 text-xs text-emerald-900 dark:text-emerald-100 flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <strong>🔓 Referensi Jawaban (3x Gagal):</strong> <code className="font-mono font-bold">{linkedEx.exampleFormula}</code> — {linkedEx.previewExplain}
                            </div>
                            <button
                              onClick={() => { setFormula(linkedEx.exampleFormula); playUiClick(); }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px]"
                            >
                              Coba Rumus Ini
                            </button>
                          </div>
                        )}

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
                const isCustomFormulaProj = activeProjectDef.id === "PRJ-FORMULA-CUSTOM";
                const customFms = (prog.activeProject.customFormulas && prog.activeProject.customFormulas.length > 0)
                  ? prog.activeProject.customFormulas
                  : ["SUMIFS"];
                const customTaskFormulas: Record<string, { prompt: string; prefixes: string[]; example: string; colLabel: string; targetType: "row" | "kpi" }> = {};
                const customNeedsRef = isCustomFormulaProj && customFms.some((fn) => LOOKUP_REF_FORMULAS.has(fn));
                if (isCustomFormulaProj) {
                  const nestTask = prog.activeProject.allowNesting ? buildNestingTask(customFms) : null;
                  if (nestTask) {
                    const remFn = customFms.find((fn) => fn !== nestTask.fnA && fn !== nestTask.fnB) || customFms[2];
                    const remMeta = CURRICULUM_FORMULAS_POOL.find((x) => x.name === remFn);
                    customTaskFormulas.t1 = {
                      prompt: nestTask.hint,
                      prefixes: [nestTask.fnA, nestTask.fnB],
                      example: `=${nestTask.fnA}(${nestTask.fnB}(...))`,
                      colLabel: nestTask.colLabel,
                      targetType: nestTask.targetType,
                    };
                    customTaskFormulas.t2 = {
                      prompt: remMeta?.hint || "Selesaikan permintaan data sesuai brief bisnis.",
                      prefixes: [remFn],
                      example: `=${remFn}(...)`,
                      colLabel: remMeta?.colLabel || "Hasil_Analisis",
                      targetType: remMeta?.targetType || "row",
                    };
                  } else {
                    customFms.forEach((fn, idx) => {
                      const meta = CURRICULUM_FORMULAS_POOL.find((x) => x.name === fn);
                      customTaskFormulas[`t${idx + 1}`] = {
                        prompt: meta?.hint || "Selesaikan permintaan data sesuai brief bisnis.",
                        prefixes: [fn],
                        example: `=${fn}(...)`,
                        colLabel: meta?.colLabel || `Hasil_${idx + 1}`,
                        targetType: meta?.targetType || "row",
                      };
                    });
                  }
                }
                const userSeedPre = prog.activeProject.sessionSeed || `${user?.email || user?.name || "guest-session"}:${prog.activeProject.startedAt}`;
                const customGen = isCustomFormulaProj ? generateCustomFormulaDataset(userSeedPre, customFms) : null;
                const customRows: (string | number)[][] = customGen ? customGen.rows : [];
                if (isCustomFormulaProj && customGen) {
                  const cn = customGen.colNames;
                  const dynHint = (fn: string, fallback: string): string => {
                    if (fn === "IF") return `${customGen.stakeholder} (${customGen.company}) meminta evaluasi otomatis pada kolom ${cn.late}: jika >= ${customGen.lateThresh} tampilkan "Evaluasi", selain itu "Aman".`;
                    if (fn === "IFS") return `Klasifikasikan setiap nilai ${cn.rev}: "High" (>= Rp${customGen.highRevThresh.toLocaleString("id-ID")}), "Medium" (>= Rp${customGen.medRevThresh.toLocaleString("id-ID")}), dan "Low" untuk sisanya.`;
                    if (fn === "TRIM") return `Rapikan data ${cn.name} di ${customGen.company} dengan menghapus spasi berlebih di awal/akhir teks.`;
                    if (fn === "PROPER") return `Ubah penulisan nama pada kolom ${cn.name} agar rapi (huruf kapital di awal tiap kata).`;
                    if (fn === "CLEAN") return `Bersihkan kemungkinan karakter non-cetak tersembunyi pada kolom ${cn.dept}.`;
                    if (fn === "SUMIFS") return `${customGen.company} butuh total ${cn.rev} khusus untuk ${cn.city} = "${customGen.targetCity}" dengan status Late.`;
                    if (fn === "AVERAGEIFS") return `${customGen.stakeholder} meminta rata-rata ${cn.rev} khusus untuk ${cn.city} = "${customGen.targetCity}" dengan status Late.`;
                    if (fn === "COUNTIFS") return `Hitung jumlah transaksi berstatus Late yang memiliki nilai ${cn.late} > ${customGen.lateThresh} menit.`;
                    if (fn === "WORKDAY") return `Tentukan tanggal target penyelesaian tepat ${customGen.workdayOffset} hari kerja setelah ${cn.dStart}.`;
                    if (fn === "SUM") return `${customGen.stakeholder} (${customGen.company}) membutuhkan total keseluruhan dari kolom ${cn.rev}.`;
                    if (fn === "AVERAGE") return `Hitung nilai rata-rata dari kolom ${cn.rev} untuk evaluasi ${customGen.domain}.`;
                    if (fn === "COUNT") return `Hitung berapa baris pada kolom ${cn.late} yang berisi angka valid.`;
                    return fallback;
                  };
                  Object.keys(customTaskFormulas).forEach((tid) => {
                    const firstFn = customTaskFormulas[tid].prefixes[0];
                    if (customTaskFormulas[tid].prefixes.length === 1) {
                      customTaskFormulas[tid].prompt = dynHint(firstFn, customTaskFormulas[tid].prompt);
                    }
                  });
                }
                const lab = isCustomFormulaProj
                  ? {
                      sheets: customNeedsRef ? ["Data_Latihan", "Panduan_Task", "Tabel_Referensi"] : ["Data_Latihan", "Panduan_Task"],
                      headers: customGen ? customGen.headers : ["Emp_ID", "Name_Raw", "Dept_Raw", "City", "Start_Date", "End_Date", "Qty", "Unit_Price", "Revenue", "Late_Min", "Status", "Ref_Code"],
                      rows: customRows,
                      taskFormulas: customTaskFormulas,
                    }
                  : PROJECT_LAB[activeProjectDef.id];
                const ap = prog.activeProject;
                const verifiedList = ap.verifiedTasks || [];
                const formulaInputs = ap.formulaInputs || {};
                const earnedTaskPts = activeProjectDef.tasks.reduce(
                  (s, t) => (verifiedList.includes(t.id) || ap.checkedTasks.includes(t.id) ? s + t.weight : s),
                  0
                );
                const aiPenalty = ap.aiDeclared ? AI_USAGE_PENALTY : 0;
                const estScore = Math.max(0, earnedTaskPts - pausePenalty - aiPenalty);

                const userSeed = ap.sessionSeed || `${user?.email || user?.name || "guest-session"}:${ap.startedAt}`;
                const pack = isCustomFormulaProj
                  ? {
                      seedCode: userSeed.slice(0, 6).toUpperCase(),
                      problemVariantId: "custom-formula",
                      problemFocusTag: `Fokus Formula: ${customFms.join(" + ")}`,
                      companyName: customGen ? customGen.company : "FUNCEL Custom Lab",
                      industry: customGen ? customGen.domain : "Latihan Formula Pilihan",
                      stakeholderName: customGen ? customGen.stakeholder : "Mentor FUNCEL",
                      stakeholderRole: "Lead Spreadsheet Evaluator",
                      storyTitle: `Latihan Formula: ${customFms.join(" + ")}`,
                      storyBackground: `Sesi simulasi khusus yang dibuat otomatis berdasarkan ${customFms.length} formula pilihanmu dari kurikulum M01–M20.`,
                      businessProblem: `Terapkan formula ${customFms.join(", ")} secara tepat pada workbook Excel starter (.xls) yang sudah dilengkapi penanda kolom target dan sel flag KPI.`,
                      kpiTargets: customFms.map((fn) => `Terapkan ${fn} dengan benar pada sel target yang ditandai.`),
                      taskOverrides: {} as Record<string, { label: string; prompt: string; prefixes: string[]; example: string }>,
                      rowCount: customRows.length,
                      columns: lab.headers,
                      previewRows: customRows,
                      csvFile: "",
                    }
                  : generateProjectPack(activeProjectDef.id, userSeed, { recentArchetypeIds: ap.recentArchetypes || [], excelVer: prog.excelVer });

                const downloadStarterCSV = () => {
                  let wbHeaders: string[] = lab.headers;
                  let wbRows: (string | number)[][] = lab.rows;
                  if (!isCustomFormulaProj && pack.csvFile) {
                    const lines = pack.csvFile.split(/\r?\n/).filter((ln) => ln.trim().length > 0);
                    const parseCsvLine = (ln: string) => {
                      const out: string[] = [];
                      let cur = "";
                      let inQ = false;
                      for (let i = 0; i < ln.length; i++) {
                        const ch = ln[i];
                        if (ch === '"') { inQ = !inQ; continue; }
                        if (ch === "," && !inQ) { out.push(cur); cur = ""; continue; }
                        cur += ch;
                      }
                      out.push(cur);
                      return out;
                    };
                    if (lines.length > 1) {
                      wbHeaders = parseCsvLine(lines[0]);
                      wbRows = lines.slice(1).map((ln) => parseCsvLine(ln));
                    }
                  }
                  const excelTasks = activeProjectDef.tasks.map((t) => {
                    const dyn = pack.taskOverrides?.[t.id];
                    const rule = dyn || lab.taskFormulas[t.id];
                    const txt = `${dyn?.label || t.label} ${rule?.prompt || ""}`.toUpperCase();
                    const isKpi = isCustomFormulaProj
                      ? (customTaskFormulas[t.id]?.targetType === "kpi")
                      : /SUMIFS|COUNTIFS|AVERAGEIFS|SUMPRODUCT|COUNTIF|SUMIF|UNIQUE|FILTER|SORT|MEDIAN|TOTAL|RATA-RATA|HITUNG/.test(txt);
                    const colLabel = isCustomFormulaProj
                      ? (customTaskFormulas[t.id]?.colLabel || t.id.toUpperCase())
                      : (dyn?.label || t.label).slice(0, 22);
                    return {
                      id: t.id,
                      label: dyn?.label || t.label,
                      prompt: rule?.prompt || "Selesaikan task ini sesuai instruksi pada platform.",
                      colLabel,
                      targetType: (isKpi ? "kpi" : "row") as "row" | "kpi",
                      weight: t.weight,
                      conceptHint: isCustomFormulaProj
                        ? `Hint Konsep: Terapkan fungsi ${customTaskFormulas[t.id]?.colLabel || t.label} pada sel yang ditandai.`
                        : (getTaskConceptHint(activeProjectDef.id, t.id) || `Hint Konsep: ${t.label}`),
                    };
                  });
                  const xmlStr = buildStyledExcelWorkbook({
                    sheetName: `${activeProjectDef.id}_${pack.seedCode}`,
                    headers: wbHeaders,
                    rows: wbRows,
                    tasks: excelTasks,
                    projectTitle: activeProjectDef.title,
                    includeRefSheet: customNeedsRef,
                    excelVer: prog.excelVer,
                    story: {
                      companyName: pack.companyName,
                      industry: pack.industry,
                      stakeholderName: pack.stakeholderName,
                      stakeholderRole: pack.stakeholderRole,
                      userRole: "userRole" in pack ? (pack as { userRole?: string }).userRole : undefined,
                      reportingPeriod: "reportingPeriod" in pack ? (pack as { reportingPeriod?: string }).reportingPeriod : undefined,
                      cutOffDate: "cutOffDate" in pack ? (pack as { cutOffDate?: string }).cutOffDate : undefined,
                      problemFocusTag: pack.problemFocusTag,
                      companyBackground: "companyBackground" in pack ? (pack as { companyBackground?: string }).companyBackground : pack.storyBackground,
                      currentSituation: "currentSituation" in pack ? (pack as { currentSituation?: string }).currentSituation : undefined,
                      businessProblem: pack.businessProblem,
                      assignment: "assignment" in pack ? (pack as { assignment?: string }).assignment : undefined,
                      businessRules: "businessRules" in pack ? (pack as { businessRules?: string }).businessRules : undefined,
                      dataNotes: "dataNotes" in pack ? (pack as { dataNotes?: string }).dataNotes : undefined,
                      functionHints: "functionHints" in pack ? (pack as { functionHints?: string[] }).functionHints : undefined,
                    },
                  });
                  const blob = new Blob([xmlStr], { type: "application/vnd.ms-excel;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${activeProjectDef.id}_${pack.seedCode}_Starter.xls`;
                  a.click();
                  URL.revokeObjectURL(url);
                  showToast(`File Excel ber-flag (${wbRows.length} baris + kolom target & panduan) berhasil diunduh!`);
                };

                const verifyTaskFormula = (taskId: string) => {
                  const dynOverride = pack.taskOverrides?.[taskId];
                  const rule = dynOverride || lab.taskFormulas[taskId];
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
                      [taskId]: `Belum sesuai. Pastikan memakai fungsi yang sesuai (${rule.prefixes.join(" / ")}) dan diawali tanda =.`,
                    }));
                  }
                };

                const handleWorkbookUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const isMacro = /\.(xlsm|xlsb|xltm|xlam)$/i.test(file.name);
                  const extOk = /\.(xlsx|xls|csv)$/i.test(file.name) && !isMacro;
                  const status: "pass" | "minor" | "critical" = !extOk
                    ? "critical"
                    : file.size < 200
                      ? "minor"
                      : "pass";
                  if (extOk) {
                    try {
                      const buf = await file.arrayBuffer();
                      uploadedFileRef.current = {
                        name: file.name,
                        size: file.size,
                        bytes: new Uint8Array(buf),
                      };
                    } catch {
                      uploadedFileRef.current = null;
                    }
                  } else {
                    uploadedFileRef.current = null;
                  }
                  setProg((prev) =>
                    prev.activeProject
                      ? { ...prev, activeProject: { ...prev.activeProject, uploadedFileName: file.name, validationStatus: status } }
                      : prev
                  );
                  showToast(
                    isMacro
                      ? `Ditolak demi keamanan: file macro (${file.name}) tidak didukung. Simpan sebagai .xlsx / .xls.`
                      : status === "pass"
                        ? `File ${file.name} siap dinilai secara mendalam (formula, output & logika).`
                        : status === "minor"
                          ? `Pre-validation Minor: file kecil terdeteksi (${file.name}), masih bisa submit.`
                          : `Pre-validation Critical: format wajib .xlsx / .xls / .csv!`
                  );
                };

                const canSubmit = Boolean(ap.uploadedFileName) && ap.validationStatus !== "critical";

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
                        {pack.problemFocusTag && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200">
                            🎯 {pack.problemFocusTag}
                          </span>
                        )}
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
                        Maks {MAX_PROJECT_PAUSES}× pause (2 gratis, ke-3 -1 pt). Jika waktu habis, proyek gagal &amp; tidak dicatat.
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
                      ⬇ Download Workbook Starter (.XLS Ber-Flag)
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
                        const dynOverride = pack.taskOverrides?.[t.id];
                        const rule = dynOverride || lab.taskFormulas[t.id];
                        const taskTitle = dynOverride?.label || t.label;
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
                                <div className="text-xs sm:text-sm font-extrabold">{taskTitle}</div>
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
                                placeholder="Tulis rumus Excel di sini (diawali =)..."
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
                        <strong>Saya menggunakan bantuan AI dalam mengerjakan proyek ini (opsional).</strong>{" "}
                        <span className="text-slate-500">
                          Biarkan tidak dicentang jika dikerjakan murni sendiri (0 pengurangan). Jika dicentang, skor akhir dikurangi <strong>-{AI_USAGE_PENALTY} poin</strong> sebagai transparansi penilaian.
                        </span>
                      </span>
                    </label>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                      <div className="text-xs font-semibold text-slate-500">
                        Estimasi skor: <strong className="text-slate-900 dark:text-white">{estScore}/100</strong>
                        {pausePenalty > 0 && <span className="text-rose-500 ml-1.5">(Pause -{pausePenalty})</span>}
                        {aiPenalty > 0 && <span className="text-amber-600 dark:text-amber-400 ml-1.5">(AI -{aiPenalty})</span>}
                      </div>
                      <button
                        onClick={async () => {
                          if (!canSubmit) {
                            showToast("Upload file workbook (.xlsx / .xls / .csv) tanpa error Critical sebelum submit.");
                            return;
                          }
                          if (!uploadedFileRef.current) {
                            showToast("File workbook belum terbaca di memori. Silakan pilih ulang file sebelum submit.");
                            return;
                          }
                          setIsAssessing(true);
                          try {
                            const taskSpecs: AssessmentTaskSpec[] = activeProjectDef.tasks.map((t) => {
                              const dyn = pack.taskOverrides?.[t.id];
                              const rule = dyn || lab.taskFormulas[t.id];
                              const txt = `${dyn?.label || t.label} ${rule?.prompt || ""}`.toUpperCase();
                              const isKpi = isCustomFormulaProj
                                ? customTaskFormulas[t.id]?.targetType === "kpi"
                                : /SUMIFS|COUNTIFS|AVERAGEIFS|SUMPRODUCT|COUNTIF|SUMIF|UNIQUE|FILTER|SORT|MEDIAN|TOTAL|RATA-RATA|HITUNG/.test(txt);
                              return {
                                id: t.id,
                                label: dyn?.label || t.label,
                                weight: t.weight,
                                prompt: rule?.prompt || t.label,
                                prefixes: rule?.prefixes || [],
                                example: rule?.example || "",
                                targetType: isKpi ? "kpi" : "row",
                              };
                            });
                            const res = await assessSubmittedWorkbook({
                              fileName: uploadedFileRef.current.name,
                              fileSizeBytes: uploadedFileRef.current.size,
                              bytes: uploadedFileRef.current.bytes,
                              projectId: activeProjectDef.id,
                              projectCode: activeProjectDef.code,
                              projectTitle: activeProjectDef.title,
                              passThreshold: activeProjectDef.pass,
                              scenarioId: pack.archetypeId || pack.seedCode,
                              scenarioTitle: pack.storyTitle,
                              attemptNumber: ap.attemptNumber || 1,
                              excelVersion: prog.excelVer,
                              expectedRowCount: pack.rowCount,
                              expectedHeaders: pack.columns,
                              tasks: taskSpecs,
                              formulaInputs,
                              pausePenalty,
                              aiPenalty,
                            });
                            const finalScore = res.overallScore;
                            const passed = res.passed;
                            setLastSubmittedProj({
                              id: activeProjectDef.id,
                              score: finalScore,
                              attempt: ap.attemptNumber || 1,
                              passed,
                            });
                            setSelectedAssessment(res);
                            const initExpanded: Record<string, boolean> = {};
                            if (res.tasks[0]) initExpanded[res.tasks[0].taskId] = true;
                            setExpandedTaskIds(initExpanded);
                            setProg((prev) => ({
                              ...prev,
                              streakDays: Math.max(1, prev.streakDays),
                              completedProjects:
                                res.submissionStatus === "Rejected"
                                  ? prev.completedProjects
                                  : [
                                      ...prev.completedProjects.filter((x) => x.id !== activeProjectDef.id),
                                      { id: activeProjectDef.id, score: finalScore, completedAt: new Date().toISOString() },
                                    ],
                              projectAssessments: [res, ...(prev.projectAssessments || [])].slice(0, 30),
                              activeProject: res.submissionStatus === "Rejected" ? prev.activeProject : null,
                            }));
                            uploadedFileRef.current = null;
                            setOpenProjectView(false);
                            setRoute("assessment");
                            showToast(
                              res.submissionStatus === "Rejected"
                                ? `Workbook ditolak: ${res.limitations[0] || "Format tidak valid."}`
                                : passed
                                  ? `🎉 Evaluasi selesai! ${activeProjectDef.title} lulus (${finalScore}/100).`
                                  : `Evaluasi selesai (${finalScore}/100, passing ${activeProjectDef.pass}). Cek perbaikan di laporan!`
                            );
                            if (passed && res.submissionStatus !== "Rejected" && !prog.earnedBadgeIds.includes(activeProjectDef.rewardBadgeId)) {
                              awardBadge(activeProjectDef.rewardBadgeId);
                            }
                          } finally {
                            setIsAssessing(false);
                          }
                        }}
                        disabled={!canSubmit || isAssessing}
                        className="bouncy-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-md disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        {isAssessing ? "Menganalisis Workbook..." : "Submit & Nilai Proyek →"}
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
                        <div className="flex flex-wrap gap-2">
                          {(prog.projectAssessments || []).length > 0 && (
                            <button
                              onClick={() => {
                                const latest = (prog.projectAssessments || [])[0];
                                if (latest) {
                                  setSelectedAssessment(latest);
                                  setRoute("assessment");
                                }
                              }}
                              className="bouncy-btn px-3 py-1.5 rounded-lg font-bold bg-brand-light text-white"
                            >
                              Buka Laporan Evaluasi →
                            </button>
                          )}
                          <button
                            onClick={() => showToast("Permohonan Appeal 14 hari kalender tercatat untuk automated reassessment (FRS FR-19).")}
                            className="bouncy-btn px-3 py-1.5 rounded-lg font-bold glass-card"
                          >
                            Ajukan Appeal (14 Hari)
                          </button>
                        </div>
                      </div>
                    )}
                    {timedOutProjNotice && (
                      <div className="w-full p-3.5 rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-700 dark:text-rose-200">
                        <span><strong>⏰ {timedOutProjNotice}</strong></span>
                        <button onClick={() => setTimedOutProjNotice("")} className="font-bold underline">Tutup</button>
                      </div>
                    )}
                    <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setProjMode("role")}
                          className={`bouncy-btn px-3.5 py-2 rounded-xl text-xs font-extrabold ${
                            projMode === "role" ? "bg-brand-light text-white shadow-sm" : "glass-card"
                          }`}
                        >
                          🏢 Berdasarkan Peran / Industri
                        </button>
                        <button
                          onClick={() => setProjMode("formula")}
                          className={`bouncy-btn px-3.5 py-2 rounded-xl text-xs font-extrabold ${
                            projMode === "formula" ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm" : "glass-card"
                          }`}
                        >
                          🧮 Latihan Formula Pilihan (Maks. 3)
                        </button>
                      </div>
                      {projMode === "role" && (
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
                      )}
                    </div>
                  </div>

                  {projMode === "formula" ? (
                    <div className="glass-card rounded-2xl p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="text-base font-extrabold">Pilih 1–3 Formula dari Modul FUNCEL</h2>
                          <p className="text-xs text-slate-500">
                            Hanya menampilkan formula yang ada di materi M01–M20. File Excel (.xls) &amp; task otomatis dibuat sesuai formula pilihanmu.
                          </p>
                        </div>
                        <span className="text-xs font-black px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-light border border-indigo-200/70">
                          {selectedFormulaPicks.length} / 3 dipilih
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {CURRICULUM_FORMULAS_POOL.map((f) => {
                          const picked = selectedFormulaPicks.includes(f.name);
                          return (
                            <button
                              key={f.name}
                              type="button"
                              onClick={() => {
                                if (picked) {
                                  setSelectedFormulaPicks((prev) => {
                                    const next = prev.filter((x) => x !== f.name);
                                    if (next.length < 3) setAllowNestingPick(false);
                                    return next;
                                  });
                                } else {
                                  if (selectedFormulaPicks.length >= 3) {
                                    showToast("Maksimal 3 formula dalam 1 proyek latihan.");
                                    return;
                                  }
                                  setSelectedFormulaPicks((prev) => [...prev, f.name]);
                                }
                              }}
                              className={`bouncy-btn px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition ${
                                picked
                                  ? "bg-brand-light text-white border-brand-light shadow-sm"
                                  : "bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 hover:border-brand-light"
                              }`}
                            >
                              {picked ? "✓ " : ""}{f.name}
                            </button>
                          );
                        })}
                      </div>

                      <label
                        className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs transition ${
                          selectedFormulaPicks.length === 3
                            ? "border-indigo-300/70 bg-indigo-50/60 dark:bg-indigo-950/30 cursor-pointer"
                            : "border-slate-200/70 dark:border-slate-700/60 opacity-55 cursor-not-allowed"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-0.5 accent-indigo-600"
                          disabled={selectedFormulaPicks.length !== 3}
                          checked={selectedFormulaPicks.length === 3 && allowNestingPick}
                          onChange={(e) => setAllowNestingPick(e.target.checked)}
                        />
                        <span>
                          <strong className="block">Izinkan task nesting function (gabungan rumus)</strong>
                          <span className="text-[11px] text-slate-500">
                            {selectedFormulaPicks.length === 3
                              ? "Salah dua dari 3 formula pilihanmu akan digabung menjadi 1 task gabungan yang lebih menantang."
                              : "Khusus saat kamu memilih tepat 3 formula (tidak berlaku untuk 1 atau 2 formula)."}
                          </span>
                        </span>
                      </label>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          Formula aktif:{" "}
                          <strong>{selectedFormulaPicks.length > 0 ? selectedFormulaPicks.join(" + ") : "Belum ada"}</strong>
                        </div>
                        <button
                          onClick={startCustomFormulaProject}
                          disabled={selectedFormulaPicks.length === 0 || Boolean(prog.activeProject && prog.activeProject.id !== "PRJ-FORMULA-CUSTOM")}
                          className="bouncy-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-md disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          {prog.activeProject?.id === "PRJ-FORMULA-CUSTOM"
                            ? "Lanjutkan Latihan Formula →"
                            : "Mulai Proyek Formula →"}
                        </button>
                      </div>
                    </div>
                  ) : (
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
                  )}

                  {(prog.projectAssessments || []).length > 0 && (
                    <div className="glass-card rounded-2xl p-5 space-y-3 mt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="text-sm sm:text-base font-extrabold">Riwayat Evaluasi Workbook ({(prog.projectAssessments || []).length})</h2>
                          <p className="text-[11px] text-slate-500">Klik salah satu hasil untuk membuka kembali laporan lengkap Project Assessment Results.</p>
                        </div>
                      </div>
                      <div className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
                        {(prog.projectAssessments || []).slice(0, 8).map((ar) => (
                          <div key={ar.assessmentId} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="space-y-0.5">
                              <div className="font-bold">
                                {ar.projectCode} — {ar.projectTitle}
                                <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-black ${ar.passed ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300"}`}>
                                  {ar.overallScore}/100 · {ar.performanceClass}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {ar.fileName} · Percobaan #{ar.attemptNumber} · {new Date(ar.assessedAt).toLocaleString("id-ID")}
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedAssessment(ar);
                                const initExp: Record<string, boolean> = {};
                                if (ar.tasks[0]) initExp[ar.tasks[0].taskId] = true;
                                setExpandedTaskIds(initExp);
                                setRoute("assessment");
                              }}
                              className="bouncy-btn px-3 py-1.5 rounded-lg font-bold glass-card text-[11px]"
                            >
                              Lihat Hasil →
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </>
              )}
            </div>
          )}

          {/* 3B. PROJECT ASSESSMENT RESULTS (MODULE 8) */}
          {route === "assessment" && (() => {
            const ar = selectedAssessment || (prog.projectAssessments || [])[0] || null;
            if (!ar) {
              return (
                <div className="glass-card rounded-2xl p-6 text-center space-y-3">
                  <h1 className="text-xl font-black">Project Assessment Results</h1>
                  <p className="text-sm text-slate-500">Belum ada hasil evaluasi workbook. Kerjakan dan submit proyek di halaman Project Simulation.</p>
                  <button
                    onClick={() => setRoute("projects")}
                    className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                  >
                    ← Ke Project Simulation
                  </button>
                </div>
              );
            }
            const ringRadius = 46;
            const ringCirc = 2 * Math.PI * ringRadius;
            const ringOffset = ringCirc * (1 - Math.max(0, Math.min(100, ar.overallScore)) / 100);
            const ringColor = ar.overallScore >= 85 ? "#10b981" : ar.overallScore >= 70 ? "#6366f1" : ar.overallScore >= 55 ? "#f59e0b" : "#ef4444";
            return (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => setRoute("projects")}
                    className="text-xs font-bold text-brand-light hover:underline"
                  >
                    ← Kembali ke Project Simulation
                  </button>
                  <span className="text-[11px] font-mono text-slate-500">
                    ID Evaluasi: {ar.assessmentId} · Rubrik {ar.rubricVersion}
                  </span>
                </div>

                {/* A. Overall Performance */}
                <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row items-center gap-6">
                  <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 120 120" className="w-32 h-32 -rotate-90">
                      <circle cx="60" cy="60" r={ringRadius} fill="none" stroke="currentColor" strokeWidth="10" className="text-slate-200 dark:text-slate-700" />
                      <circle
                        cx="60"
                        cy="60"
                        r={ringRadius}
                        fill="none"
                        stroke={ringColor}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={ringCirc}
                        strokeDashoffset={ringOffset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black leading-none">{ar.overallScore}</span>
                      <span className="text-[10px] font-bold text-slate-500">/ 100</span>
                    </div>
                  </div>
                  <div className="flex-1 space-y-2 text-center md:text-left">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${ar.passed ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/15 text-rose-700 dark:text-rose-300"}`}>
                        {ar.passed ? "LULUS" : "BELUM LULUS"} · {ar.performanceClass}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/15 text-brand-light">
                        {ar.submissionStatus}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        Percobaan #{ar.attemptNumber}
                      </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-black">Project Assessment Results</h1>
                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {ar.projectCode} — {ar.scenarioTitle || ar.projectTitle}
                    </p>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 text-[11px] text-slate-500">
                      <span>File: <strong className="text-slate-700 dark:text-slate-200">{ar.fileName}</strong> ({ar.fileFormat})</span>
                      <span>Status: <strong>{ar.completionStatus}</strong></span>
                      <span>Passing Grade: <strong>{ar.passThreshold}</strong></span>
                      <span>Versi Excel: <strong>{ar.excelVersion}</strong></span>
                      {(ar.pausePenalty > 0 || ar.aiPenalty > 0) && (
                        <span className="text-rose-500 font-bold">
                          Penalti: Pause -{ar.pausePenalty} · AI -{ar.aiPenalty}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Limitations Transparency Notice */}
                {ar.limitations.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs space-y-1">
                    <div className="font-extrabold text-amber-800 dark:text-amber-200">Catatan Transparansi Pemeriksaan File</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-900/80 dark:text-amber-100/80">
                      {ar.limitations.map((lim, i) => (
                        <li key={i}>{lim}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* B. Assessment Breakdown (6 Weighted Dimensions) */}
                {ar.rubric.length > 0 && (
                  <div className="glass-card rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-extrabold">B. Assessment Breakdown (Total Bobot 100%)</h2>
                      <span className="text-xs font-bold text-slate-500">Skor Mentah Tertimbang: {ar.rawWeightedScore}/100</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {ar.rubric.map((d) => (
                        <div key={d.key} className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-bold">{d.label}</span>
                            <span className="font-mono font-black shrink-0">{d.rawScore}% <span className="text-slate-400 font-semibold">(bobot {d.weight}%)</span></span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${d.rawScore >= 85 ? "bg-emerald-500" : d.rawScore >= 65 ? "bg-indigo-500" : d.rawScore >= 45 ? "bg-amber-500" : "bg-rose-500"}`}
                              style={{ width: `${Math.max(2, Math.min(100, d.rawScore))}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">{d.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* C. Task-by-Task Evaluation */}
                {ar.tasks.length > 0 && (
                  <div className="glass-card rounded-2xl p-5 space-y-3">
                    <h2 className="text-base font-extrabold">C. Task-by-Task Evaluation</h2>
                    <div className="space-y-2.5">
                      {ar.tasks.map((t) => {
                        const open = Boolean(expandedTaskIds[t.taskId]);
                        const badgeCls =
                          t.status === "Correct"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : t.status === "Partially Correct"
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : "bg-rose-500/15 text-rose-700 dark:text-rose-300";
                        return (
                          <div key={t.taskId} className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                            <button
                              type="button"
                              onClick={() => setExpandedTaskIds((prev) => ({ ...prev, [t.taskId]: !prev[t.taskId] }))}
                              className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900/40 text-left text-xs"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-black text-brand-light">[{t.taskId.toUpperCase()}]</span>
                                <span className="font-bold">{t.taskLabel}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${badgeCls}`}>{t.status}</span>
                              </div>
                              <div className="flex items-center gap-3 font-mono text-[11px]">
                                <span className="text-slate-500">{t.targetLocation}</span>
                                <span className="font-black">{t.score}/100</span>
                                <span>{open ? "▲" : "▼"}</span>
                              </div>
                            </button>
                            {open && (
                              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-white/70 dark:bg-slate-950/40 border-t border-slate-200/70 dark:border-slate-800">
                                <div>
                                  <div className="text-[10px] font-extrabold uppercase text-emerald-600 dark:text-emerald-400">Yang Sudah Tepat</div>
                                  <p className="text-slate-700 dark:text-slate-200 mt-0.5">{t.whatIsRight}</p>
                                </div>
                                <div>
                                  <div className="text-[10px] font-extrabold uppercase text-rose-600 dark:text-rose-400">Yang Perlu Diperbaiki</div>
                                  <p className="text-slate-700 dark:text-slate-200 mt-0.5">{t.whatIsWrong}</p>
                                </div>
                                <div>
                                  <div className="text-[10px] font-extrabold uppercase text-slate-500">Akar Masalah (Root Cause)</div>
                                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">{t.rootCause}</p>
                                </div>
                                <div>
                                  <div className="text-[10px] font-extrabold uppercase text-amber-600 dark:text-amber-400">Dampak Bisnis</div>
                                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">{t.impact}</p>
                                </div>
                                <div className="md:col-span-2 flex flex-wrap gap-3 pt-1 text-[11px] font-mono text-slate-500">
                                  <span>Cakupan: <strong>{t.coveragePct}%</strong></span>
                                  <span>Formula: <strong>{t.formulaCount}</strong></span>
                                  <span>Hardcoded: <strong>{t.hardcodedCount}</strong></span>
                                  <span>Error: <strong>{t.errorCount}</strong></span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* D. Formula Audit */}
                {ar.formulaAudit.length > 0 && (
                  <div className="glass-card rounded-2xl p-5 space-y-3">
                    <h2 className="text-base font-extrabold">D. Formula Audit</h2>
                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                      <table className="w-full text-[11px] border-collapse min-w-[680px]">
                        <thead className="bg-slate-100 dark:bg-slate-800 text-left">
                          <tr>
                            <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-700">Task / Sel</th>
                            <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-700">Formula yang Terbaca</th>
                            <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-700">Kategori Audit</th>
                            <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-700">Catatan Evaluasi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ar.formulaAudit.map((fa) => (
                            <tr key={`${fa.taskId}-${fa.cellRef}`} className="border-b last:border-b-0 border-slate-200/70 dark:border-slate-800">
                              <td className="px-3 py-2.5 align-top font-mono font-bold whitespace-nowrap">
                                <span className="text-brand-light">[{fa.taskId.toUpperCase()}]</span> {fa.cellRef}
                              </td>
                              <td className="px-3 py-2.5 align-top font-mono break-all max-w-[260px] text-slate-800 dark:text-slate-200">
                                {fa.actualFormula}
                              </td>
                              <td className="px-3 py-2.5 align-top whitespace-nowrap">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                  fa.errorCategory === "correct" || fa.errorCategory === "valid_alternative"
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : fa.errorCategory === "unverified"
                                      ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                                      : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                }`}>
                                  {fa.categoryLabel}
                                </span>
                              </td>
                              <td className="px-3 py-2.5 align-top text-slate-600 dark:text-slate-300">{fa.issue}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* E. Reviewer Feedback */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="glass-card rounded-2xl p-4 space-y-2 border-t-4 border-emerald-500">
                    <h3 className="text-xs font-black uppercase text-emerald-600 dark:text-emerald-400">What You Did Well</h3>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
                      {ar.feedback.didWell.map((x, i) => <li key={i}>{x}</li>)}
                    </ul>
                  </div>
                  <div className="glass-card rounded-2xl p-4 space-y-2 border-t-4 border-amber-500">
                    <h3 className="text-xs font-black uppercase text-amber-600 dark:text-amber-400">Areas for Improvement</h3>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
                      {ar.feedback.improvements.map((x, i) => <li key={i}>{x}</li>)}
                    </ul>
                  </div>
                  <div className="glass-card rounded-2xl p-4 space-y-2 border-t-4 border-indigo-500">
                    <h3 className="text-xs font-black uppercase text-brand-light">Recommended Next Steps</h3>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
                      {ar.feedback.nextSteps.map((x, i) => <li key={i}>{x}</li>)}
                    </ul>
                  </div>
                </div>

                {/* Learn from Your Mistakes */}
                {ar.mistakes.length > 0 && (
                  <div className="glass-card rounded-2xl p-5 space-y-4">
                    <div>
                      <h2 className="text-base font-extrabold">Learn from Your Mistakes ({ar.mistakes.length})</h2>
                      <p className="text-xs text-slate-500">Saran perbaikan disesuaikan dengan target versi Excel kamu: <strong>{ar.excelVersion}</strong>.</p>
                    </div>
                    <div className="space-y-3">
                      {ar.mistakes.map((m, i) => (
                        <div key={`${m.taskId}-${i}`} className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold">[{m.taskId.toUpperCase()}] {m.taskLabel} — Sel {m.cellRef}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-brand-light">{m.excelVersionNote}</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                            <div className="p-2.5 rounded-lg bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-800/40">
                              <div className="text-[10px] font-black text-rose-600 dark:text-rose-400">SUBMISSION KAMU</div>
                              <div className="font-mono mt-1 break-all">{m.actualSubmission}</div>
                            </div>
                            <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-800/40">
                              <div className="text-[10px] font-black text-emerald-600 dark:text-emerald-400">SARAN PERBAIKAN ({ar.excelVersion})</div>
                              <div className="font-mono mt-1 break-all">{m.suggestedCorrection}</div>
                            </div>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300"><strong>Apa yang kurang tepat:</strong> {m.whatWentWrong}</p>
                          <p className="text-slate-600 dark:text-slate-300"><strong>Target hasil:</strong> {m.expectedResult}</p>
                          <p className="text-amber-700 dark:text-amber-300"><strong>Dampak bisnis:</strong> {m.businessImpact}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-between gap-2 pb-4">
                  <button
                    onClick={() => setRoute("projects")}
                    className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold glass-card"
                  >
                    ← Kembali ke Katalog Proyek
                  </button>
                  <button
                    onClick={() => {
                      setRoute("dashboard");
                    }}
                    className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                  >
                    Ke Dashboard →
                  </button>
                </div>
              </div>
            );
          })()}

          {/* 4. ACHIEVEMENTS (Distinct per-rarity frames, glossy hover, Mythical animations) */}
          {route === "achievements" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black">{lang === "ID" ? `Koleksi ${ALL_ACHIEVEMENTS.length} Achievement` : `${ALL_ACHIEVEMENTS.length} Achievement Collection`}</h1>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {earnedList.length} / {ACHIEVEMENTS.length + EXPANSION_ACHIEVEMENTS.length} terbuka · {earnedPoints} pts · Klik kartu untuk preview 3D tilt, Download &amp; Share.
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-light border border-indigo-200/70">
                  Highlighted: {prog.highlighted.length} / {MAX_HIGHLIGHTED_BADGES}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {([
                  ["all", `Semua (${ALL_ACHIEVEMENTS.length})`],
                  ["earned", `Sudah Diperoleh (${prog.earnedBadgeIds.length})`],
                  ["locked", `Belum / Terkunci (${ALL_ACHIEVEMENTS.length - prog.earnedBadgeIds.length})`],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => { setAchStatus(key); playToggle(key !== "all"); }}
                    className={`bouncy-btn px-3 py-1.5 rounded-full text-xs font-extrabold ${
                      achStatus === key
                        ? key === "earned"
                          ? "bg-emerald-600 text-white"
                          : key === "locked"
                            ? "bg-slate-700 text-white"
                            : "bg-indigo-600 text-white"
                        : "glass-card"
                    }`}
                  >
                    {label}
                  </button>
                ))}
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
            </div>
          )}

          {/* 5. LEADERBOARD (ZERO fake prototype users!) */}
          {route === "leaderboard" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">{lang === "ID" ? "Leaderboard (5 Kategori)" : "Leaderboard (5 Categories)"}</h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {lang === "ID" ? "Tidak ada data user palsu. Peringkat hanya menampilkan peserta asli yang sudah terdaftar." : "Zero fake users. Rankings show only real opted-in learners."}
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
                          <tr
                            key={r.id}
                            className={r.me ? "bg-indigo-50/60 dark:bg-indigo-950/30 font-semibold" : "hover:bg-slate-50/70 dark:hover:bg-slate-800/30"}
                          >
                            <td className="px-4 py-3 font-bold">#{String(i + 1).padStart(2, "0")}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <AvatarWithFrame initials={r.initials} frame={r.frame} size="sm" />
                                <div className="min-w-0">
                                  <div className="truncate font-bold">
                                    {maskDisplayName(r.name, r.me)}
                                    {r.me && !isRegistered && (
                                      <span className="ml-1.5 text-[10px] font-bold text-slate-400">(Tamu)</span>
                                    )}
                                  </div>
                                  {r.frame !== "default" && (
                                    <div className="text-[10px] text-slate-500 truncate">
                                      {ALL_FRAME_DEFINITIONS.find((f) => f.key === r.frame)?.label || r.frame}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {r.badges.length === 0 ? (
                                <span className="text-[11px] text-slate-400">Belum ada badge dipajang</span>
                              ) : (
                                <div className="flex flex-wrap gap-1.5">
                                  {r.badges.map((id) => {
                                    const a = ALL_ACHIEVEMENTS.find((x) => x.id === id);
                                    if (!a) return null;
                                    return (
                                      <button
                                        key={id}
                                        onClick={() => { setSelectedAch(a); playUiClick(); }}
                                        title={`${a.title} • ${a.rarity}`}
                                        className={`bouncy-btn w-9 h-11 rounded-lg p-[1.5px] flex items-center justify-center shadow-sm ${
                                          a.rarity === "Mythical"
                                            ? "mythic-holo-border"
                                            : a.rarity === "Legendary"
                                              ? "legendary-foil-border"
                                              : a.rarity === "Epic"
                                                ? "bg-gradient-to-br from-purple-400 to-fuchsia-600"
                                                : a.rarity === "Rare"
                                                  ? "bg-gradient-to-br from-sky-400 to-indigo-600"
                                                  : a.rarity === "Uncommon"
                                                    ? "bg-gradient-to-br from-emerald-400 to-teal-500"
                                                    : "bg-slate-300 dark:bg-slate-600"
                                        }`}
                                      >
                                        <div className="w-full h-full rounded-[6px] bg-white dark:bg-[#0F172A] flex flex-col items-center justify-center">
                                          <span className="text-base leading-none">{a.icon}</span>
                                          <span className="text-[7px] font-black uppercase text-slate-400 mt-0.5 leading-none">{a.rarity.slice(0, 3)}</span>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right font-black tabular-nums">{r.score}</td>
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
                    {cloudLbLoading ? "Memuat leaderboard global..." : isSupabaseConfigured() ? `Tersinkron live dengan Supabase (${cloudLbRows.length} peserta global) · Periode: ${lbPeriod}` : `Menunggu koneksi database online (Supabase) · Periode: ${lbPeriod}`}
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
                  <AvatarWithFrame initials={displayInitials} frame={effectiveFrame} size="lg" avatarIcon={prog.avatarIcon || ""} />
                  <div className="min-w-0">
                    <h1 className="text-lg sm:text-xl font-black truncate">{displayName}</h1>
                    <p className="text-xs text-slate-500 truncate">
                      {isRegistered ? user?.email : "Mode Tamu — isi namamu di bawah atau daftar gratis"}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Frame aktif: <strong>{ALL_FRAME_DEFINITIONS.find((f) => f.key === effectiveFrame)?.label || "Default Frame"}</strong>
                    </p>
                    {cloudSession && (
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          cloudSyncStatus === "synced"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700"
                            : cloudSyncStatus === "syncing"
                              ? "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-700"
                              : cloudSyncStatus === "expired"
                                ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-700"
                                : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700"
                        }`}>
                          {cloudSyncStatus === "synced"
                            ? "☁️ Tersinkron ke Cloud"
                            : cloudSyncStatus === "syncing"
                              ? "⟳ Menyinkronkan..."
                              : cloudSyncStatus === "expired"
                                ? "⚠ Sesi Berakhir — Masuk Ulang"
                                : "☁️ Siap Sinkron"}
                        </span>
                        <button
                          type="button"
                          onClick={() => hydrateFromCloud(cloudSession, true)}
                          className="text-[10px] font-extrabold text-brand-light hover:underline"
                        >
                          ⟳ Sinkronkan Sekarang
                        </button>
                        <span className="text-[10px] text-slate-400">
                          ID: <code>{cloudSession.userId.slice(0, 8)}…</code>
                          {cloudLastSyncAt ? ` · Terakhir: ${cloudLastSyncAt}` : ""}
                        </span>
                        {cloudLastError && (
                          <span className="text-[10px] font-semibold text-rose-500">
                            {cloudLastError}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Profile Icon Picker (Initials or 5 Fruit Characters) */}
              <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold">Ikon Profil</h2>
                    <p className="text-xs text-slate-500">
                      Pilih tampilkan inisial namamu atau salah satu dari 5 karakter buah eksklusif.
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-700/50">
                    {FRUIT_AVATAR_ICONS.find((i) => i.key === prog.avatarIcon)?.label || `Inisial (${displayInitials})`}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setProg((prev) => ({ ...prev, avatarIcon: "" }))}
                    className={`p-3 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${
                      !prog.avatarIcon
                        ? "border-brand-light bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-brand-light/30"
                        : "border-slate-200 dark:border-slate-700 hover:border-brand-light"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-brand-light text-white font-black text-sm flex items-center justify-center shadow-sm">
                      {displayInitials}
                    </div>
                    <div className="text-xs font-extrabold leading-tight">Inisial Nama</div>
                    <div className="text-[10px] text-slate-500 leading-tight">{!prog.avatarIcon ? "Aktif" : "Default"}</div>
                  </button>
                  {FRUIT_AVATAR_ICONS.map((icon) => {
                    const active = prog.avatarIcon === icon.key;
                    return (
                      <button
                        key={icon.key}
                        type="button"
                        onClick={() => setProg((prev) => ({ ...prev, avatarIcon: icon.key }))}
                        className={`p-3 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${
                          active
                            ? "border-brand-light bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-brand-light/30"
                            : "border-slate-200 dark:border-slate-700 hover:border-brand-light"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full ${icon.bg} text-white text-xl flex items-center justify-center shadow-sm`}>
                          {icon.emoji}
                        </div>
                        <div className="text-xs font-extrabold leading-tight">{icon.label}</div>
                        <div className="text-[10px] text-slate-500 leading-tight">{active ? "Aktif" : icon.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Strictly Locked Exclusive Avatar Frames */}
              <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold">Avatar Frame Eksklusif</h2>
                    <p className="text-xs text-slate-500">
                      Frame animasi terbuka otomatis saat kamu meraih badge Legendary (elegan &amp; halus) atau Mythical (efek elemen penuh).
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-light border border-indigo-200/70">
                    {unlockedFramesCount} / {ALL_FRAME_DEFINITIONS.length} terbuka
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {ALL_FRAME_DEFINITIONS.map((f) => {
                    const isAdminEmail = (user?.email || "").trim().toLowerCase() === "kosarfatin@gmail.com";
                    const unlocked = f.adminOnly ? isAdminEmail : (!f.badgeId || prog.earnedBadgeIds.includes(f.badgeId));
                    return (
                      <button
                        key={f.key}
                        disabled={!unlocked}
                        onClick={() => {
                          setProg((prev) => ({
                            ...prev,
                            frame: f.key,
                            frameEquipHistory:
                              f.key !== "default" && !(prev.frameEquipHistory || []).some((x) => x.frameId === f.key)
                                ? [...(prev.frameEquipHistory || []), { frameId: f.key, date: new Date().toISOString().slice(0, 10) }]
                                : prev.frameEquipHistory || [],
                          }));
                          showToast(`Avatar frame diubah ke ${f.label}.`);
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition flex items-center gap-3 ${
                          effectiveFrame === f.key
                            ? f.adminOnly
                              ? "border-amber-400 bg-gradient-to-br from-rose-950/40 via-slate-900/50 to-amber-950/40 shadow-lg"
                              : "border-brand-light bg-indigo-50/70 dark:bg-indigo-950/40"
                            : f.adminOnly
                              ? unlocked
                                ? "border-amber-500/60 hover:border-amber-300 bg-gradient-to-br from-slate-900/30 to-amber-950/20"
                                : "border-amber-500/35 opacity-80 cursor-not-allowed bg-slate-900/30"
                              : unlocked
                                ? "border-slate-200 dark:border-slate-700 hover:border-brand-light"
                                : "border-slate-200 dark:border-slate-800 opacity-65 cursor-not-allowed bg-slate-100/60 dark:bg-slate-900/40"
                        }`}
                      >
                        <AvatarWithFrame initials={displayInitials} frame={f.key} size="sm" avatarIcon={prog.avatarIcon || ""} />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold flex items-center justify-between gap-2">
                            <span className="truncate">{f.label}</span>
                            <span className="shrink-0">{unlocked ? (effectiveFrame === f.key ? "Aktif" : "Terbuka") : "🔒"}</span>
                          </div>
                          <div className={`text-[11px] mt-0.5 truncate ${f.adminOnly ? "text-amber-500 dark:text-amber-300 font-bold" : "text-slate-500"}`}>{f.req}</div>
                        </div>
                      </button>
                    );
                  })}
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
                    {EXCEL_VERSION_OPTIONS.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  {(() => {
                    const rule = EXCEL_COMPAT_RULES[prog.excelVer] || EXCEL_COMPAT_RULES["Microsoft 365"];
                    return (
                      <div className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60 text-[11px] space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-brand-light">{rule.label}</span>
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-200">{rule.badgeNote}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{rule.m365Only}</p>
                        <p className="text-slate-500 dark:text-slate-400"><strong>Saran:</strong> {rule.altHint}</p>
                      </div>
                    );
                  })()}
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>Integrasi aktif:</strong> Pilihan versi Excel otomatis ditulis ke tab <code>Panduan_Task</code> pada starter workbook proyek, catatan <strong>Modul Learn</strong>, serta saran formula alternatif.
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Retensi akun tidak aktif: <strong>2 tahun</strong> dengan notifikasi <strong>90 hari sebelumnya</strong>.
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-2.5">
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/40 mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-extrabold">Sound Effects (SFX)</h2>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      8 efek suara berbeda (klik, navigasi, toggle, mulai proyek, submit, benar, salah, unlock badge) · Volume 28%.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {sfxEnabled && (
                      <button
                        type="button"
                        onClick={() => playUiClick()}
                        className="ma-btn-press ma-focus-ring px-3 py-1.5 rounded-xl text-[11px] font-bold glass-card"
                      >
                        Tes Klik
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={toggleSfx}
                      aria-pressed={sfxEnabled}
                      className={`ma-btn-press ma-focus-ring px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                        sfxEnabled
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {sfxEnabled ? "SFX: ON" : "SFX: OFF"}
                    </button>
                  </div>
                </div>
                <h2 className="text-base font-extrabold">Preferensi Privasi &amp; Komunikasi</h2>
                  <p className="text-[11px] text-slate-500">Aktif secara default untuk pengalaman terbaik. Kamu bisa mengubahnya kapan saja.</p>
                  {[
                    ["learning", "Penyimpanan Progres & Hasil Asesmen"],
                    ["project", "Riwayat Simulasi Proyek & Validasi Formula"],
                    ["ai", "Rekomendasi Modul & Umpan Balik Personal"],
                    ["analytics", "Statistik Penggunaan & Peningkatan Platform"],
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

      {/* Non-blocking background Project Case Generation Pill */}
      {genProject && (
        <div className="fixed bottom-4 right-4 z-[80] w-[calc(100%-2rem)] max-w-xs glass-card rounded-2xl p-4 shadow-2xl border border-indigo-400/40 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-sm animate-spin">
                ⚙️
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-brand-light">
                  {lang === "ID" ? "Membuat Kasus Baru" : "Generating New Case"}
                </div>
                <div className="text-xs font-black truncate">{genProject.title}</div>
              </div>
            </div>
            <span className="text-[11px] font-mono font-bold text-brand-light tabular-nums">
              {genProject.pct}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 transition-all"
              style={{ width: `${genProject.pct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-300 leading-snug">
            {genProject.step} · {lang === "ID" ? "Kamu bebas pindah menu, notif akan muncul saat siap." : "Feel free to browse — we'll notify you when ready."}
          </p>
        </div>
      )}

      {/* Vertical Badge Card Modal — Memoized 3D Tilt, Sculpted Frames & Mythical Avatar Preview */}
      {selectedAch && (
        <div
          onClick={() => { setRevealReplayKey(0); setSelectedAch(null); }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-4"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-extrabold">Kartu Badge Vertikal</h3>
                <div className="text-[11px] font-semibold text-slate-500">
                  {selectedAch.rarity} · {RARITY_POINTS[selectedAch.rarity]} pts · Gerakkan kursor untuk tilt 3D
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {prog.earnedBadgeIds.includes(selectedAch.id) && (
                  <button
                    type="button"
                    onClick={() => setRevealReplayKey((k) => k + 1)}
                    className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-brand-light border border-indigo-200/70 dark:border-indigo-700/60 hover:opacity-90"
                  >
                    ▶ Putar Ulang Reveal
                  </button>
                )}
                <button
                  onClick={() => {
                    setRevealReplayKey(0);
                    setSelectedAch(null);
                  }}
                  className="w-8 h-8 rounded-lg font-bold hover:bg-slate-200/70 dark:hover:bg-slate-800"
                >
                  ✕
                </button>
              </div>
            </div>

            {(() => {
              const isUnlocked = prog.earnedBadgeIds.includes(selectedAch.id);
              const rLow = selectedAch.rarity.toLowerCase();
              const tierCls =
                rLow === "mythical"
                  ? "brv-tier-mythical"
                  : rLow === "legendary"
                    ? "brv-tier-legendary"
                    : rLow === "epic"
                      ? "brv-tier-epic"
                      : "brv-tier-base";
              const rarityCls = `brv-rarity-${rLow}`;
              const shouldAnimate = isUnlocked && revealActive;
              const particleAngles =
                rLow === "mythical"
                  ? [0, 36, 72, 108, 144, 180, 216, 252, 288, 324]
                  : rLow === "legendary"
                    ? [0, 45, 90, 135, 180, 225, 270, 315]
                    : rLow === "epic"
                      ? [0, 60, 120, 180, 240, 300]
                      : [30, 90, 150, 210, 270, 330];

              return (
                <div
                  key={shouldAnimate ? `${selectedAch.id}-${revealReplayKey}` : `${selectedAch.id}-rest`}
                  className={`brv-stage ${tierCls} ${rarityCls} ${shouldAnimate ? "brv-animate" : ""}`}
                >
                  {/* 2. Badge Card — Strictly Centered Focal Point */}
                  <div className="brv-card-slot">
                    {isUnlocked && <div className="brv-ambient" />}
                    {shouldAnimate && rLow === "mythical" && (
                      <>
                        <div className="brv-portal-ring" />
                        <div className="brv-portal-ring-outer" />
                      </>
                    )}
                    {shouldAnimate && <div className="brv-burst" />}
                    {shouldAnimate && <div className="brv-shockwave" />}
                    {shouldAnimate && (
                      <div className="brv-particles" aria-hidden="true">
                        {particleAngles.map((ang) => (
                          <span
                            key={ang}
                            className="brv-particle"
                            style={{ "--ang": `${ang}deg` } as React.CSSProperties}
                          />
                        ))}
                      </div>
                    )}
                    <div className="brv-card relative rounded-3xl overflow-hidden">
                      <BadgeCardStage badge={selectedAch} isLocked={!isUnlocked} />
                      {shouldAnimate && <div className="brv-sweep" />}
                    </div>
                  </div>

                  {/* 3 & 4. Announcement + Badge Info — Strictly BELOW Card */}
                  <div className="brv-info-stack">
                    {shouldAnimate && (
                      <div className="brv-reveal-text">
                        {rLow === "mythical" ? "✦" : rLow === "legendary" ? "★" : "✨"} {selectedAch.rarity} Badge Terungkap!
                      </div>
                    )}
                    <h4 className="text-base font-black text-slate-900 dark:text-white leading-snug mt-1">
                      {lang === "ID" ? selectedAch.title : selectedAch.titleEn}
                    </h4>
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {selectedAch.cat} · {selectedAch.rarity}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm">
                      {lang === "ID" ? selectedAch.desc : selectedAch.descEn}
                    </p>
                  </div>
                </div>
              );
            })()}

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
                  avatarIcon={prog.avatarIcon || ""}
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

            {!prog.earnedBadgeIds.includes(selectedAch.id) && (() => {
              const cat = selectedAch.cat;
              const isProfileBadge = selectedAch.id === "a50";
              const isLbBadge = cat === "Ranking & Recognition";
              const isProjectBadge =
                cat === "Project Simulation" ||
                cat === "Project Specialization" ||
                cat === "Problem Solving & Quality";
              const target: RouteKey = isProfileBadge
                ? "profile"
                : isLbBadge
                  ? "leaderboard"
                  : isProjectBadge
                    ? "projects"
                    : "learn";
              const label =
                lang === "ID"
                  ? isProfileBadge
                    ? "Atur Frame di Profile →"
                    : isLbBadge
                      ? "Lihat Peringkat di Leaderboard →"
                      : isProjectBadge
                        ? "Mulai Proyek di Project Simulation →"
                        : "Kerjakan Task di Learn →"
                  : isProfileBadge
                    ? "Manage Frames in Profile →"
                    : isLbBadge
                      ? "Open Leaderboard →"
                      : isProjectBadge
                        ? "Start a Project Simulation →"
                        : "Start Task in Learn →";
              return (
                <button
                  onClick={() => {
                    setRoute(target);
                    setSelectedAch(null);
                  }}
                  className="bouncy-btn w-full py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-md"
                >
                  {label}
                </button>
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

            {/* Download Social Share Templates (Portrait IG Story / Landscape Presentasi / Card SVG) */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-500 flex items-center justify-between">
                <span>Download Template Bagikan (PNG):</span>
                <span className="text-[10px] font-extrabold text-brand-light">
                  {selectedAch.rarity === "Mythical"
                    ? "✨ Overlay Mythical"
                    : selectedAch.rarity === "Legendary"
                      ? "★ Overlay Legendary"
                      : "Overlay Default"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={() => downloadShareTemplate(selectedAch, "portrait")}
                  disabled={!prog.earnedBadgeIds.includes(selectedAch.id)}
                  className="bouncy-btn py-2.5 px-3 rounded-xl text-xs font-bold bg-brand-light text-white shadow-md disabled:opacity-45 disabled:cursor-not-allowed disabled:bg-slate-400 dark:disabled:bg-slate-700"
                >
                  {prog.earnedBadgeIds.includes(selectedAch.id)
                    ? "📱 Portrait · IG Story (PNG)"
                    : "🔒 Terkunci"}
                </button>
                <button
                  onClick={() => downloadShareTemplate(selectedAch, "landscape")}
                  disabled={!prog.earnedBadgeIds.includes(selectedAch.id)}
                  className="bouncy-btn py-2.5 px-3 rounded-xl text-xs font-bold bg-indigo-600 dark:bg-indigo-500 text-white shadow-md disabled:opacity-45 disabled:cursor-not-allowed disabled:bg-slate-400 dark:disabled:bg-slate-700"
                >
                  {prog.earnedBadgeIds.includes(selectedAch.id)
                    ? "🖥️ Landscape · Presentasi (PNG)"
                    : "🔒 Terkunci"}
                </button>
              </div>
              <button
                onClick={() => downloadSvg(selectedAch)}
                disabled={!prog.earnedBadgeIds.includes(selectedAch.id)}
                className="bouncy-btn w-full py-2 rounded-xl text-[11px] font-bold glass-card text-slate-700 dark:text-slate-200 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {prog.earnedBadgeIds.includes(selectedAch.id)
                  ? "Download Kartu Saja (SVG Valid XML)"
                  : "🔒 Selesaikan Badge untuk Download"}
              </button>
            </div>

            {/* Copyable Social Caption */}
            <div className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-700/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500">Caption siap posting:</span>
                <button
                  onClick={() => copyShareCaption(selectedAch)}
                  className="text-[11px] font-extrabold text-brand-light hover:underline"
                >
                  📋 Salin Caption
                </button>
              </div>
              <textarea
                readOnly
                rows={3}
                value={shareTextFor(selectedAch)}
                onClick={(e) => (e.currentTarget as HTMLTextAreaElement).select()}
                className="w-full rounded-xl p-2.5 text-[11px] leading-relaxed bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 resize-none focus:outline-none focus:ring-2 focus:ring-brand-light/40"
              />
            </div>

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

      {/* Help & Support Modal — Actually useful & clickable! */}
      {supportOpen && (
        <div onClick={() => setSupportOpen(false)} className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="glass-card rounded-3xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold">{lang === "ID" ? "Bantuan & Panduan Cepat" : "Help & Quick Guide"}</h3>
              <button onClick={() => setSupportOpen(false)} className="w-8 h-8 rounded-lg font-bold">✕</button>
            </div>
            <div className="space-y-2 text-xs">
              <button
                onClick={() => { setRoute("learn"); setSupportOpen(false); }}
                className="w-full text-left p-3 rounded-xl bg-white/60 dark:bg-slate-800/40 hover:border-brand-light border border-transparent transition"
              >
                <div className="font-bold">{lang === "ID" ? "📘 Buka Roadmap 20 Modul →" : "📘 Open 20-Module Roadmap →"}</div>
                <div className="text-slate-500 mt-0.5">
                  {lang === "ID"
                    ? "Mulai dari M01 untuk membuka modul prasyarat, latihan rumus, dan Mastery Assessment."
                    : "Start from M01 to unlock prerequisite modules, formula drills, and Mastery Assessments."}
                </div>
              </button>
              <button
                onClick={() => { setRoute("projects"); setSupportOpen(false); }}
                className="w-full text-left p-3 rounded-xl bg-white/60 dark:bg-slate-800/40 hover:border-brand-light border border-transparent transition"
              >
                <div className="font-bold">{lang === "ID" ? "🧩 Cara Kerja Simulasi Proyek →" : "🧩 How Project Simulations Work →"}</div>
                <div className="text-slate-500 mt-0.5">
                  {lang === "ID"
                    ? "Maks 1 proyek aktif. Setiap kali mulai baru, kasus & dataset dibuat ulang secara acak. Penilaian memakai rubrik 40/25/20/15."
                    : "Max 1 active project. Every restart generates a fresh random case & dataset. Scored on the 40/25/20/15 rubric."}
                </div>
              </button>
              <a
                href="mailto:kosarfatin@gmail.com?subject=Bantuan%20FUNCEL"
                className="block p-3 rounded-xl bg-white/60 dark:bg-slate-800/40 hover:border-brand-light border border-transparent transition"
              >
                <div className="font-bold">{lang === "ID" ? "✉️ Laporkan Bug / Hubungi Support →" : "✉️ Report a Bug / Contact Support →"}</div>
                <div className="text-slate-500 mt-0.5">kosarfatin@gmail.com</div>
              </a>
              <Link
                href="/privacy"
                onClick={() => setSupportOpen(false)}
                className="block p-2.5 text-center rounded-xl font-bold text-slate-500 hover:text-brand-light"
              >
                Privacy Policy →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
