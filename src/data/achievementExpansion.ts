// FUNCEL : Achievement Expansion Library v1.0 (a40-a56)
// Canonical source: Achievement_Expansion_Library_v1.0.json
// Non-negotiable rules:
// - Existing achievements a1-a39 in platformData.ts MUST remain untouched.
// - User-facing titles are witty Indonesian names; frame_key is internal only.
// - 24 Uncommon/Rare/Epic ideas from JSON are NAME_IDEA_ONLY and NOT activated.
// - Criteria missing real telemetry are safely marked BLOCKED (zero fake unlocks).

export type ExpansionRarity = "Legendary" | "Mythical";
export type ExpansionAuditStatus = "READY" | "READY_IF_TRACKED" | "NEEDS_DEPENDENCIES" | "BLOCKED";

export type ExpansionFrameKey =
  | "jade_resonance"
  | "cobalt_pulse"
  | "chrono_dial"
  | "tidal_glass"
  | "obsidian_pendulum"
  | "magnetic_flux"
  | "deepfield_atlas"
  | "ember_sigil"
  | "verdant_circuit"
  | "aurora_meridian"
  | "mosaic_current"
  | "pearlshift"
  | "infinite_loom"
  | "abyssal_resonance"
  | "eclipse_first_cell"
  | "genesis_engine"
  | "paradox_architecture";

export interface ExpansionAchievement {
  id: string;
  code: string;
  rarity: ExpansionRarity;
  category: string;
  title: string;
  criteria: string;
  criteria_short: string;
  evidence_required: string;
  frame_key: ExpansionFrameKey;
  visual_direction: string;
  motion_loop: string;
  source_validation_code: string;
  audit_status: ExpansionAuditStatus;
  audit_code: string;
  audit_note: string;
}

export const EXPANSION_CURRICULUM_SNAPSHOT_ID = "funcel-curr-v1.0";
export const CORE_SIX_MODULE_IDS = ["M05", "M03", "M04", "M06", "M13", "M12"] as const;
export const FULL_CURRICULUM_MODULE_COUNT = 20;

export const EXPANSION_ACHIEVEMENTS: ExpansionAchievement[] = [
  {
    "id": "a40",
    "code": "L01",
    "rarity": "Legendary",
    "category": "Learning Journey",
    "title": "Khatam Excel, Belum Khatam Hidup",
    "criteria": "Meraih Mastery Achieved pada keenam modul inti Excel dalam satu versi kurikulum yang ditetapkan: XLOOKUP/VLOOKUP; SUMIFS/COUNTIFS; IF/IFS/IFERROR; TRIM/TEXTSPLIT; INDEX/MATCH (2-Way); dan PivotTable & Slicer.",
    "criteria_short": "Mastery Achieved pada seluruh 6 modul inti dalam kurikulum versi yang ditetapkan.",
    "evidence_required": "Enam status Mastery Achieved yang terhubung ke curriculum_version_id dan module_id.",
    "frame_key": "jade_resonance",
    "visual_direction": "Cincin mineral bersegmen dengan bentuk asimetris halus, aksen jade dan satu penanda kristal kecil; pusat transparan dan tidak memakai ornamen buku/ikon Excel.",
    "motion_loop": "Satu sapuan cahaya tipis mengitari ring searah jarum jam setiap 5.5 detik; penanda kristal berdenyut lembut sekali per putaran; loop tanpa hentakan.",
    "source_validation_code": "READY_WITH_VERSION_SCOPE",
    "audit_status": "READY",
    "audit_code": "READY_WITH_VERSION_SCOPE",
    "audit_note": "6 core modules mapped to curriculumCatalog v1.0 (M05, M03, M04, M06, M13, M12). Checks masteredModuleIds only (not completedLearnIds)."
  },
  {
    "id": "a41",
    "code": "L02",
    "rarity": "Legendary",
    "category": "Formula Mastery",
    "title": "Dukun Rumus Naik Pangkat",
    "criteria": "Memperoleh Formula Correctness minimal 95/100 pada lima proyek Advanced unik, dengan kompetensi formula dari minimal tiga kelompok fungsi yang berbeda.",
    "criteria_short": "Formula Correctness ≥95 pada 5 proyek Advanced unik dan ≥3 kelompok fungsi.",
    "evidence_required": "Skor formula correctness tervalidasi, project_blueprint_id unik, difficulty Advanced, dan function_group.",
    "frame_key": "cobalt_pulse",
    "visual_direction": "Cincin cobalt-blue berlapis dua dengan empat node kecil terpisah dan satu jalur energi yang tidak simetris; bentuk bukan halo klasik.",
    "motion_loop": "Empat node menyala berurutan dengan jeda halus; jejak energi melintas satu kali setiap 4.8 detik.",
    "source_validation_code": "REQUIRES_SCORE_FIELD_AND_GROUP_TAGS",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing distinct Formula Correctness sub-score (0-100) and function_group taxonomy on submitted project records. Cannot substitute total project score."
  },
  {
    "id": "a42",
    "code": "L03",
    "rarity": "Legendary",
    "category": "Project Simulation",
    "title": "Keliling Delapan Dunia, Bukan Cuma Scroll",
    "criteria": "Lulus minimal satu proyek simulasi resmi yang unik pada masing-masing dari delapan kategori bisnis. Setiap kategori harus diwakili oleh blueprint berbeda; variasi dataset dari blueprint yang sama tidak dihitung sebagai proyek berbeda.",
    "criteria_short": "Lulus proyek resmi dari seluruh 8 kategori bisnis; setiap kategori memakai blueprint unik.",
    "evidence_required": "Submission resmi berstatus passed, blueprint_id, category_id, dan variant_id.",
    "frame_key": "chrono_dial",
    "visual_direction": "Cincin presisi dengan takik pendek yang tidak seragam, satu indeks penunjuk dan jalur orbit offset; palet biru baja dan perak.",
    "motion_loop": "Indeks bergerak perlahan melintasi sebagian busur selama 7 detik; takik menyala saat dilewati; tidak ada angka atau dial jam literal.",
    "source_validation_code": "READY_IF_8_CATEGORIES_PUBLISHED",
    "audit_status": "READY",
    "audit_code": "READY_WITH_VERSION_SCOPE",
    "audit_note": "All 8 categories & 24 unique blueprint IDs exist in scenarioLibrary.ts. Must only count official passed unique blueprint_ids (variants excluded)."
  },
  {
    "id": "a43",
    "code": "L04",
    "rarity": "Legendary",
    "category": "Project Simulation",
    "title": "Brief Masuk, Solusi Keluar",
    "criteria": "Lulus empat proyek Advanced dari empat kategori bisnis berbeda; setiap proyek memperoleh Business Analysis minimal 23/25 dan rekomendasi dinyatakan memenuhi rubric contextual review.",
    "criteria_short": "4 proyek Advanced dari 4 kategori; Business Analysis ≥23/25 dan contextual review lulus.",
    "evidence_required": "Passed submission, difficulty, category_id, Business Analysis score, contextual_review_status.",
    "frame_key": "tidal_glass",
    "visual_direction": "Rangka kaca cair aqua dengan tepian transparan dan potongan refraktif kecil; siluet terbuka di beberapa titik, bukan frame bertabur kristal.",
    "motion_loop": "Riak refraksi berjalan di tepian dalam loop 6.2 detik; dua highlight transparan muncul bergantian, tanpa gelembung besar.",
    "source_validation_code": "REQUIRES_CONTEXT_REVIEW_STATUS",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing persisted Business Analysis sub-score (out of 25) and contextual_review_status field."
  },
  {
    "id": "a44",
    "code": "L05",
    "rarity": "Legendary",
    "category": "Project Specialization",
    "title": "Serba Bisa, Bukan Serba Ngaku",
    "criteria": "Meraih status Mastery pada ketiga jalur spesialisasi resmi yang dikonfigurasi platform: Retail Sales, Finance & Budgeting, serta Reporting & Analytics.",
    "criteria_short": "Mastery pada 3 jalur spesialisasi resmi yang telah dikonfigurasi.",
    "evidence_required": "Specialization_path_id dan mastery_status untuk ketiga path yang terdaftar.",
    "frame_key": "obsidian_pendulum",
    "visual_direction": "Cincin grafit obsidian dengan satu aksen bandul geometris kecil pada sisi luar; detail tembaga gelap, bukan ornamen mahkota.",
    "motion_loop": "Bandul pendek berayun dengan amplitudo kecil selama 2.8 detik; satu pantulan cahaya redup pada permukaan obsidian.",
    "source_validation_code": "REQUIRES_FORMAL_PATH_MASTERY_MODEL",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Retail Sales, Finance & Budgeting, and Reporting & Analytics are not yet modeled as formal specialization paths with persisted mastery_status."
  },
  {
    "id": "a45",
    "code": "L06",
    "rarity": "Legendary",
    "category": "Project Specialization",
    "title": "Pindah Industri, Nggak Pindah Otak",
    "criteria": "Lulus lima proyek resmi dari minimal lima industri berbeda. Kelima proyek harus berasal dari blueprint berbeda, bukan hanya variasi dari blueprint yang sama.",
    "criteria_short": "Lulus 5 blueprint unik dari minimal 5 industri berbeda.",
    "evidence_required": "Passed submission, blueprint_id, industry_id, variation_id.",
    "frame_key": "magnetic_flux",
    "visual_direction": "Struktur busur logam dengan tiga node heksagonal kecil yang tidak simetris; warna gunmetal, teal, dan aksen perak.",
    "motion_loop": "Node bergerak pada orbit pendek dengan kecepatan berbeda; jalur fluks menyala perlahan setiap 7.2 detik.",
    "source_validation_code": "READY_IF_INDUSTRY_METADATA_EXISTS",
    "audit_status": "READY",
    "audit_code": "READY_WITH_VERSION_SCOPE",
    "audit_note": "Normalized industry field & unique blueprint IDs exist in scenarioLibrary.ts. Unlocks only on official passed unique blueprints across >=5 industries."
  },
  {
    "id": "a46",
    "code": "L07",
    "rarity": "Legendary",
    "category": "Problem Solving & Quality",
    "title": "Data Mentah Jangan Disentuh!",
    "criteria": "Menyelesaikan lima proyek resmi dengan seluruh tabel sumber tetap utuh dan lolos pemeriksaan integritas data 100%; seluruh proses pembersihan/perbaikan dilakukan pada salinan atau area kerja yang ditentukan.",
    "criteria_short": "5 proyek; raw source data tidak berubah dan pemeriksaan integritas 100%.",
    "evidence_required": "Hash/snapshot raw tables saat assignment dibuat dibandingkan saat submission; exception list untuk perubahan yang diizinkan.",
    "frame_key": "deepfield_atlas",
    "visual_direction": "Peta koordinat abstrak dengan ring navy tipis, titik posisi kecil dan garis lintasan pendek; tidak menggunakan peta dunia atau kompas generik.",
    "motion_loop": "Dua titik koordinat bergeser sangat halus dan garis grid memiliki parallax ringan setiap 8 detik.",
    "source_validation_code": "REQUIRES_RAW_DATA_INTEGRITY_CHECK",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing immutable raw-table hash/snapshot integrity comparison at assignment vs submission."
  },
  {
    "id": "a47",
    "code": "L08",
    "rarity": "Legendary",
    "category": "Problem Solving & Quality",
    "title": "Selisih Nol, Tidur Nyenyak",
    "criteria": "Menyelesaikan lima proyek multi-tabel yang ditandai memiliki tugas reconciliation, dengan seluruh pemeriksaan rekonsiliasi wajib lolos tanpa selisih yang tidak terjelaskan.",
    "criteria_short": "5 proyek multi-tabel dengan seluruh reconciliation checks wajib lulus.",
    "evidence_required": "Project flag reconciliation_required, reconciliation test results, dan passed submission.",
    "frame_key": "ember_sigil",
    "visual_direction": "Ring tembaga gelap dengan jalur retakan cahaya abstrak yang terputus-putus dan satu titik bara kecil; tidak meniru lambang rune populer.",
    "motion_loop": "Garis cahaya menelusuri bagian ring, lalu meredup; siklus 5.4 detik dengan intensitas rendah.",
    "source_validation_code": "READY_IF_RECONCILIATION_TESTS_TAGGED",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing explicit reconciliation_required project flag and persisted reconciliation test results."
  },
  {
    "id": "a48",
    "code": "L09",
    "rarity": "Legendary",
    "category": "Consistency & Habits",
    "title": "Bukan Rajin Dadakan",
    "criteria": "Mencatat aktivitas belajar terverifikasi pada minimal 20 dari 26 minggu dalam satu jendela 26 minggu berjalan. Minggu tidak harus berurutan; aktivitas berulang dalam minggu yang sama tetap dihitung satu minggu.",
    "criteria_short": "Aktif belajar terverifikasi pada ≥20 dari 26 minggu berjalan.",
    "evidence_required": "Unique qualifying learning weeks in rolling 26-week window.",
    "frame_key": "verdant_circuit",
    "visual_direction": "Cincin jalur sirkuit organik hijau dengan beberapa cabang pendek dan node bundar; menghindari ikon daun atau simbol daur ulang.",
    "motion_loop": "Arus cahaya menempuh jalur sirkuit secara berurutan setiap 6.5 detik; node menyala saat dilewati.",
    "source_validation_code": "READY_IF_WEEKLY_ACTIVITY_EVENTS_EXIST",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing persisted qualifying weekly learning event log across a rolling 26-week window (login alone must not count)."
  },
  {
    "id": "a49",
    "code": "L10",
    "rarity": "Legendary",
    "category": "Ranking & Recognition",
    "title": "Jago Banyak Papan, Bukan Cuma Satu",
    "criteria": "Masuk Top 20 pada minimal tiga dari lima kategori leaderboard dalam periode bulanan yang sama dan sudah ditutup/finalized.",
    "criteria_short": "Top 20 pada ≥3 dari 5 leaderboard categories di monthly snapshot yang sama.",
    "evidence_required": "Finalized monthly leaderboard snapshots, category_id, rank, period_id.",
    "frame_key": "aurora_meridian",
    "visual_direction": "Pita aurora berlapis tipis yang melengkung pada sisi luar ring dengan gradasi cyan, teal, violet; komposisi tidak berbentuk mahkota.",
    "motion_loop": "Pita warna bergeser perlahan dan highlight bergerak dari kiri ke kanan setiap 8 detik.",
    "source_validation_code": "READY_IF_5_CATEGORIES_AND_SNAPSHOTS_EXIST",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing finalized monthly leaderboard snapshots (only client/live rankings currently exist)."
  },
  {
    "id": "a50",
    "code": "L11",
    "rarity": "Legendary",
    "category": "Community & Fun Milestones",
    "title": "Gonta-Ganti Bingkai, Skill Tetap",
    "criteria": "Mengaktifkan lima avatar frame berbeda yang sudah dimiliki, dengan setiap frame dipasang pada setidaknya satu tanggal kalender yang berbeda.",
    "criteria_short": "Memasang 5 frame berbeda yang sudah dimiliki pada tanggal yang berbeda.",
    "evidence_required": "Frame equip events, owned frame IDs, distinct frame IDs and calendar dates.",
    "frame_key": "mosaic_current",
    "visual_direction": "Ring tersusun dari bidang geometris asimetris dengan celah kecil dan aksen warna terbatas; tidak menyerupai kaca patri klasik.",
    "motion_loop": "Segmen mendapat highlight bergantian dalam pola mengalir setiap 7 detik; base ring tetap stabil.",
    "source_validation_code": "READY_IF_FRAME_EQUIP_EVENTS_EXIST",
    "audit_status": "READY_IF_TRACKED",
    "audit_code": "NEEDS_CONFIGURATION",
    "audit_note": "Add frameEquipHistory: { frameId: string; date: string }[] to UserProgress on equip. Counts 5 distinct owned frame IDs equipped on 5 distinct calendar dates."
  },
  {
    "id": "a51",
    "code": "L12",
    "rarity": "Legendary",
    "category": "Problem Solving & Quality",
    "title": "Pawang Rumus Siluman",
    "criteria": "Mengidentifikasi dan memperbaiki minimal sepuluh kesalahan logika formula yang menghasilkan output salah tanpa menampilkan error Excel, tersebar pada minimal tiga proyek resmi; seluruh hidden correctness tests untuk kasus tersebut harus lulus.",
    "criteria_short": "Memperbaiki ≥10 logical formula faults tanpa error Excel di ≥3 proyek; seluruh hidden tests lulus.",
    "evidence_required": "Tagged logical-fault test cases, project IDs, corrected formula outcomes, hidden test pass records.",
    "frame_key": "pearlshift",
    "visual_direction": "Permukaan nacre berlapis dengan siluet organik halus dan kilau mutiara yang tidak rata; warna pearl, lavender, dan aqua lembut.",
    "motion_loop": "Satu kilau pearlescent melintas menyilang pada permukaan setiap 6.7 detik, dengan perubahan warna yang sangat halus.",
    "source_validation_code": "REQUIRES_LOGICAL_FAULT_TEST_BANK",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing server-side hidden logical-fault test bank distinguishing silent wrong outputs from #N/A/#REF! errors."
  },
  {
    "id": "a52",
    "code": "M01",
    "rarity": "Mythical",
    "category": "Learning Journey",
    "title": "Excel Khatam, Hidup Masih Loading",
    "criteria": "Meraih Mastery Achieved pada seluruh modul resmi yang tercakup dalam satu versi kurikulum lengkap yang telah dipublikasikan, termasuk modul inti dan lanjutan. Modul yang terbit setelah versi snapshot tidak mengubah pencapaian historis.",
    "criteria_short": "Mastery pada seluruh modul dalam satu versi kurikulum lengkap yang dipublikasikan.",
    "evidence_required": "All published module IDs in curriculum_version_id have Mastery Achieved.",
    "frame_key": "infinite_loom",
    "visual_direction": "Beberapa jalur melengkung saling menjalin membentuk bingkai dimensional, dengan ruang tengah lega; warna platinum, violet, dan cahaya champagne.",
    "motion_loop": "Tiga jalur orbit berlapis bergerak dengan kecepatan dan arah berbeda; parallax lembut dalam loop 12 detik.",
    "source_validation_code": "REQUIRES_VERSIONED_FULL_CURRICULUM",
    "audit_status": "READY",
    "audit_code": "READY_WITH_VERSION_SCOPE",
    "audit_note": "Snapshot curriculum_version_id = 'funcel-curr-v1.0' (20 modules M01-M20). Checks masteredModuleIds for all 20 modules."
  },
  {
    "id": "a53",
    "code": "M02",
    "rarity": "Mythical",
    "category": "Project Simulation",
    "title": "Delapan Bidang, Satu Jawaban",
    "criteria": "Lulus minimal satu proyek Advanced pada masing-masing dari delapan kategori bisnis; setiap proyek memperoleh skor total minimal 90/100, Business Analysis minimal 23/25, dan contextual review berstatus passed.",
    "criteria_short": "8 kategori bisnis; proyek Advanced; skor ≥90, Business Analysis ≥23/25, contextual review lulus.",
    "evidence_required": "Eight distinct category IDs, distinct blueprint IDs, official passed submission, scores and review states.",
    "frame_key": "abyssal_resonance",
    "visual_direction": "Kedalaman biru gelap dengan struktur lengkung bioluminescent dan partikel kecil; bentuk organik abstrak, bukan tentakel atau makhluk laut.",
    "motion_loop": "Gelombang cahaya mengalir dari lapisan belakang ke depan; partikel bergerak lambat dalam loop 9.5 detik.",
    "source_validation_code": "REQUIRES_8_ADVANCED_CATEGORIES_AND_CONTEXT_REVIEW",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing Business Analysis >=23/25 sub-score and contextual_review_status across all 8 Advanced categories."
  },
  {
    "id": "a54",
    "code": "M03",
    "rarity": "Mythical",
    "category": "Consistency & Habits",
    "title": "Kompetensi Nggak Karatan",
    "criteria": "Mempertahankan seluruh kompetensi inti dalam status Verified selama 12 bulan berturut-turut dan menyelesaikan semua reassessment yang jatuh tempo dalam periode tersebut; tidak boleh ada status Verification Pending yang belum diselesaikan pada akhir periode.",
    "criteria_short": "Seluruh core competencies Verified selama 12 bulan; seluruh reassessment tepat waktu.",
    "evidence_required": "Competency history snapshots, verification timestamps, reassessment records and end-date status.",
    "frame_key": "eclipse_first_cell",
    "visual_direction": "Cincin gerhana asimetris dengan corona berlapis tipis dan pusat terbuka; perpaduan tinta gelap, platinum dan cahaya emas pucat.",
    "motion_loop": "Corona bergerak melingkar sangat lambat; bayangan melintas sebagian busur sekali setiap 10 detik.",
    "source_validation_code": "REQUIRES_COMPETENCY_HISTORY_AND_REASSESSMENT",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing 12-month competency verification history snapshots and due reassessment records."
  },
  {
    "id": "a55",
    "code": "M04",
    "rarity": "Mythical",
    "category": "Ranking & Recognition",
    "title": "Lima Papan, Satu Takhta",
    "criteria": "Menduduki peringkat pertama pada kelima kategori leaderboard dalam snapshot All-Time yang sama setelah seluruh perhitungan dan proses verifikasi periode selesai.",
    "criteria_short": "Rank #1 pada seluruh 5 kategori leaderboard dalam All-Time snapshot final yang sama.",
    "evidence_required": "Finalized all-time snapshot ID and rank=1 across five category IDs.",
    "frame_key": "genesis_engine",
    "visual_direction": "Mesin geometris kosmik dengan tiga cincin berpotongan dan satu inti kecil; struktur mekanis abstrak, bukan mahkota atau lambang kerajaan.",
    "motion_loop": "Tiga cincin bergerak pada sumbu berbeda, inti memberi pulse lembut; satu siklus 12.5 detik.",
    "source_validation_code": "REQUIRES_FINAL_ALL_TIME_SNAPSHOT",
    "audit_status": "BLOCKED",
    "audit_code": "BLOCKED_PENDING_TELEMETRY",
    "audit_note": "Missing finalized, anti-cheat verified All-Time leaderboard snapshots across all 5 categories."
  },
  {
    "id": "a56",
    "code": "M05",
    "rarity": "Mythical",
    "category": "Community & Fun Milestones",
    "title": "Museum Berjalan, Isinya Legenda",
    "criteria": "Membuka seluruh 12 achievement Legendary baru dalam koleksi ekspansi ini (a40 sampai a51).",
    "criteria_short": "Membuka seluruh 12 Legendary baru (a40-a51).",
    "evidence_required": "All twelve Legendary achievement IDs have unlocked status for the same user.",
    "frame_key": "paradox_architecture",
    "visual_direction": "Bidang geometri berlapis yang membentuk ring dengan perspektif paradoks, tetapi tetap ringan dan terbaca pada ukuran avatar; warna indigo, icy silver, dan amethyst.",
    "motion_loop": "Sisi-sisi geometri bergeser/morph sangat halus antar konfigurasi yang tersambung; loop 10.5 detik tanpa perubahan siluet ekstrem.",
    "source_validation_code": "READY_IF_12_LEGENDARY_ARE_ACTIVE",
    "audit_status": "NEEDS_DEPENDENCIES",
    "audit_code": "READY_IF_12_LEGENDARY_ARE_ACTIVE",
    "audit_note": "Depends on all 12 new Legendary achievements (a40-a51) being unlocked by the same user."
  }
];

export const EXPANSION_SUMMARY = {
  total: EXPANSION_ACHIEVEMENTS.length,
  legendary: EXPANSION_ACHIEVEMENTS.filter((a) => a.rarity === "Legendary").length,
  mythical: EXPANSION_ACHIEVEMENTS.filter((a) => a.rarity === "Mythical").length,
  readyOrTrackable: EXPANSION_ACHIEVEMENTS.filter((a) => a.audit_status === "READY" || a.audit_status === "READY_IF_TRACKED").length,
  blockedPendingTelemetry: EXPANSION_ACHIEVEMENTS.filter((a) => a.audit_status === "BLOCKED").length,
  needsDependencies: EXPANSION_ACHIEVEMENTS.filter((a) => a.audit_status === "NEEDS_DEPENDENCIES").length,
};
