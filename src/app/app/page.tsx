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
type AvatarFrame = "frame-purple-flame" | "frame-glitch-ice" | "default";
type AuthMode = "login" | "signup";

interface StoredUser {
  name: string;
  email: string;
  initials: string;
  mode: "registered" | "guest";
  createdAt: string;
}

const USER_KEY = "excel_grid_user";
const PREFS_KEY = "excel_grid_prefs";
const THEME_KEY = "excel_grid_theme";

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "TM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const NAV_ITEMS: { key: RouteKey; label: string; icon: string }[] = [
  { key: "dashboard", label: "Dashboard", icon: "⌂" },
  { key: "learn", label: "Learn", icon: "🧭" },
  { key: "projects", label: "Project Simulation", icon: "📊" },
  { key: "achievements", label: "Achievements", icon: "🏆" },
  { key: "leaderboard", label: "Leaderboard", icon: "🥇" },
  { key: "profile", label: "Profile & Privacy", icon: "⚙" },
];

const LB_DATA: Record<
  string,
  { name: string; score: string; metric: string; trend: string; me?: boolean; demoBadges: string[] }[]
> = {
  "Project Performance": [
    { name: "Budi Santoso", score: "96.5", metric: "1st Attempt", trend: "▲ 2", demoBadges: ["a27", "a19", "a11"] },
    { name: "__ME__", score: "92.0", metric: "1st Attempt", trend: "▲ 1", me: true, demoBadges: [] },
    { name: "Siti Rahma", score: "89.2", metric: "1st Attempt", trend: "—", demoBadges: ["a12", "a21", "a8"] },
    { name: "Dimas Wijaya", score: "85.4", metric: "1st Attempt", trend: "▲ 4", demoBadges: ["a6", "a16", "a23"] },
  ],
  "Competency Mastery": [
    { name: "Siti Rahma", score: "94.0", metric: "Expert", trend: "▲ 1", demoBadges: ["a12", "a21", "a8"] },
    { name: "__ME__", score: "84.0", metric: "Proficient", trend: "▲ 3", me: true, demoBadges: [] },
    { name: "Budi Santoso", score: "81.5", metric: "Proficient", trend: "▼ 1", demoBadges: ["a27", "a19", "a11"] },
  ],
  "Accuracy & Efficiency": [
    { name: "Budi Santoso", score: "97.2%", metric: "0.2 hints", trend: "▲ 1", demoBadges: ["a27", "a19", "a11"] },
    { name: "__ME__", score: "91.5%", metric: "0.8 hints", trend: "▲ 2", me: true, demoBadges: [] },
    { name: "Nadia Putri", score: "88.0%", metric: "1.1 hints", trend: "—", demoBadges: ["a3", "a15", "a28"] },
  ],
  "Achievement Points": [
    { name: "Budi Santoso", score: "1,150", metric: "14 badges", trend: "▲ 1", demoBadges: ["a27", "a19", "a11"] },
    { name: "Dimas Wijaya", score: "860", metric: "11 badges", trend: "—", demoBadges: ["a6", "a16", "a23"] },
    { name: "__ME__", score: "320", metric: "11 badges", trend: "▲ 5", me: true, demoBadges: [] },
  ],
  "Consistent Progress": [
    { name: "Nadia Putri", score: "42 days", metric: "Verified", trend: "▲ 2", demoBadges: ["a3", "a15", "a28"] },
    { name: "__ME__", score: "14 days", metric: "Verified", trend: "▲ 1", me: true, demoBadges: [] },
    { name: "Siti Rahma", score: "12 days", metric: "Verified", trend: "—", demoBadges: ["a12", "a21", "a8"] },
  ],
};

const HINTS = [
  "Tier 1 (Conceptual · maks 90): Cocokkan nilai kunci E5 ke kolom SKU secara exact match.",
  "Tier 2 (Directional · maks 75): Gunakan XLOOKUP(lookup, kolom_SKU, kolom_Harga) atau VLOOKUP(..., 5, FALSE).",
  "Tier 3 (Specific · maks 60): =XLOOKUP(E5,'02_Product_Master'!$A$5:$A$16,'02_Product_Master'!$E$5:$E$16,0)",
];

const MODULE_PARTS = [
  "1. Tujuan & Konteks Bisnis",
  "2. Anatomi Sintaks",
  "3. Perbandingan VLOOKUP vs XLOOKUP",
  "4. Worked Example (Dataset Riil)",
  "5. Jebakan & Error Umum",
  "6. Latihan Terpandu + 3 Hints",
  "7. Error Identification Check",
  "8. Checklist Siap Ujian",
  "9. Ringkasan (Mastery vs Challenge)",
];

function buildVerticalBadgeSVG(a: Achievement): string {
  const pts = RARITY_POINTS[a.rarity];
  const isMythic = a.rarity === "Mythical";
  const isLeg = a.rarity === "Legendary";
  const title = a.title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const desc = a.desc.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  const bg = isMythic
    ? a.id === "a27"
      ? "#071422"
      : "#150826"
    : isLeg
      ? "#241705"
      : a.rarity === "Epic"
        ? "#1A0F2E"
        : a.rarity === "Rare"
          ? "#0D1B3E"
          : a.rarity === "Uncommon"
            ? "#06201E"
            : "#0F172A";
  const accent = isMythic
    ? a.id === "a27"
      ? "#38BDF8"
      : "#E879F9"
    : isLeg
      ? "#F6D365"
      : a.rarity === "Epic"
        ? "#C084FC"
        : a.rarity === "Rare"
          ? "#7290FF"
          : a.rarity === "Uncommon"
            ? "#54C2A8"
            : "#94A3B8";

  const holoDefs = isMythic
    ? `<linearGradient id="holo" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FF7CE5"><animate attributeName="stop-color" values="#FF7CE5;#38BDF8;#6EE7B7;#FDE047;#A855F7;#FF7CE5" dur="4.2s" repeatCount="indefinite"/></stop>
        <stop offset="50%" stop-color="#38BDF8"><animate attributeName="stop-color" values="#38BDF8;#6EE7B7;#FDE047;#A855F7;#FF7CE5;#38BDF8" dur="4.2s" repeatCount="indefinite"/></stop>
        <stop offset="100%" stop-color="#FDE047"><animate attributeName="stop-color" values="#FDE047;#A855F7;#FF7CE5;#38BDF8;#6EE7B7;#FDE047" dur="4.2s" repeatCount="indefinite"/></stop>
      </linearGradient>`
    : `<linearGradient id="holo" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accent}"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.55"/>
      </linearGradient>`;

  const anim = isMythic
    ? a.id === "a27"
      ? `<polygon points="62,60 66,70 62,80 58,70" fill="#E0F2FE"><animateTransform attributeName="transform" type="translate" values="0 0;0 420" dur="6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0" dur="6s" repeatCount="indefinite"/></polygon>
         <rect x="20" y="110" width="90" height="3" fill="#22D3EE" opacity="0"><animate attributeName="opacity" values="0;0;0.9;0;0" dur="2.4s" repeatCount="indefinite"/></rect>`
      : `<circle cx="84" cy="460" r="3.4" fill="#F5D0FE"><animate attributeName="cy" values="480;140;480" dur="4.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.95;0" dur="4.2s" repeatCount="indefinite"/></circle>
         <circle cx="256" cy="470" r="3" fill="#E879F9"><animate attributeName="cy" values="485;120;485" dur="3.8s" begin="-1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.95;0" dur="3.8s" begin="-1.3s" repeatCount="indefinite"/></circle>`
    : isLeg
      ? `<circle cx="52" cy="430" r="3" fill="#FDE68A"><animate attributeName="cy" values="460;110;460" dur="6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0" dur="6s" repeatCount="indefinite"/></circle>
         <circle cx="288" cy="390" r="2.6" fill="#F6D365"><animate attributeName="cy" values="440;90;440" dur="5.2s" begin="-1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.85;0" dur="5.2s" begin="-1.8s" repeatCount="indefinite"/></circle>`
      : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="520" viewBox="0 0 340 520">
    <defs>${holoDefs}</defs>
    <rect width="340" height="520" rx="28" fill="url(#holo)"/>
    <rect x="8" y="8" width="324" height="504" rx="22" fill="${bg}"/>
    ${anim}
    <text x="170" y="56" text-anchor="middle" fill="${isMythic ? "url(#holo)" : accent}" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="800" letter-spacing="2.2">${a.rarity.toUpperCase()} • ${pts} PTS</text>
    <circle cx="170" cy="160" r="60" fill="${accent}" fill-opacity="0.14" stroke="${isMythic ? "url(#holo)" : accent}" stroke-width="2.5"/>
    <text x="170" y="178" text-anchor="middle" font-size="54">${a.icon}</text>
    <text x="170" y="274" text-anchor="middle" fill="${isMythic ? "url(#holo)" : "#FFFFFF"}" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="900">${title.slice(0, 26)}</text>
    <text x="170" y="302" text-anchor="middle" fill="${accent}" font-family="Inter,Arial,sans-serif" font-size="12" font-weight="700">${a.cat}</text>
    <foreignObject x="30" y="330" width="280" height="100"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#CBD5E1;font-family:Inter,Arial,sans-serif;font-size:13px;line-height:1.45;text-align:center;">${desc}</div></foreignObject>
    <line x1="44" y1="458" x2="296" y2="458" stroke="${accent}" stroke-opacity="0.3"/>
    <text x="170" y="484" text-anchor="middle" fill="#94A3B8" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700">EXCEL COMPETENCY PLATFORM</text>
  </svg>`;
}

export default function PlatformAppPage() {
  const [route, setRoute] = useState<RouteKey>("dashboard");
  const [dark, setDark] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState<string>("");

  // Session / User state (NO hardcoded personal name!)
  const [user, setUser] = useState<StoredUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signup");
  const [fullNameInput, setFullNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [editName, setEditName] = useState("");

  // Learn & Simulator state
  const [formula, setFormula] = useState(
    "=XLOOKUP(E5,'02_Product_Master'!$A$5:$A$16,'02_Product_Master'!$E$5:$E$16,0)"
  );
  const [hintsUsed, setHintsUsed] = useState(0);
  const [simResult, setSimResult] = useState<string>("");

  // Projects state (hard cap: 1 In Progress)
  const [activeProj, setActiveProj] = useState<string | null>("PRJ-INT-RETAIL-001");
  const [pauseCount, setPauseCount] = useState(1);

  // Achievements / Highlighted / Modal state
  const [achCat, setAchCat] = useState<string>("All");
  const [highlighted, setHighlighted] = useState<string[]>(["a11", "a3", "a12"]);
  const [selectedAch, setSelectedAch] = useState<Achievement | null>(null);

  // Leaderboard state
  const [lbCat, setLbCat] = useState<string>("Project Performance");
  const [lbPeriod, setLbPeriod] = useState<string>("Monthly");
  const [lbOptIn, setLbOptIn] = useState(true);

  // Profile & Privacy state (4 optional consents default OFF)
  const [frame, setFrame] = useState<AvatarFrame>("frame-purple-flame");
  const [excelVer, setExcelVer] = useState("Microsoft 365");
  const [consents, setConsents] = useState({
    learning: false,
    project: false,
    ai: false,
    analytics: false,
  });

  // Load saved user, theme & preferences from localStorage
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark") {
        setDark(true);
        document.documentElement.classList.add("dark");
      }

      const rawUser = localStorage.getItem(USER_KEY);
      if (rawUser) {
        const parsed: StoredUser = JSON.parse(rawUser);
        setUser(parsed);
        setEditName(parsed.name === "Tamu" ? "" : parsed.name);
      }

      const rawPrefs = localStorage.getItem(PREFS_KEY);
      if (rawPrefs) {
        const p = JSON.parse(rawPrefs);
        if (Array.isArray(p.highlighted)) setHighlighted(p.highlighted.slice(0, MAX_HIGHLIGHTED_BADGES));
        if (p.frame) setFrame(p.frame);
        if (p.excelVer) setExcelVer(p.excelVer);
        if (p.consents) setConsents(p.consents);
        if (typeof p.lbOptIn === "boolean") setLbOptIn(p.lbOptIn);
        if (p.activeProj) setActiveProj(p.activeProj);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Persist preferences locally
  useEffect(() => {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ highlighted, frame, excelVer, consents, lbOptIn, activeProj })
      );
    } catch {
      // ignore
    }
  }, [highlighted, frame, excelVer, consents, lbOptIn, activeProj]);

  const isRegistered = user?.mode === "registered";
  const displayName = user?.name || "Tamu";
  const displayInitials = user?.initials || "TM";

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 3200);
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
    } catch {
      // ignore
    }
    setAuthOpen(false);
    setPasswordInput("");
    showToast(`Selamat datang, ${name}!`);
  };

  const handleLogout = () => {
    setUser(null);
    setEditName("");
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
      mode: user?.mode === "registered" ? "registered" : "registered",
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

  const toggleHighlight = (id: string) => {
    if (highlighted.includes(id)) {
      setHighlighted((prev) => prev.filter((x) => x !== id));
      showToast("Badge dihapus dari Highlighted Profil.");
      return;
    }
    if (highlighted.length >= MAX_HIGHLIGHTED_BADGES) {
      showToast(`Maksimal ${MAX_HIGHLIGHTED_BADGES} badge di Highlighted Profil. Hapus salah satu dulu ya!`);
      return;
    }
    setHighlighted((prev) => [...prev, id]);
    showToast(`Ditambahkan ke Highlighted (${highlighted.length + 1}/${MAX_HIGHLIGHTED_BADGES}).`);
  };

  const earnedList = useMemo(() => ACHIEVEMENTS.filter((a) => a.earned), []);
  const earnedPoints = useMemo(
    () => earnedList.reduce((s, a) => s + RARITY_POINTS[a.rarity], 0),
    [earnedList]
  );
  const filteredAch = useMemo(
    () => ACHIEVEMENTS.filter((a) => achCat === "All" || a.cat === achCat),
    [achCat]
  );

  const pausePenalty = pauseCount <= 2 ? 0 : Math.min(pauseCount - 2, 5);
  const scoreCap = [100, 90, 75, 60][Math.min(hintsUsed, 3)];

  const checkFormula = () => {
    const norm = formula.trim().toUpperCase();
    if (norm.startsWith("=XLOOKUP") || norm.startsWith("=VLOOKUP")) {
      setSimResult(`✓ Formula valid! Skor maksimum sesuai ${hintsUsed} hint: ${scoreCap}/100.`);
      showToast(`Latihan dicek! Batas skor saat ini ${scoreCap}/100.`);
    } else {
      setSimResult("Coba mulai dengan =XLOOKUP(...) atau =VLOOKUP(..., FALSE).");
    }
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

  const shareBadge = async (a: Achievement) => {
    const text = `Baru dapat badge ${a.rarity} "${a.title}" di Excel Competency Platform!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: a.title, text });
        return;
      } catch {
        /* noop */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    showToast("Caption share socmed disalin ke clipboard!");
  };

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

      {/* Persistent Responsive 6-Item Sidebar */}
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

        {/* Sidebar Account Summary */}
        <div className="p-4 border-t border-slate-200/70 dark:border-slate-700/60 space-y-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-full p-[2px] shrink-0 ${
                frame === "default" ? "bg-slate-300 dark:bg-slate-700" : frame
              }`}
            >
              <div className="w-full h-full rounded-full bg-brand-light text-white text-[11px] font-black flex items-center justify-center">
                {displayInitials}
              </div>
            </div>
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
              aria-label="Ganti tema"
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
                <span className="hidden sm:inline max-w-[110px] truncate">{displayName}</span>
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
          {/* Guest Notice Banner */}
          {!isRegistered && (
            <div className="glass-card rounded-2xl p-4 border-brand-light/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs sm:text-sm">
                <span className="font-extrabold text-brand-light">Mode Tamu: </span>
                <span className="text-slate-600 dark:text-slate-300">
                  Daftar gratis supaya namamu sendiri tampil di Dashboard, Profil &amp; Leaderboard.
                </span>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => openAuth("login")}
                  className="bouncy-btn px-3.5 py-2 rounded-xl text-xs font-bold glass-card"
                >
                  Masuk
                </button>
                <button
                  onClick={() => openAuth("signup")}
                  className="bouncy-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                >
                  Daftar Gratis
                </button>
              </div>
            </div>
          )}

          {/* 1. DASHBOARD */}
          {route === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">
                  {isRegistered ? `Halo, ${displayName}!` : "Selamat datang!"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Progres belajar dipisahkan tegas dari penguasaan kompetensi (40/35/25).
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-slate-500 font-semibold">Learning Progress</div>
                  <div className="text-2xl font-black mt-1">68%</div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 mt-2 overflow-hidden">
                    <div className="h-full bg-brand-light w-[68%]" />
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-slate-500 font-semibold">Competency Progress</div>
                  <div className="text-2xl font-black mt-1 text-mint-light">Proficient · 84</div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 mt-2 overflow-hidden">
                    <div className="h-full bg-mint-light w-[84%]" />
                  </div>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-slate-500 font-semibold">Proyek Aktif (maks 1)</div>
                  <div className="text-sm font-extrabold mt-2 truncate">{activeProj || "Tidak ada"}</div>
                  <button
                    onClick={() => setRoute("projects")}
                    className="text-xs font-bold text-brand-light mt-1"
                  >
                    Kelola →
                  </button>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <div className="text-xs text-slate-500 font-semibold">Achievement Points</div>
                  <div className="text-2xl font-black mt-1">{earnedPoints} pts</div>
                  <div className="text-xs text-slate-500">
                    {earnedList.length} / {ACHIEVEMENTS.length} badge
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <h2 className="text-base font-extrabold">Lanjutkan Belajar</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Modul 9 bagian <strong>VLOOKUP &amp; XLOOKUP</strong> siap dilanjutkan lengkap dengan simulator rumus.
                  </p>
                  <button
                    onClick={() => setRoute("learn")}
                    className="bouncy-btn px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                  >
                    Buka Simulator →
                  </button>
                </div>
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">Badge Pilihanmu</h2>
                    <span className="text-[11px] font-bold text-brand-light">
                      {highlighted.length} / {MAX_HIGHLIGHTED_BADGES}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {highlighted.map((id) => {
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
                </div>
              </div>
            </div>
          )}

          {/* 2. LEARN & SIMULATOR */}
          {route === "learn" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">Learn — Modul 9 Bagian &amp; Simulator</h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Bundle: VLOOKUP &amp; XLOOKUP · Maks 3 hint bertahap (100/90/75/60).
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 glass-card rounded-2xl p-4 sm:p-5 space-y-2">
                  <div className="text-xs font-bold uppercase text-brand-light mb-2">MOD-INT-LOOKUP-01</div>
                  {MODULE_PARTS.map((p, i) => (
                    <div
                      key={p}
                      className="flex items-center justify-between gap-2 text-xs py-2 px-2.5 rounded-lg bg-slate-100/70 dark:bg-slate-800/60"
                    >
                      <span className="truncate">{p}</span>
                      <span className={i < 5 ? "text-mint-light font-bold shrink-0" : "text-slate-400 shrink-0"}>
                        {i < 5 ? "✓" : "•"}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-7 glass-card rounded-2xl p-4 sm:p-5 space-y-4">
                  <h2 className="text-base font-extrabold">Live Formula Simulator</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Ambil <strong>Unit Price</strong> (kolom E) dari <code>02_Product_Master</code> berdasarkan SKU di sel <code>E5</code>.
                  </p>
                  <input
                    value={formula}
                    onChange={(e) => setFormula(e.target.value)}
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
                      {HINTS.slice(0, hintsUsed).map((h) => (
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
          )}

          {/* 3. PROJECT SIMULATION */}
          {route === "projects" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">Project Simulation</h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Maksimal 1 proyek <strong>In Progress</strong> · Rubrik 40/25/20/15 · Passing 70 (Int) / 80 (Adv).
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-slate-500">
                    Simulasi Penalti Jeda (2 jeda pertama gratis, -1 pt berikutnya, maks -5)
                  </div>
                  <div className="text-sm font-extrabold mt-1">
                    Jumlah jeda: {pauseCount} · Penalti: -{pausePenalty} poin
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setPauseCount((c) => c + 1)}
                    className="bouncy-btn px-3.5 py-2 rounded-xl text-xs font-bold glass-card"
                  >
                    + Simulasi Pause
                  </button>
                  <button
                    onClick={() => setPauseCount(0)}
                    className="bouncy-btn px-3.5 py-2 rounded-xl text-xs font-bold glass-card"
                  >
                    Reset
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    id: "PRJ-INT-RETAIL-001",
                    title: "Q4 Retail Sales Performance",
                    level: "Intermediate",
                    pass: 70,
                    skills: "VLOOKUP/XLOOKUP, SUMIFS, COUNTIFS, IF",
                  },
                  {
                    id: "PRJ-ADV-FREIGHT-001",
                    title: "Regional Freight Margin & SLA",
                    level: "Advanced",
                    pass: 80,
                    skills: "Two-Way INDEX/MATCH, IFERROR, Wildcards, PivotTable",
                  },
                ].map((p) => {
                  const isActive = activeProj === p.id;
                  return (
                    <div key={p.id} className="glass-card rounded-2xl p-5 space-y-2">
                      <div className="flex flex-wrap justify-between gap-2 text-xs font-bold">
                        <span className="text-brand-light">
                          {p.level} · Pass {p.pass}
                        </span>
                        <span className={isActive ? "text-mint-light" : "text-slate-400"}>
                          {isActive ? "In Progress" : "Locked (1 active cap)"}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold">{p.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{p.skills}</p>
                      <button
                        onClick={() => {
                          setActiveProj(p.id);
                          showToast(`${p.title} diatur sebagai proyek aktif.`);
                        }}
                        className="bouncy-btn mt-2 px-4 py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
                      >
                        {isActive ? "Lanjutkan Proyek" : "Jadikan Aktif"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. ACHIEVEMENTS */}
          {route === "achievements" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black">Koleksi 29 Achievement Witty</h1>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {earnedList.length} / {ACHIEVEMENTS.length} didapat · {earnedPoints} pts · Klik kartu untuk preview vertikal, Download &amp; Share.
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-light border border-indigo-200/70">
                  Highlighted: {highlighted.length} / {MAX_HIGHLIGHTED_BADGES}
                </span>
              </div>

              {/* Scrollable filter pills on mobile, wrap on desktop */}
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
                  const wrap =
                    a.rarity === "Mythical"
                      ? "mythic-holo-border rounded-2xl"
                      : a.rarity === "Legendary"
                        ? "legendary-foil-border rounded-2xl"
                        : "rounded-2xl";
                  return (
                    <div key={a.id} className={wrap}>
                      <div className="glass-card rounded-[14px] p-4 h-full flex flex-col gap-2">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span>
                            {a.rarity} · {RARITY_POINTS[a.rarity]} pts
                          </span>
                          <span className={a.earned ? "text-mint-light" : "text-slate-400"}>
                            {a.earned ? "Earned" : "Locked"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="w-9 h-9 rounded-xl bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-lg shrink-0">
                            {a.icon}
                          </span>
                          <h3
                            className={`text-sm font-extrabold leading-snug ${
                              a.rarity === "Mythical" ? "holo-text" : ""
                            }`}
                          >
                            {a.title}
                          </h3>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 flex-1">{a.desc}</p>
                        <button
                          onClick={() => setSelectedAch(a)}
                          className="bouncy-btn py-1.5 px-3 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600"
                        >
                          Lihat &amp; Download Card
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. LEADERBOARD */}
          {route === "leaderboard" && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl sm:text-2xl font-black">Leaderboard (5 Kategori)</h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Asterisk masking melindungi privasi; ikon badge Highlighted bisa langsung diklik untuk preview.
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
                  <table className="w-full min-w-[540px] text-xs sm:text-sm">
                    <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-700">
                      <tr className="text-left">
                        <th className="px-4 py-3">Rank</th>
                        <th className="px-4 py-3">Learner (Masked)</th>
                        <th className="px-4 py-3">Preview Badge (maks 3)</th>
                        <th className="px-4 py-3 text-right">Score</th>
                        <th className="px-4 py-3 text-right">Trend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
                      {(LB_DATA[lbCat] || [])
                        .filter((r) => lbOptIn || !r.me)
                        .map((r, i) => {
                          const rowName = r.me ? displayName : r.name;
                          const badges = r.me ? highlighted : r.demoBadges;
                          return (
                            <tr
                              key={`${lbCat}-${r.name}`}
                              className={r.me ? "bg-indigo-50/70 dark:bg-indigo-950/30 font-semibold" : ""}
                            >
                              <td className="px-4 py-3">#{String(i + 1).padStart(2, "0")}</td>
                              <td className="px-4 py-3">
                                {maskDisplayName(rowName, r.me)}
                                {r.me && !isRegistered && (
                                  <span className="ml-1.5 text-[10px] font-bold text-slate-400">(Tamu)</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex gap-1.5">
                                  {badges.map((id) => {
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
                              </td>
                              <td className="px-4 py-3 text-right font-bold">{r.score}</td>
                              <td className="px-4 py-3 text-right text-mint-light font-semibold">{r.trend}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
                <div className="p-4 border-t border-slate-200/70 dark:border-slate-700/60 text-xs flex items-center justify-between flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lbOptIn}
                      onChange={(e) => setLbOptIn(e.target.checked)}
                    />
                    <span>Tampilkan saya di Leaderboard (opt-in)</span>
                  </label>
                  <span className="text-slate-500">Periode: {lbPeriod}</span>
                </div>
              </div>
            </div>
          )}

          {/* 6. PROFILE & PRIVACY */}
          {route === "profile" && (
            <div className="space-y-6">
              <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full p-1 flex items-center justify-center shrink-0 ${
                      frame === "default" ? "bg-slate-300 dark:bg-slate-700" : frame
                    }`}
                  >
                    <div className="w-full h-full rounded-full bg-brand-light text-white font-black text-lg sm:text-xl flex items-center justify-center">
                      {displayInitials}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-lg sm:text-xl font-black truncate">{displayName}</h1>
                    <p className="text-xs text-slate-500 truncate">
                      {isRegistered ? user?.email : "Mode Tamu — isi namamu di bawah atau daftar gratis"}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Frame: <strong>{frame}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["default", "frame-purple-flame", "frame-glitch-ice"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFrame(f)}
                      className={`bouncy-btn px-3 py-2 rounded-xl text-xs font-bold ${
                        frame === f ? "bg-brand-light text-white" : "glass-card"
                      }`}
                    >
                      {f === "default" ? "Default" : f === "frame-purple-flame" ? "Purple Flame 🔥" : "Glitch Ice 🧊"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Edit Display Name */}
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
                  <button
                    onClick={handleLogout}
                    className="text-xs font-bold text-rose-500 hover:underline"
                  >
                    Keluar dari akun ({user?.email})
                  </button>
                )}
              </div>

              <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="text-base font-extrabold">Highlighted Badges</h2>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-brand-light">
                    {highlighted.length} / {MAX_HIGHLIGHTED_BADGES}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {highlighted.map((id) => {
                    const a = ACHIEVEMENTS.find((x) => x.id === id);
                    if (!a) return null;
                    return (
                      <button
                        key={id}
                        onClick={() => setSelectedAch(a)}
                        className={
                          a.rarity === "Mythical" ? "mythic-holo-border rounded-2xl" : "glass-card rounded-2xl"
                        }
                      >
                        <div className="bg-white dark:bg-[#0D1420] rounded-[14px] p-4 flex flex-col items-center text-center gap-2">
                          <span className="text-3xl">{a.icon}</span>
                          <div
                            className={`text-sm font-extrabold ${a.rarity === "Mythical" ? "holo-text" : ""}`}
                          >
                            {a.title}
                          </div>
                          <span className="text-[10px] font-bold text-slate-500">{a.rarity}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3">
                  <h2 className="text-base font-extrabold">Lingkungan Excel</h2>
                  <select
                    value={excelVer}
                    onChange={(e) => setExcelVer(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm glass-card"
                  >
                    {["Microsoft 365", "Excel 2021", "Excel 2019", "Excel 2016 / Older"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-500">
                    Retensi akun tidak aktif: <strong>2 tahun</strong> dengan notifikasi{" "}
                    <strong>90 hari sebelumnya</strong>.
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
                        checked={consents[k as keyof typeof consents]}
                        onChange={(e) =>
                          setConsents((prev) => ({ ...prev, [k]: e.target.checked }))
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

      {/* Login / Sign Up Modal inside /app */}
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
                  {authMode === "signup"
                    ? "Namamu langsung menggantikan mode Tamu."
                    : "Masuk untuk melanjutkan progres & badge."}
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
                onClick={() => {
                  setAuthMode("signup");
                  setAuthError("");
                }}
                className={`py-2 rounded-lg text-xs font-bold ${
                  authMode === "signup"
                    ? "bg-white dark:bg-slate-900 shadow-sm text-brand-light"
                    : "text-slate-500"
                }`}
              >
                Daftar Gratis
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                }}
                className={`py-2 rounded-lg text-xs font-bold ${
                  authMode === "login"
                    ? "bg-white dark:bg-slate-900 shadow-sm text-brand-light"
                    : "text-slate-500"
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
                    placeholder="Contoh: Nadia Putri"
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
                {authMode === "signup" ? "Simpan Akun & Mulai →" : "Masuk →"}
              </button>
            </form>
            <p className="text-[11px] text-center text-slate-400">
              Mode lokal browser: nanti bisa langsung disambungkan ke Supabase.
            </p>
          </div>
        </div>
      )}

      {/* Vertical Badge Card Modal */}
      {selectedAch && (
        <div
          onClick={() => setSelectedAch(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold">Kartu Badge Vertikal</h3>
              <button
                onClick={() => setSelectedAch(null)}
                className="w-8 h-8 rounded-lg font-bold"
              >
                ✕
              </button>
            </div>
            <div className="flex justify-center">
              <div
                className="w-full max-w-[260px] rounded-[24px] overflow-hidden shadow-2xl [&>svg]:w-full [&>svg]:h-auto"
                dangerouslySetInnerHTML={{ __html: buildVerticalBadgeSVG(selectedAch) }}
              />
            </div>
            <button
              onClick={() => toggleHighlight(selectedAch.id)}
              className="bouncy-btn w-full py-2 rounded-xl text-xs font-bold border border-brand-light text-brand-light"
            >
              {highlighted.includes(selectedAch.id)
                ? "✓ Hapus dari Highlighted"
                : highlighted.length >= MAX_HIGHLIGHTED_BADGES
                  ? "Slot Penuh (Maks 3/3)"
                  : `+ Add to Highlighted (${highlighted.length}/3)`}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => shareBadge(selectedAch)}
                className="bouncy-btn py-2 rounded-xl text-xs font-bold glass-card"
              >
                Share Socmed
              </button>
              <button
                onClick={() => downloadSvg(selectedAch)}
                className="bouncy-btn py-2 rounded-xl text-xs font-bold bg-brand-light text-white"
              >
                Download Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
