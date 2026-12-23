"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ACHIEVEMENTS,
  MAX_HIGHLIGHTED_BADGES,
  RARITY_POINTS,
  maskDisplayName,
} from "@/data/platformData";

export default function PlatformAppPage() {
  const [highlighted, setHighlighted] = useState<string[]>(["a11", "a3", "a12"]);
  const [frame, setFrame] = useState<"frame-purple-flame" | "frame-glitch-ice">("frame-purple-flame");
  const [notice, setNotice] = useState<string>("");

  const toggleHighlight = (id: string) => {
    if (highlighted.includes(id)) {
      setHighlighted((prev) => prev.filter((x) => x !== id));
      setNotice("Badge dihapus dari Highlighted.");
      return;
    }
    if (highlighted.length >= MAX_HIGHLIGHTED_BADGES) {
      setNotice(`Maksimal ${MAX_HIGHLIGHTED_BADGES} badge di Highlighted Profil. Hapus salah satu dulu ya!`);
      return;
    }
    setHighlighted((prev) => [...prev, id]);
    setNotice(`Ditambahkan ke Highlighted (${highlighted.length + 1}/${MAX_HIGHLIGHTED_BADGES}).`);
  };

  return (
    <main className="max-w-6xl mx-auto px-5 py-8 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full p-1 ${frame}`}>
            <div className="w-full h-full rounded-full bg-brand-light text-white font-bold flex items-center justify-center text-sm">RP</div>
          </div>
          <div>
            <h1 className="text-xl font-black">Raka Pratama</h1>
            <p className="text-xs text-slate-500">Highlighted: {highlighted.length}/{MAX_HIGHLIGHTED_BADGES} · Baseline v1.0</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFrame(frame === "frame-purple-flame" ? "frame-glitch-ice" : "frame-purple-flame")}
            className="bouncy-btn px-3.5 py-2 rounded-full text-xs font-bold glass-card"
          >
            Ganti Frame: {frame === "frame-purple-flame" ? "Purple Flame" : "Glitch Ice"}
          </button>
          <Link href="/" className="bouncy-btn px-3.5 py-2 rounded-full text-xs font-bold glass-card">
            ← Landing Page
          </Link>
        </div>
      </header>

      {notice && (
        <div className="px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-brand-light dark:text-brand-dark text-xs font-semibold border border-indigo-200/70">
          {notice}
        </div>
      )}

      <section className="glass-card rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold">Preview Leaderboard (Maks 3 Highlighted Badges)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                <th className="py-2 pr-4">Rank</th>
                <th className="py-2 pr-4">Learner (Masked)</th>
                <th className="py-2 pr-4">Preview Badge</th>
                <th className="py-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
              <tr>
                <td className="py-2.5 pr-4">#01</td>
                <td className="py-2.5 pr-4">{maskDisplayName("Budi Santoso")}</td>
                <td className="py-2.5 pr-4">🧊 💎 🦍</td>
                <td className="py-2.5 text-right font-bold">96.5</td>
              </tr>
              <tr className="bg-indigo-50/70 dark:bg-indigo-950/30 font-semibold">
                <td className="py-2.5 pr-4">#02</td>
                <td className="py-2.5 pr-4">{maskDisplayName("Raka Pratama", true)}</td>
                <td className="py-2.5 pr-4">
                  {highlighted.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.icon).join(" ") || "—"}
                </td>
                <td className="py-2.5 text-right font-bold">92.0</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-extrabold">Koleksi 29 Achievement Witty</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((a) => {
            const isPinned = highlighted.includes(a.id);
            const wrap =
              a.rarity === "Mythical"
                ? "mythic-holo-border rounded-2xl"
                : a.rarity === "Legendary"
                ? "legendary-foil-border rounded-2xl"
                : "rounded-2xl";
            return (
              <div key={a.id} className={wrap}>
                <div className="glass-card rounded-[14px] p-4 h-full flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span>{a.rarity} · {RARITY_POINTS[a.rarity]} pts</span>
                    <span className={a.earned ? "text-mint-light" : "text-slate-400"}>{a.earned ? "Earned" : "Locked"}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-lg shrink-0">{a.icon}</span>
                    <h3 className={`text-sm font-extrabold leading-snug ${a.rarity === "Mythical" ? "holo-text" : ""}`}>{a.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 flex-1">{a.desc}</p>
                  <button
                    onClick={() => toggleHighlight(a.id)}
                    className={`bouncy-btn mt-1 py-1.5 px-3 rounded-lg text-xs font-bold border ${
                      isPinned
                        ? "border-mint-light text-mint-light bg-teal-50/70 dark:bg-teal-950/40"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {isPinned ? "✓ Highlighted (Hapus)" : "+ Highlight di Profil"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
