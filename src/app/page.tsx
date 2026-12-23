"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, startGoogleSignIn } from "@/lib/supabaseClient";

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
  const [loadPct, setLoadPct] = useState(0);

  useEffect(() => {
    document.title = "FUNCEL : Learn Excel with Fun";
    let rafId = 0;
    let tExit = 0;
    let tDone = 0;
    try {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen = sessionStorage.getItem("funcel_intro_seen") === "1";
      if (reduced || seen) {
        setLoadPct(100);
        setIntroPhase("done");
        return;
      }

      const duration = 1900;
      const start = performance.now();
      const easeInOutCubic = (t: number) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const tick = (now: number) => {
        const raw = Math.min(1, (now - start) / duration);
        const eased = easeInOutCubic(raw);
        setLoadPct(Math.round(eased * 100));
        if (raw < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          tExit = window.setTimeout(() => setIntroPhase("fading"), 240);
          tDone = window.setTimeout(() => {
            setIntroPhase("done");
            try {
              sessionStorage.setItem("funcel_intro_seen", "1");
            } catch {
              // ignore
            }
          }, 960);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    } catch {
      setIntroPhase("done");
    }
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (tExit) window.clearTimeout(tExit);
      if (tDone) window.clearTimeout(tDone);
    };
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

  const handleGoogleSignIn = () => {
    if (isSupabaseConfigured()) {
      startGoogleSignIn("/app");
      return;
    }
    setFormError(
      "Google Sign-In siap diaktifkan! Hubungkan dulu Supabase lewat Environment Variables di Vercel sesuai panduan Fase 4."
    );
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
    setLoadPct(100);
    setIntroPhase("fading");
    window.setTimeout(() => {
      setIntroPhase("done");
      try {
        sessionStorage.setItem("funcel_intro_seen", "1");
      } catch {
        // ignore
      }
    }, 620);
  };

  const loadStatus =
    loadPct >= 100
      ? "Siap belajar! ✓"
      : loadPct >= 76
        ? "Menyusun simulasi..."
        : loadPct >= 36
          ? "Memuat rumus & 56 badge..."
          : "Menyiapkan grid...";

  return (
    <div className="min-h-screen flex flex-col">
      {/* FUNCEL Opening Splash — Cubic Ease-In-Out (0.65, 0, 0.35, 1) */}
      {introPhase !== "done" && (
        <div
          onClick={skipIntro}
          role="presentation"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#F8FAFF] via-[#EEF2FF] to-[#F5F3FF] dark:from-[#060A16] dark:via-[#0B1220] dark:to-[#130B29] cursor-pointer select-none px-6"
          style={{
            transform: introPhase === "fading" ? "translateY(-100%)" : "translateY(0%)",
            opacity: introPhase === "fading" ? 0.92 : 1,
            transition: "transform 700ms cubic-bezier(0.65, 0, 0.35, 1), opacity 700ms cubic-bezier(0.65, 0, 0.35, 1)",
          }}
        >
          <style>{`
            @keyframes funcelBaseIn {
              0% { opacity: 0; transform: scale(0.72) rotate(-8deg); }
              100% { opacity: 1; transform: scale(1) rotate(0deg); }
            }
            @keyframes funcelFSlide {
              0% { opacity: 0; transform: translate(-14px, 16px) scale(0.88); }
              100% { opacity: 1; transform: translate(0, 0) scale(1); }
            }
            @keyframes funcelSparkDrop {
              0% { opacity: 0; transform: translate(18px, -18px) scale(0.6); }
              100% { opacity: 0.95; transform: translate(0, 0) scale(1); }
            }
            @keyframes funcelDotPop {
              0% { opacity: 0; transform: scale(0); }
              70% { opacity: 1; transform: scale(1.25); }
              100% { opacity: 1; transform: scale(1); }
            }
            @keyframes funcelFloat {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
            }
            @keyframes funcelLetterUp {
              0% { opacity: 0; transform: translateY(18px); }
              100% { opacity: 1; transform: translateY(0); }
            }
            .f-base { transform-origin: center; animation: funcelBaseIn 650ms cubic-bezier(0.65, 0, 0.35, 1) both; }
            .f-glyph { transform-origin: center; animation: funcelFSlide 700ms cubic-bezier(0.65, 0, 0.35, 1) 180ms both; }
            .f-spark { transform-origin: center; animation: funcelSparkDrop 620ms cubic-bezier(0.65, 0, 0.35, 1) 340ms both; }
            .f-dot { transform-origin: 88px 96px; animation: funcelDotPop 580ms cubic-bezier(0.65, 0, 0.35, 1) 460ms both; }
            .f-float { animation: funcelFloat 2.4s cubic-bezier(0.65, 0, 0.35, 1) 700ms infinite; }
            .f-letter { display: inline-block; animation: funcelLetterUp 560ms cubic-bezier(0.65, 0, 0.35, 1) both; }
          `}</style>

          <div className="relative flex flex-col items-center gap-5 w-full max-w-xs">
            <div className="absolute -inset-12 rounded-full bg-indigo-500/20 dark:bg-indigo-500/30 blur-3xl pointer-events-none" />

            {/* Animated Assembling FUNCEL Logo */}
            <div className="relative f-float">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 128 128"
                className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-2xl"
                role="img"
                aria-label="FUNCEL logo"
              >
                <defs>
                  <linearGradient id="splashBg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="55%" stopColor="#6366F1" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                  <linearGradient id="splashSpark" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
                <g className="f-base">
                  <rect x="6" y="6" width="116" height="116" rx="30" fill="url(#splashBg)" />
                  <g stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="2">
                    <line x1="6" y1="44" x2="122" y2="44" />
                    <line x1="6" y1="84" x2="122" y2="84" />
                    <line x1="44" y1="6" x2="44" y2="122" />
                    <line x1="84" y1="6" x2="84" y2="122" />
                  </g>
                </g>
                <rect className="f-spark" x="86" y="20" width="22" height="18" rx="6" fill="url(#splashSpark)" />
                <path
                  className="f-glyph"
                  d="M36 28 H90 C94.4 28 98 31.6 98 36 V40 C98 44.4 94.4 48 90 48 H54 V62 H82 C86.4 62 90 65.6 90 70 V72 C90 76.4 86.4 80 82 80 H54 V96 C54 100.4 50.4 104 46 104 H42 C37.6 104 34 100.4 34 96 V36 C34 31.6 37.6 28 42 28 Z"
                  fill="#FFFFFF"
                />
                <circle className="f-dot" cx="88" cy="96" r="8" fill="#34D399" />
              </svg>
            </div>

            {/* Staggered Kinetic FUNCEL Wordmark */}
            <div className="relative text-center space-y-1">
              <div className="text-3xl sm:text-4xl font-black tracking-[0.18em] text-slate-900 dark:text-white overflow-hidden">
                {"FUNCEL".split("").map((ch, idx) => (
                  <span
                    key={ch + idx}
                    className="f-letter"
                    style={{ animationDelay: `${220 + idx * 75}ms` }}
                  >
                    {ch}
                  </span>
                ))}
              </div>
              <div
                className="f-letter text-xs sm:text-sm font-semibold tracking-wide text-slate-500 dark:text-slate-300"
                style={{ animationDelay: "660ms" }}
              >
                Learn Excel with Fun
              </div>
            </div>

            {/* Formula Bar Boot-Up Progress (0% -> 100% cubic ease-in-out) */}
            <div className="relative w-full rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md p-3 shadow-lg space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-300">
                  <span className="italic font-black text-indigo-600 dark:text-indigo-400">fx</span>
                  <span>{loadStatus}</span>
                </span>
                <span className="font-black text-indigo-600 dark:text-indigo-300 tabular-nums">
                  {loadPct}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"
                  style={{ width: `${loadPct}%` }}
                />
              </div>
            </div>

            <div className="relative text-[10px] font-semibold text-slate-400">
              Ketuk di mana saja untuk melewati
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

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.13]">
              Belajar Excel yang nggak bikin ngantuk, lengkap dengan proyek bisnis nyata.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0">
              Kuasai <strong>XLOOKUP</strong>, <strong>Two-Way INDEX/MATCH</strong>, dan{" "}
              <strong>PivotTable</strong> lewat simulasi kasus perusahaan asli. Koleksi{" "}
              <strong>56 badge witty</strong>, kartu vertikal <strong>holographic</strong>, dan{" "}
              <strong>animated avatar frame</strong> eksklusif Legendary &amp; Mythical.
            </p>
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 pt-1">
              {user?.mode === "registered" ? (
                <Link
                  href="/app"
                  className="bouncy-btn px-6 py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-lg text-center"
                >
                  Buka Dashboard →
                </Link>
              ) : (
                <>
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
                </>
              )}
            </div>
            <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-2 text-[11px] font-semibold text-slate-500">
              <span className="px-2.5 py-1 rounded-full bg-white/60 dark:bg-slate-800/60">✓ 56 Badge Witty</span>
              <span className="px-2.5 py-1 rounded-full bg-white/60 dark:bg-slate-800/60">✓ 6 Rarity Tier</span>
              <span className="px-2.5 py-1 rounded-full bg-white/60 dark:bg-slate-800/60">✓ Light &amp; Dark Mode</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[400px] rounded-[26px] p-[1.5px] bg-gradient-to-br from-indigo-400/70 via-violet-500/60 to-emerald-400/60 shadow-2xl">
              <div className="rounded-[24.5px] bg-[#0B1120] text-white p-5 space-y-4">
                {/* Top bar */}
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 font-bold text-slate-300">Preview Dashboard</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-extrabold text-[10px]">
                    LIVE SIMULATOR
                  </span>
                </div>

                {/* Mini Formula Bar */}
                <div className="rounded-xl bg-slate-900/90 border border-slate-700/70 px-3 py-2 flex items-center gap-2 font-mono text-[11px]">
                  <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold text-[10px]">fx</span>
                  <span className="text-emerald-300 truncate">=SUMIFS(Revenue, Status, &quot;Paid&quot;)</span>
                </div>

                {/* Progress & Project Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Roadmap Belajar</div>
                    <div className="text-xl font-black text-white">14<span className="text-xs font-bold text-slate-400"> / 20</span></div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400" />
                    </div>
                    <div className="text-[10px] text-emerald-300 font-semibold">Mastery Achieved</div>
                  </div>
                  <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Simulasi Proyek</div>
                    <div className="text-xl font-black text-white">92<span className="text-xs font-bold text-emerald-400"> pts</span></div>
                    <div className="flex items-end gap-1 h-4">
                      <span className="flex-1 bg-indigo-500/60 rounded-sm h-[55%]" />
                      <span className="flex-1 bg-indigo-500/80 rounded-sm h-[75%]" />
                      <span className="flex-1 bg-violet-400 rounded-sm h-[90%]" />
                      <span className="flex-1 bg-emerald-400 rounded-sm h-[100%]" />
                    </div>
                    <div className="text-[10px] text-slate-300 font-semibold truncate">Variasi Kasus Acak</div>
                  </div>
                </div>

                {/* Mini Table Preview */}
                <div className="rounded-xl bg-slate-900/70 border border-slate-800 overflow-hidden text-[10px]">
                  <div className="grid grid-cols-4 bg-slate-800/80 px-3 py-1.5 font-bold text-slate-300">
                    <span>Kota</span>
                    <span>Status</span>
                    <span className="text-right">Margin</span>
                    <span className="text-right">Aksi</span>
                  </div>
                  <div className="grid grid-cols-4 px-3 py-1.5 border-t border-slate-800/70 items-center">
                    <span className="font-semibold text-slate-200">Jakarta</span>
                    <span className="text-emerald-400 font-bold">Paid</span>
                    <span className="text-right font-mono text-slate-200">34.2%</span>
                    <span className="text-right text-emerald-300 font-bold">Sehat</span>
                  </div>
                  <div className="grid grid-cols-4 px-3 py-1.5 border-t border-slate-800/70 items-center">
                    <span className="font-semibold text-slate-200">Bandung</span>
                    <span className="text-amber-400 font-bold">Paid</span>
                    <span className="text-right font-mono text-slate-200">21.8%</span>
                    <span className="text-right text-rose-400 font-bold">Bocor</span>
                  </div>
                </div>

                {/* Bottom Highlights */}
                <div className="flex items-center justify-between pt-1 text-[10px] font-bold text-slate-300">
                  <span className="inline-flex items-center gap-1">🔥 Streak &amp; Leaderboard</span>
                  <span className="text-indigo-300">🏅 56 Badge • 23 Frame</span>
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
              title: "20 Modul Terkurasi + Asesmen",
              desc: "Ikuti roadmap prasyarat dari dasar hingga lanjutan, dilengkapi Mastery & Challenge Assessment serta 20 modul PDF.",
            },
            {
              icon: "📊",
              title: "Proyek Bisnis Nyata (.xlsx)",
              desc: "Simulasi Retail & Freight SLA dengan rubrik objektif 40/25/20/15 dan batas 1 proyek aktif.",
            },
            {
              icon: "🏆",
              title: "56 Badge & Showcase 3 Slot",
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
                  <td className="py-3 pr-4">56 badge, maks 3 Highlighted &amp; Leaderboard</td>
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
        FUNCEL : Learn Excel with Fun · Platform Kompetensi Excel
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

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="bouncy-btn w-full py-2.5 px-4 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2.5 shadow-sm"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z" />
              </svg>
              <span>Lanjutkan dengan Google</span>
            </button>

            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
              <span>atau dengan email</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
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
