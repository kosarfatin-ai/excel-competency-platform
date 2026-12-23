import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="max-w-6xl mx-auto px-5 py-12 space-y-16">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-light to-violetx-light text-white font-black flex items-center justify-center shadow-md">E</div>
          <div>
            <div className="text-sm font-extrabold tracking-tight leading-none">EXCEL / GRID</div>
            <div className="text-[10px] font-semibold text-slate-500">Learn · Simulate · Flex</div>
          </div>
        </div>
        <Link href="/app" className="bouncy-btn px-5 py-2.5 rounded-full text-xs font-bold bg-brand-light text-white shadow-md">
          Buka App Preview →
        </Link>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold glass-card text-brand-light">
            ✨ Intermediate &amp; Advanced • Minimalist &amp; Playful
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.12]">
            Belajar Excel yang nggak bikin ngantuk, lengkap dengan proyek bisnis nyata.
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-xl">
            Kuasai <strong>XLOOKUP</strong>, <strong>Two-Way INDEX/MATCH</strong>, dan <strong>PivotTable</strong> lewat simulasi kasus perusahaan asli. Koleksi <strong>29 badge witty</strong>, kartu vertikal <strong>holographic</strong>, dan <strong>animated avatar frame</strong> Mythical.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/app" className="bouncy-btn px-6 py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-brand-light to-violetx-light text-white shadow-lg">
              Mulai Jelajahi →
            </Link>
            <a href="#compare" className="bouncy-btn px-6 py-3 rounded-2xl text-sm font-bold glass-card">
              Bandingkan Guest vs Registered
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <div className="mythic-holo-border rounded-[28px] shadow-2xl w-[280px]">
            <div className="bg-[#120722] rounded-[25px] p-6 text-center text-white">
              <div className="text-[11px] font-extrabold tracking-[0.2em] holo-text mb-4">MYTHICAL • 500 PTS</div>
              <div className="w-24 h-24 mx-auto mb-4 rounded-full frame-purple-flame p-1 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-[#1C0E36] flex items-center justify-center text-4xl">🔥</div>
              </div>
              <h3 className="text-lg font-black holo-text leading-snug mb-1">Kembaran Albert Einstein</h3>
              <p className="text-xs text-slate-300">Lulus semua proyek Advanced ≥ 90 dengan hint nyaris nol.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="compare" className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-2xl font-black text-center">Guest Preview vs. Akun Terdaftar</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                <th className="py-3 pr-4 font-bold">Fitur</th>
                <th className="py-3 px-4 font-bold text-slate-500">Guest</th>
                <th className="py-3 pl-4 font-bold text-brand-light">Registered (Gratis)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
              <tr><td className="py-3 pr-4">Pratinjau kurikulum &amp; katalog proyek</td><td className="py-3 px-4">✓</td><td className="py-3 pl-4 font-bold text-mint-light">✓</td></tr>
              <tr><td className="py-3 pr-4">Simpan progres &amp; skor (40/35/25)</td><td className="py-3 px-4 text-slate-400">—</td><td className="py-3 pl-4 font-bold text-mint-light">✓</td></tr>
              <tr><td className="py-3 pr-4">Proyek `.xlsx` unik + kunci jawaban</td><td className="py-3 px-4 text-slate-400">—</td><td className="py-3 pl-4 font-bold text-mint-light">✓</td></tr>
              <tr><td className="py-3 pr-4">29 badge, maks 3 Highlighted &amp; preview Leaderboard</td><td className="py-3 px-4 text-slate-400">—</td><td className="py-3 pl-4 font-bold text-mint-light">✓</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
