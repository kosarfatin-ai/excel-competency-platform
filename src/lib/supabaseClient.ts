// Lightweight Supabase REST & Google OAuth helper (zero extra npm packages needed!)
// Cukup isi 2 Environment Variables di Vercel:
//   NEXT_PUBLIC_SUPABASE_URL
//   NEXT_PUBLIC_SUPABASE_ANON_KEY

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export interface CloudSession {
  accessToken: string;
  userId: string;
  email: string;
  fullName: string;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/** Redirects user straight to Google Sign-In powered by Supabase Auth */
export function startGoogleSignIn(redirectPath = "/app"): boolean {
  if (!isSupabaseConfigured() || typeof window === "undefined") return false;
  const redirectTo = encodeURIComponent(`${window.location.origin}${redirectPath}`);
  window.location.href = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
  return true;
}

/** Reads OAuth #access_token returned from Google Sign-In redirect */
export async function consumeOAuthSession(): Promise<CloudSession | null> {
  if (!isSupabaseConfigured() || typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (!hash || !hash.includes("access_token=")) return null;

  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const accessToken = params.get("access_token");
  if (!accessToken) return null;

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const meta = data.user_metadata || {};
    const email = String(data.email || "");
    const fullName = String(meta.full_name || meta.name || email.split("@")[0] || "Pengguna FUNCEL");
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    return {
      accessToken,
      userId: String(data.id),
      email,
      fullName,
    };
  } catch {
    return null;
  }
}

export async function signUpWithSupabase(name: string, email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase belum dihubungkan." };
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        data: { full_name: name },
      }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.msg || data.error_description || "Gagal mendaftar." };
    return { ok: true };
  } catch {
    return { ok: false, error: "Gagal terhubung ke server Supabase." };
  }
}

export async function signInWithSupabase(email: string, password: string): Promise<{ ok: boolean; session?: CloudSession; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase belum dihubungkan." };
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error_description || data.msg || "Email atau password salah." };
    const u = data.user || {};
    const meta = u.user_metadata || {};
    return {
      ok: true,
      session: {
        accessToken: String(data.access_token),
        userId: String(u.id),
        email: String(u.email || email),
        fullName: String(meta.full_name || meta.name || email.split("@")[0]),
      },
    };
  } catch {
    return { ok: false, error: "Gagal terhubung ke server Supabase." };
  }
}

export interface LeaderboardRow {
  user_id: string;
  display_name: string;
  initials: string;
  avatar_frame: string;
  total_points: number;
  streak_days: number;
  avg_project_score: number | null;
  badge_count: number;
}

export async function fetchCloudLeaderboard(): Promise<LeaderboardRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/funcel_leaderboard_view?select=*&limit=50`, {
      headers: { apikey: SUPABASE_ANON_KEY },
    });
    if (!res.ok) return [];
    return (await res.json()) as LeaderboardRow[];
  } catch {
    return [];
  }
}
