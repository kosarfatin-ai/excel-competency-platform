"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type AuthMode = "login" | "signup";

interface StoredUser {
  name: string;
  email: string;
  initials: string;
  mode: "registered" | "guest";
  createdAt: string;
}

const STORAGE_KEY = "excel_grid_user";
const ACCOUNTS_KEY = "excel_grid_accounts";

interface LocalAccount {
  name: string;
  email: string;
  password: string;
  initials: string;
  createdAt: string;
}

function readLocalAccounts(): LocalAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "EG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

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

export default function LandingPage() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState<StoredUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signup");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [introPhase, setIntroPhase] = useState<"visible" | "fading" | "done">("visible");

  useEffect(() => {
    document.title = "FUNCEL : Learn Excel with Fun";
    try {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen = sessionStorage.getItem("funcel_intro_seen") === "1";
      if (reduced || seen) {
        setIntroPhase("done");
      } else {
        const t1 = window.setTimeout(() => setIntroPhase("fading"), 950);
        const t2 = window.setTimeout(() => {
          setIntroPhase("done");
          try {
            sessionStorage.setItem("funcel_intro_seen", "1");
          } catch {
            // ignore
          }
        }, 1500);
        return () => {
          window.clearTimeout(t1);
          window.clearTimeout(t2);
        };
      }
    } catch {
      setIntroPhase("done");
    }
  }, []);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("excel_grid_theme");
      if (savedTheme === "dark") {
        setDark(true);
        document.documentElement.classList.add("dark");
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setUser(JSON.parse(raw));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("excel_grid_theme", next ? "dark" : "light");
    } catch {
      // ignore
    }
  };

  const openAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setFormError("");
    setAuthOpen(true);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setFormError("Masukkan alamat email yang valid ya.");
      return;
    }
    if (password.length < 6) {
      setFormError("Password minimal 6 karakter.");
      return;
    }

    const accounts = readLocalAccounts();
    const existing = accounts.find((a) => a.email === cleanEmail);

    let displayName = fullName.trim();
    let createdAt = new Date().toISOString();

    if (authMode === "signup") {
      if (displayName.length < 2) {
        setFormError("Nama lengkap minimal 2 karakter.");
        return;
      }
      if (existing) {
        setFormError("Email ini sudah terdaftar. Silakan pindah ke tab Masuk ya.");
        return;
      }
      const nextAccount: LocalAccount = {
        name: displayName,
        email: cleanEmail,
        password,
        initials: getInitials(displayName),
        createdAt,
      };
      try {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, nextAccount]));
      } catch {
        // ignore storage errors
      }
    } else {
      if (existing) {
        if (existing.password !== password) {
          setFormError("Password tidak cocok. Silakan cek kembali password kamu.");
          return;
        }
        displayName = existing.name;
        createdAt = existing.createdAt;
      } else if (user?.mode === "registered" && user.email === cleanEmail) {
        displayName = user.name;
        createdAt = user.createdAt;
      } else {
        setFormError("Email ini belum terdaftar. Silakan buat akun dulu di tab Daftar Gratis.");
        return;
      }
    }

    const nextUser: StoredUser = {
      name: displayName,
      email: cleanEmail,
      initials: getInitials(displayName),
      mode: "registered",
      createdAt,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // ignore
    }
    setUser(nextUser);
    setAuthOpen(false);
    router.push("/app");
  };

  const continueAsGuest = () => {
    const guestUser: StoredUser = {
      name: "Tamu",
      email: "",
      initials: "TM",
      mode: "guest",
      createdAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(guestUser));
    } catch {
      // ignore
    }
    router.push("/app");
  };

  const skipIntro = () => {
    if (introPhase === "done") return;
    setIntroPhase("fading");
    window.setTimeout(() => {
      setIntroPhase("done");
      try {
        sessionStorage.setItem("funcel_intro_seen", "1");
      } catch {
        // ignore
      }
    }, 320);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Smooth FUNCEL Logo Opening Splash (1x per session, click to skip) */}
      {introPhase !== "done" && (
        <div
          onClick={skipIntro}
          role="presentation"
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#F8FAFF] via-[#EEF2FF] to-[#F5F3FF] dark:from-[#060A16] dark:via-[#0B1220] dark:to-[#130B29] cursor-pointer select-none transition-all duration-500 ease-out ${
            introPhase === "fading" ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
          }`}
        >
          <div className="relative flex flex-col items-center gap-4">
            <div className="absolute -inset-10 rounded-full bg-indigo-500/20 dark:bg-indigo-500/30 blur-3xl animate-pulse pointer-events-none" />
            <div className="relative transition-transform duration-700 ease-out scale-100">
              <FuncelLogo className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl shadow-2xl shadow-indigo-500/35" />
            </div>
            <div className="relative text-center space-y-1">
              <div className="text-2xl sm:text-3xl font-black tracking-[0.2em] text-slate-900 dark:text-white">
                FUNCEL
              </div>
              <div className="text-xs sm:text-sm font-semibold tracking-wide text-slate-500 dark:text-slate-300">
                Learn Excel with Fun
              </div>
            </div>
            <div className="relative w-32 h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-1">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-sky-400 animate-pulse" />
            </div>
          </div>
        </div>
      )}
      {/* Sticky Responsive Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 dark:border-slate-700/60 bg-white/75 dark:bg-[#0B1220]/75 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <FuncelLogo className="w-9 h-9 rounded-xl shadow-md" />
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight">FUNCEL</div>
              <div className="hidden sm:block text-[10px] font-semibold text-slate-500">
                Learn Excel with Fun
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-brand-light transition-colors">
              Fitur
            </a>
            <a href="#compare" className="hover:text-brand-light transition-colors">
              Guest vs Registered
            </a>
            <Link href="/app" className="hover:text-brand-light transition-colors">
              Preview App
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleDark}
              aria-label="Ganti tema"
              className="bouncy-btn w-9 h-9 rounded-full glass-card flex items-center justify-center text-sm"
            >
              {dark ? "☀️" : "🌙"}
            </button>

            {user?.mode === "registered" ? (
              <Link
                href="/app"
                className="bouncy-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold bg-brand-light text-white shadow-md"
              >
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
                  {user.initials}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">{user.name}</span>
                <span>→</span>
              </Link>
            ) : (
              <>
                <button
                  onClick={() => openAuth("login")}
                  className="bouncy-btn px-3 sm:px-4 py-2 rounded-full text-xs font-bold glass-card"
                >
                  Masuk
                </button>
                <button
                  onClick={() => openAuth("signup")}
                  className="bouncy-btn px-3.5 sm:px-5 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-md"
                >
                  Daftar Gratis
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16 sm:space-y-24">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold glass-card text-brand-light">
              ✨ Intermediate &amp; Advanced • Minimalist &amp; Playful
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.13]">
              Belajar Excel yang nggak bikin ngantuk, lengkap dengan proyek bisnis nyata.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0">
              Kuasai <strong>XLOOKUP</strong>, <strong>Two-Way INDEX/MATCH</strong>, dan{" "}
              <strong>PivotTable</strong> lewat simulasi kasus perusahaan asli. Koleksi{" "}
              <strong>39 badge witty</strong>, kartu vertikal <strong>holographic</strong>, dan{" "}
              <strong>animated avatar frame</strong> eksklusif Legendary &amp; Mythical.
            </p>
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 pt-1">
              <button
                onClick={() => openAuth("signup")}
                className="bouncy-btn px-6 py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-lg"
              >
                Buat Akun Gratis →
              </button>
              <button
                onClick={continueAsGuest}
                className="bouncy-btn px-6 py-3 rounded-2xl text-sm font-bold glass-card"
              >
                Coba sebagai Tamu
              </button>
            </div>
            <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-2 text-[11px] font-semibold text-slate-500">
              <span className="px-2.5 py-1 rounded-full bg-white/60 dark:bg-slate-800/60">✓ 39 Badge Witty</span>
              <span className="px-2.5 py-1 rounded-full bg-white/60 dark:bg-slate-800/60">✓ 6 Rarity Tier</span>
              <span className="px-2.5 py-1 rounded-full bg-white/60 dark:bg-slate-800/60">✓ Light &amp; Dark Mode</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="mythic-holo-border rounded-[28px] shadow-2xl w-full max-w-[280px] sm:max-w-[300px]">
              <div className="bg-[#120722] rounded-[25px] p-6 sm:p-7 text-center text-white">
                <div className="text-[11px] font-extrabold tracking-[0.2em] holo-text mb-4">
                  MYTHICAL • 500 PTS
                </div>
                <div className="w-24 h-24 mx-auto mb-4 rounded-full frame-purple-flame p-1 flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-[#1C0E36] flex items-center justify-center text-4xl">
                    🔥
                  </div>
                </div>
                <h3 className="text-lg font-black holo-text leading-snug mb-1.5">
                  Kembaran Albert Einstein
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Lulus semua proyek Advanced ≥ 90 dengan hint nyaris nol.
                </p>
                <div className="mt-5 pt-4 border-t border-white/10 text-[10px] font-bold tracking-widest text-purple-200/80 uppercase">
                  Animated Avatar Frame
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section id="features" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {[
            {
              icon: "🧭",
              title: "Modul 9 Bagian + Simulator",
              desc: "Belajar rumus bertahap dengan 3 tingkat hint terkontrol (100 / 90 / 75 / 60).",
            },
            {
              icon: "📊",
              title: "Proyek Bisnis Nyata (.xlsx)",
              desc: "Simulasi Retail & Freight SLA dengan rubrik objektif 40/25/20/15 dan batas 1 proyek aktif.",
            },
            {
              icon: "🏆",
              title: "39 Badge & Showcase 3 Slot",
              desc: "Pilih maks 3 badge favoritmu untuk dipajang di profil dan preview di Leaderboard.",
            },
          ].map((f) => (
            <div key={f.title} className="glass-card rounded-2xl p-5 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center text-xl">
                {f.icon}
              </div>
              <h3 className="text-base font-extrabold">{f.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </section>

        {/* Comparison Table */}
        <section id="compare" className="glass-card rounded-3xl p-5 sm:p-8 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-black">Guest Preview vs. Akun Terdaftar</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Coba bebas dulu sebagai tamu, lalu daftar gratis untuk menyimpan identitas &amp; koleksimu.
            </p>
          </div>
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[420px] text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                  <th className="py-3 pr-4 font-bold">Fitur</th>
                  <th className="py-3 px-4 font-bold text-slate-500">Guest</th>
                  <th className="py-3 pl-4 font-bold text-brand-light">Registered (Gratis)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
                <tr>
                  <td className="py-3 pr-4">Pratinjau kurikulum &amp; katalog proyek</td>
                  <td className="py-3 px-4">✓</td>
                  <td className="py-3 pl-4 font-bold text-mint-light">✓</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Nama &amp; profil pribadi sendiri</td>
                  <td className="py-3 px-4 text-slate-400">—</td>
                  <td className="py-3 pl-4 font-bold text-mint-light">✓</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Simpan progres &amp; skor (40/35/25)</td>
                  <td className="py-3 px-4 text-slate-400">—</td>
                  <td className="py-3 pl-4 font-bold text-mint-light">✓</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">Proyek `.xlsx` unik + kunci jawaban</td>
                  <td className="py-3 px-4 text-slate-400">—</td>
                  <td className="py-3 pl-4 font-bold text-mint-light">✓</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">39 badge, maks 3 Highlighted &amp; Leaderboard</td>
                  <td className="py-3 px-4 text-slate-400">—</td>
                  <td className="py-3 pl-4 font-bold text-mint-light">✓</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex justify-center pt-1">
            <button
              onClick={() => openAuth("signup")}
              className="bouncy-btn px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-brand-light text-white shadow-md"
            >
              Mulai dengan Akun Gratis
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/70 dark:border-slate-800 py-6 text-center text-xs text-slate-500">
        FUNCEL : Learn Excel with Fun · v2.0 · Minimalist &amp; Playful Excel Competency Platform
      </footer>

      {/* Login / Sign Up Modal */}
      {authOpen && (
        <div
          onClick={() => setAuthOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black">
                  {authMode === "signup" ? "Buat Akun Baru" : "Masuk ke Akun"}
                </h2>
                <p className="text-xs text-slate-500">
                  {authMode === "signup"
                    ? "Namamu langsung dipakai di Dashboard, Profil & Leaderboard."
                    : "Lanjutkan belajar dan lihat koleksi badge kamu."}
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
                onClick={() => { setAuthMode("signup"); setFormError(""); }}
                className={`py-2 rounded-lg text-xs font-bold transition ${
                  authMode === "signup" ? "bg-white dark:bg-slate-900 shadow-sm text-brand-light" : "text-slate-500"
                }`}
              >
                Daftar Gratis
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode("login"); setFormError(""); }}
                className={`py-2 rounded-lg text-xs font-bold transition ${
                  authMode === "login" ? "bg-white dark:bg-slate-900 shadow-sm text-brand-light" : "text-slate-500"
                }`}
              >
                Masuk
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === "signup" && (
                <div className="space-y-1">
                  <label className="text-xs font-bold">Nama Lengkap</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Nadia Putri"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-light"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-light"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-light"
                />
              </div>

              {formError && (
                <p className="text-xs font-semibold text-rose-500">{formError}</p>
              )}

              <button
                type="submit"
                className="bouncy-btn w-full py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-md"
              >
                {authMode === "signup" ? "Daftar & Masuk ke App →" : "Masuk ke App →"}
              </button>
            </form>

            <div className="text-center space-y-2 pt-1">
              <button
                type="button"
                onClick={continueAsGuest}
                className="text-xs font-bold text-slate-500 hover:text-brand-light"
              >
                Atau coba dulu sebagai Tamu →
              </button>
              <p className="text-[11px] text-slate-400">
                Mode pratinjau lokal: data tersimpan di browser perangkat ini sebelum database online dihubungkan.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
