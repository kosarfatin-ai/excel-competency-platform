export type RarityTier = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary" | "Mythical";

export interface Achievement {
  id: string;
  title: string;
  titleEn: string;
  cat: string;
  rarity: RarityTier;
  icon: string;
  earned: boolean;
  desc: string;
  descEn: string;
  frameId?: "frame-purple-flame" | "frame-glitch-ice";
}

export const RARITY_POINTS: Record<RarityTier, number> = {
  Common: 10,
  Uncommon: 25,
  Rare: 50,
  Epic: 100,
  Legendary: 250,
  Mythical: 500,
};

export const ACHIEVEMENT_CATEGORIES = [
  "Learning Journey",
  "Formula Mastery",
  "Project Simulation",
  "Project Specialization",
  "Problem Solving & Quality",
  "Consistency & Habits",
  "Ranking & Recognition",
  "Community & Fun Milestones",
] as const;

export const LEADERBOARD_CATEGORIES = [
  "Project Performance",
  "Competency Mastery",
  "Accuracy & Efficiency",
  "Achievement Points",
  "Consistent Progress",
] as const;

export const ACHIEVEMENTS: Achievement[] = [
  { id: "a1", title: 'Selamat Datang di Dunia "="', titleEn: 'Welcome to the "=" Club', cat: "Learning Journey", rarity: "Common", icon: "=", earned: true, desc: "Akhirnya ngetik tanda sama dengan pertama tanpa panik lihat #VALUE!.", descEn: "Typed your first equals sign without panicking at #VALUE!." },
  { id: "a13", title: "Resmi Daftar, Belum Kabur", titleEn: "Actually Showed Up", cat: "Learning Journey", rarity: "Common", icon: "🚀", earned: true, desc: "Lengkapi profil, pilih versi Excel, dan mulai modul pertama.", descEn: "Completed your profile, picked an Excel version, and started module one." },
  { id: "a2", title: "Lulusan Tanpa Ctrl+Z Berlebih", titleEn: "Barely Touched Undo", cat: "Learning Journey", rarity: "Uncommon", icon: "✅", earned: true, desc: "Tuntaskan satu modul penuh 9 bagian tanpa kabur di tengah jalan.", descEn: "Finished all 9 parts of a module without rage-quitting." },
  { id: "a14", title: "Mahasiswa Jalur Kilat", titleEn: "Speedrun Scholar", cat: "Learning Journey", rarity: "Rare", icon: "⚡", earned: false, desc: "Lulus Challenge Assessment dalam 1 kali coba tanpa buka modul dulu.", descEn: "Passed a Challenge Assessment on the first try without opening lessons." },
  { id: "a15", title: "Tukang Hitung Bersyarat", titleEn: "Conditional Accountant", cat: "Formula Mastery", rarity: "Common", icon: "∑", earned: true, desc: "Lulus latihan pertama SUMIFS & COUNTIFS tanpa salah tanda kutip.", descEn: "Passed your first SUMIFS & COUNTIFS drill without quote-mark chaos." },
  { id: "a3", title: "Cerai dari VLOOKUP", titleEn: "Breakup With VLOOKUP", cat: "Formula Mastery", rarity: "Uncommon", icon: "🔍", earned: true, desc: "Lulus bundle VLOOKUP & XLOOKUP—arah kiri pun akhirnya bisa dicari.", descEn: "Passed VLOOKUP & XLOOKUP bundle and discovered looking left is legal." },
  { id: "a4", title: "Pawang #N/A & #REF!", titleEn: "Error Whisperer", cat: "Formula Mastery", rarity: "Rare", icon: "🛡️", earned: false, desc: "Jinakkan 3 error paling horor di Excel pakai IFERROR & nested logic.", descEn: "Tamed Excel's scariest errors using IFERROR and nested logic." },
  { id: "a16", title: "Arsitek Dua Arah", titleEn: "Two-Way Wizard", cat: "Formula Mastery", rarity: "Rare", icon: "🧭", earned: false, desc: "Taklukkan Two-Way Lookup dengan INDEX/MATCH bersarang tanpa drama.", descEn: "Conquered Two-Way Lookup with nested INDEX/MATCH and zero drama." },
  { id: "a17", title: "Bukan Tukang Potong Biasa", titleEn: "Text Surgeon", cat: "Formula Mastery", rarity: "Epic", icon: "✂️", earned: false, desc: "Bedah teks kacau pakai TEXTBEFORE, TEXTAFTER, LEFT, MID, RIGHT.", descEn: "Dissected messy text with TEXTBEFORE, TEXTAFTER, LEFT, MID, RIGHT." },
  { id: "a12", title: "Kembaran Albert Einstein", titleEn: "Einstein's Backup Account", cat: "Formula Mastery", rarity: "Mythical", icon: "🔥", earned: false, desc: "Lulus semua proyek Advanced ≥ 90 dengan hint nyaris nol.", descEn: "Passed every Advanced project ≥ 90 with near-zero hints.", frameId: "frame-purple-flame" },
  { id: "a5", title: "Magang Virtual Digaji Ilmu", titleEn: "Paid in Pure Skills", cat: "Project Simulation", rarity: "Uncommon", icon: "💼", earned: true, desc: "Selesaikan proyek simulasi bisnis Intermediate pertama.", descEn: "Completed your first Intermediate business project." },
  { id: "a18", title: "Tanpa Tombol Pause, Tanpa Panik", titleEn: "No-Pause Commando", cat: "Project Simulation", rarity: "Rare", icon: "⏱️", earned: false, desc: "Selesaikan proyek dari Start sampai Submit dengan 0 jeda.", descEn: "Finished a project from Start to Submit with zero pauses." },
  { id: "a6", title: "Penyelamat Deadline Bos", titleEn: "Corporate Lifesaver", cat: "Project Simulation", rarity: "Epic", icon: "🦸", earned: false, desc: "Lulus proyek Advanced ≥ 80 sebelum deadline memanas.", descEn: "Passed an Advanced project at ≥ 80 before the deadline." },
  { id: "a19", title: "Konsultan Tarif Mahal", titleEn: "Overpaid Consultant Energy", cat: "Project Simulation", rarity: "Legendary", icon: "💎", earned: false, desc: "Lulus 5 proyek simulasi rata-rata ≥ 90 pada percobaan pertama.", descEn: "Passed 5 simulations averaging ≥ 90 on the first attempt." },
  { id: "a7", title: "Raja & Ratu Nota Retail", titleEn: "Receipt Royalty", cat: "Project Specialization", rarity: "Epic", icon: "🧾", earned: false, desc: "Kuasai 3 proyek spesialisasi Retail Sales berturut-turut.", descEn: "Conquered 3 Retail Sales specialization projects in a row." },
  { id: "a20", title: "Bendahara Anti-Selisih", titleEn: "Zero-Discrepancy CFO", cat: "Project Specialization", rarity: "Epic", icon: "⚖️", earned: false, desc: "Kuasai 3 proyek Finance & Budgeting dengan presisi tinggi.", descEn: "Completed 3 Finance & Budgeting projects precisely." },
  { id: "a21", title: "Dewa Dashboard & Pivot", titleEn: "PivotTable Deity", cat: "Project Specialization", rarity: "Legendary", icon: "📊", earned: false, desc: "Selesaikan jalur Reporting & Analytics skor ≥ 85.", descEn: "Finished Reporting & Analytics track scoring ≥ 85." },
  { id: "a22", title: "Dokter Sheet Berantakan", titleEn: "Spreadsheet ER Doctor", cat: "Problem Solving & Quality", rarity: "Uncommon", icon: "🩺", earned: true, desc: "Perbaiki seluruh error formula pada sesi Error Identification.", descEn: "Fixed every broken formula in Error Identification." },
  { id: "a8", title: "Anti-Hardcode Club", titleEn: "Hardcode Haters Club", cat: "Problem Solving & Quality", rarity: "Rare", icon: "🧪", earned: true, desc: "Submit proyek tanpa angka asal ketik—semua formula hidup.", descEn: "Submitted a project with zero hardcoded cheats." },
  { id: "a23", title: "Perfeksionis Garis Keras", titleEn: "Zero-Defect Lunatic", cat: "Problem Solving & Quality", rarity: "Epic", icon: "🎯", earned: false, desc: "Submit 3 proyek berturut-turut tanpa isu Critical/Major.", descEn: "3 straight projects with zero Critical or Major issues." },
  { id: "a24", title: "Pemanasan Sebelum Ngopi", titleEn: "Pre-Coffee Warmup", cat: "Consistency & Habits", rarity: "Common", icon: "☕", earned: true, desc: "Selesaikan 1 latihan simulator sebelum jam 09.00 pagi.", descEn: "Completed a drill before 9:00 AM." },
  { id: "a9", title: "Rajin Sebelum Disuruh Bos", titleEn: "Self-Propelled Nerd", cat: "Consistency & Habits", rarity: "Rare", icon: "📅", earned: false, desc: "Pertahankan progres terverifikasi 4 minggu berturut-turut.", descEn: "Kept a verified learning streak for 4 straight weeks." },
  { id: "a25", title: "Kalender Tanpa Hari Merah", titleEn: "Rest Day? Never Heard of It", cat: "Consistency & Habits", rarity: "Epic", icon: "📆", earned: false, desc: "Pertahankan streak progres terverifikasi 90 hari.", descEn: "Kept a verified streak alive for 90 consecutive days." },
  { id: "a26", title: "Warga Baru Papan Atas", titleEn: "Rookie of the Grid", cat: "Ranking & Recognition", rarity: "Rare", icon: "🏅", earned: false, desc: "Masuk Top 100 di salah satu dari 5 kategori Leaderboard.", descEn: "Entered the Top 100 in any Leaderboard category." },
  { id: "a10", title: "Anak Emas Spreadsheet", titleEn: "Golden Child of the Grid", cat: "Ranking & Recognition", rarity: "Legendary", icon: "🌟", earned: false, desc: "Tembus Top 20 nasional kategori Project Performance.", descEn: "Cracked Top 20 in Project Performance." },
  { id: "a27", title: "Penguasa Tahta Excel", titleEn: "Supreme Grid Sovereign", cat: "Ranking & Recognition", rarity: "Mythical", icon: "🧊", earned: false, desc: "Tembus Top 3 All-Time di Project Performance / Mastery.", descEn: "Reached All-Time Top 3 in Project Performance or Mastery.", frameId: "frame-glitch-ice" },
  { id: "a28", title: "Penjelajah Hint Sejati", titleEn: "Professional Hint Collector", cat: "Community & Fun Milestones", rarity: "Common", icon: "💡", earned: true, desc: "Pakai 3 tingkat hint dalam 1 latihan—yang penting paham!", descEn: "Used all 3 hint tiers on one drill—learning is learning!" },
  { id: "a29", title: "Tim Lembur Estetik", titleEn: "Midnight Aesthetic Crew", cat: "Community & Fun Milestones", rarity: "Uncommon", icon: "🌙", earned: false, desc: "Selesaikan latihan jam 22.00–03.00 dengan Dark Mode aktif.", descEn: "Completed a drill 10 PM–3 AM in Dark Mode." },
  { id: "a11", title: "Budak Excel Akut", titleEn: "Certified Spreadsheet Goblin", cat: "Community & Fun Milestones", rarity: "Rare", icon: "🦍", earned: true, desc: "Latihan 5 hari berturut-turut skor ≥ 90.", descEn: "5 straight days scoring ≥ 90." },
];

export const MAX_HIGHLIGHTED_BADGES = 3;

export function maskDisplayName(name: string, isSelf = false): string {
  if (isSelf) return `${name} (You)`;
  return name
    .trim()
    .split(" ")
    .map((p) => (p.length <= 2 ? `${p[0]}*` : `${p[0]}${"*".repeat(p.length - 2)}${p[p.length - 1]}`))
    .join(" ");
}
