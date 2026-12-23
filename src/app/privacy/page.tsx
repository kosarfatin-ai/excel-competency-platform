import Link from "next/link";

export const metadata = {
  title: "Privacy Policy — FUNCEL : Learn Excel with Fun",
  description:
    "How FUNCEL collects, uses, stores, and protects user information including Google Sign-In data.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <article className="max-w-3xl mx-auto glass-card rounded-3xl p-6 sm:p-10 space-y-6 text-slate-800 dark:text-slate-100">
        <header className="space-y-2 border-b border-slate-200 dark:border-slate-700 pb-5">
          <div className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            FUNCEL : Learn Excel with Fun
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Privacy Policy (Kebijakan Privasi)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Effective Date: December 23, 2026 · Website:{" "}
            <span className="font-semibold">
              https://excel-competency-platform.vercel.app
            </span>
          </p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-extrabold">1. Overview</h2>
          <p className="text-slate-600 dark:text-slate-300">
            FUNCEL (&quot;we&quot;, &quot;our&quot;, or &quot;the platform&quot;)
            is an interactive Excel learning and business simulation web
            application. This Privacy Policy explains what information we
            collect when you visit or sign in to FUNCEL, how we use and protect
            it, and the choices you have over your data.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-extrabold">2. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
            <li>
              <strong>Google Sign-In Basic Profile:</strong> When you choose
              to sign in with Google, we only receive your{" "}
              <strong>email address</strong> and <strong>display name</strong>{" "}
              to create and authenticate your account. We do{" "}
              <strong>not</strong> request access to your Gmail, Google Drive,
              Contacts, Calendar, or any other sensitive Google data.
            </li>
            <li>
              <strong>Learning &amp; Competency Data:</strong> Completed module
              sections, mastery assessment results, project simulation scores,
              earned achievement badges, learning streak, selected avatar frame,
              and highlighted badges.
            </li>
            <li>
              <strong>Preferences:</strong> Theme mode (Light/Dark), Excel
              version preference, optional Sound Effects toggle, and optional
              Leaderboard visibility (opt-in).
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-extrabold">3. How We Use Your Data</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
            <li>To authenticate your account and maintain your session.</li>
            <li>
              To save and synchronize your learning progress, scores, badges,
              and avatar frames across devices.
            </li>
            <li>
              To display your display name, avatar frame, highlighted badges,
              and score on the global Leaderboard <strong>only if</strong> you
              enable the Leaderboard opt-in toggle.
            </li>
            <li>To maintain platform security, reliability, and bug fixes.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-extrabold">
            4. Storage, Security &amp; Third-Party Sharing
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Account authentication and progress records are stored securely on{" "}
            <strong>Supabase</strong> (PostgreSQL, Singapore region) protected
            by Row-Level Security (RLS) so each registered user can only read or
            modify their own private progress record. We{" "}
            <strong>never sell, rent, or trade</strong> your personal data to
            advertisers or third parties.
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            FUNCEL&apos;s use and transfer of information received from Google
            APIs adheres to the{" "}
            <strong>Google API Services User Data Policy</strong>, including the
            Limited Use requirements.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-extrabold">
            5. Your Controls &amp; Data Deletion
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
            <li>
              You may use Guest Mode without creating an account or sharing
              personal details.
            </li>
            <li>
              You can edit your display name or turn off Leaderboard visibility
              at any time inside <strong>Profile &amp; Privacy</strong>.
            </li>
            <li>
              To request full deletion of your account and all stored progress,
              email us at{" "}
              <a
                href="mailto:kosarfatin@gmail.com"
                className="font-bold text-indigo-600 dark:text-indigo-400 underline"
              >
                kosarfatin@gmail.com
              </a>{" "}
              from your registered address. Deletion requests are processed
              within 7 business days.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-extrabold">
            6. Ringkasan Singkat (Bahasa Indonesia)
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Saat login dengan Google di FUNCEL, kami hanya mengambil{" "}
            <strong>nama</strong> dan <strong>alamat email</strong> untuk
            autentikasi akun dan sinkronisasi progres belajar, nilai simulasi,
            badge, serta frame di Supabase (region Singapura) dengan Row-Level
            Security. Kami tidak pernah mengakses Gmail/Drive atau menjual data
            pengguna. Kamu dapat mematikan tampil di Leaderboard kapan saja di
            menu <strong>Profile &amp; Privacy</strong> atau meminta hapus akun
            melalui{" "}
            <a
              href="mailto:kosarfatin@gmail.com"
              className="font-bold text-indigo-600 dark:text-indigo-400 underline"
            >
              kosarfatin@gmail.com
            </a>
            .
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="text-base font-extrabold">7. Contact Us</h2>
          <p className="text-slate-600 dark:text-slate-300">
            If you have any questions regarding this Privacy Policy or your
            personal data, please contact:{" "}
            <a
              href="mailto:kosarfatin@gmail.com"
              className="font-bold text-indigo-600 dark:text-indigo-400 underline"
            >
              kosarfatin@gmail.com
            </a>
            .
          </p>
        </section>

        <footer className="pt-4 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
          <Link
            href="/"
            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            ← Kembali ke Halaman Utama
          </Link>
          <Link
            href="/app"
            className="font-bold text-slate-600 dark:text-slate-300 hover:underline"
          >
            Buka Aplikasi →
          </Link>
        </footer>
      </article>
    </main>
  );
}
