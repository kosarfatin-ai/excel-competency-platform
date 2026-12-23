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
  highlighted_badges?: string[];
  total_points: number;
  streak_days: number;
  avg_project_score: number | null;
  badge_count: number;
}

export interface CloudSyncPayload {
  display_name: string;
  email: string;
  initials: string;
  avatar_frame: string;
  excel_ver: string;
  lb_opt_in: boolean;
  highlighted_badges: string[];
  completed_module_parts: Record<string, number[]>;
  solved_modules: string[];
  completed_learn_ids?: string[];
  mastered_module_ids?: string[];
  frame_equip_history?: string[];
  completed_projects: { id: string; score: number; completedAt: string }[];
  earned_badge_ids: string[];
  streak_days: number;
  total_points: number;
  avg_project_score: number | null;
}

export interface CloudUserSnapshot {
  profile: {
    display_name?: string;
    initials?: string;
    avatar_frame?: string;
    excel_ver?: string;
    lb_opt_in?: boolean;
    highlighted_badges?: string[];
  } | null;
  progress: {
    completed_module_parts?: Record<string, number[]>;
    solved_modules?: string[];
    completed_learn_ids?: string[];
    mastered_module_ids?: string[];
    frame_equip_history?: string[];
    completed_projects?: { id: string; score: number; completedAt: string }[];
    earned_badge_ids?: string[];
    streak_days?: number;
  } | null;
}

/** Fetches the signed-in user's own profile & progress from Supabase so cross-device logins restore seamlessly */
export async function fetchCloudUserSnapshot(session: CloudSession): Promise<CloudUserSnapshot | null> {
  if (!isSupabaseConfigured() || !session.accessToken || !session.userId) return null;
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${session.accessToken}`,
  };
  try {
    const [pRes, gRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/funcel_profiles?user_id=eq.${encodeURIComponent(session.userId)}&select=*&limit=1`, {
        headers,
        cache: "no-store",
      }),
      fetch(`${SUPABASE_URL}/rest/v1/funcel_progress?user_id=eq.${encodeURIComponent(session.userId)}&select=*&limit=1`, {
        headers,
        cache: "no-store",
      }),
    ]);
    const pArr = pRes.ok ? await pRes.json() : [];
    const gArr = gRes.ok ? await gRes.json() : [];
    return {
      profile: Array.isArray(pArr) && pArr.length > 0 ? pArr[0] : null,
      progress: Array.isArray(gArr) && gArr.length > 0 ? gArr[0] : null,
    };
  } catch {
    return null;
  }
}

/** Syncs profile & progress to Supabase so accounts restore across devices & appear globally on Leaderboard */
export async function syncCloudUserSnapshot(
  session: CloudSession,
  payload: CloudSyncPayload
): Promise&lt;boolean&gt; {
  if (!isSupabaseConfigured() || !session.accessToken || !session.userId) return false;
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${session.accessToken}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=minimal",
  };
  try {
    const now = new Date().toISOString();
    const profileRes = await fetch(`${SUPABASE_URL}/rest/v1/funcel_profiles?on_conflict=user_id`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        user_id: session.userId,
        display_name: payload.display_name,
        email: payload.email,
        initials: payload.initials,
        avatar_frame: payload.avatar_frame,
        excel_ver: payload.excel_ver,
        lb_opt_in: payload.lb_opt_in,
        highlighted_badges: payload.highlighted_badges.slice(0, 3),
        updated_at: now,
      }),
    });

    const baseProgress = {
      user_id: session.userId,
      completed_module_parts: payload.completed_module_parts,
      solved_modules: payload.solved_modules,
      completed_projects: payload.completed_projects,
      earned_badge_ids: payload.earned_badge_ids,
      streak_days: payload.streak_days,
      total_points: payload.total_points,
      avg_project_score: payload.avg_project_score,
      updated_at: now,
    };

    const fullProgress = {
      ...baseProgress,
      completed_learn_ids: payload.completed_learn_ids || [],
      mastered_module_ids: payload.mastered_module_ids || [],
      frame_equip_history: payload.frame_equip_history || [],
    };

    let progressRes = await fetch(`${SUPABASE_URL}/rest/v1/funcel_progress?on_conflict=user_id`, {
      method: "POST",
      headers,
      body: JSON.stringify(fullProgress),
    });

    // Backward-compatible fallback if the 3 optional columns haven't been added in SQL Editor yet
    if (!progressRes.ok && progressRes.status === 400) {
      progressRes = await fetch(`${SUPABASE_URL}/rest/v1/funcel_progress?on_conflict=user_id`, {
        method: "POST",
        headers,
        body: JSON.stringify(baseProgress),
      });
    }

    return profileRes.ok && progressRes.ok;
  } catch {
    return false;
  }
}

export async function fetchCloudLeaderboard(): Promise<LeaderboardRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/funcel_leaderboard_view?select=*&limit=50`, {
      headers: { apikey: SUPABASE_ANON_KEY },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as LeaderboardRow[]) : [];
  } catch {
    return [];
  }
}
