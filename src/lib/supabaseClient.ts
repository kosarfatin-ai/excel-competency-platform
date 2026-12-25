// Lightweight Supabase REST & Google OAuth helper (zero extra npm packages needed!)
// Cukup isi 2 Environment Variables di Vercel:
//   NEXT_PUBLIC_SUPABASE_URL
//   NEXT_PUBLIC_SUPABASE_ANON_KEY

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export interface CloudSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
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

/** Refreshes an expired Supabase access token using the saved refresh token */
export async function refreshCloudSession(session: CloudSession): Promise<CloudSession | null> {
  if (!isSupabaseConfigured() || !session.refreshToken) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: session.refreshToken }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.access_token) return null;
    const u = data.user || {};
    const meta = u.user_metadata || {};
    const expiresIn = Number(data.expires_in || 3600);
    return {
      accessToken: String(data.access_token),
      refreshToken: String(data.refresh_token || session.refreshToken),
      expiresAt: Date.now() + Math.max(60, expiresIn - 60) * 1000,
      userId: String(u.id || session.userId),
      email: String(u.email || session.email),
      fullName: String(meta.full_name || meta.name || session.fullName),
    };
  } catch {
    return null;
  }
}

/** Reads OAuth #access_token & #refresh_token returned from Google Sign-In redirect */
export async function consumeOAuthSession(): Promise<CloudSession | null> {
  if (!isSupabaseConfigured() || typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (!hash || !hash.includes("access_token=")) return null;

  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token") || undefined;
  const expiresIn = Number(params.get("expires_in") || 3600);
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
      refreshToken,
      expiresAt: Date.now() + Math.max(60, expiresIn - 60) * 1000,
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
    const expiresIn = Number(data.expires_in || 3600);
    return {
      ok: true,
      session: {
        accessToken: String(data.access_token),
        refreshToken: data.refresh_token ? String(data.refresh_token) : undefined,
        expiresAt: Date.now() + Math.max(60, expiresIn - 60) * 1000,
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
  avatar_icon?: string;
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
  revealed_badge_ids?: string[];
  streak_days: number;
  total_points: number;
  avg_project_score: number | null;
}

export interface CloudUserSnapshot {
  profile: {
    display_name?: string;
    initials?: string;
    avatar_frame?: string;
    avatar_icon?: string;
    excel_ver?: string;
    lb_opt_in?: boolean;
    highlighted_badges?: string[];
    updated_at?: string;
  } | null;
  progress: {
    completed_module_parts?: Record<string, number[]>;
    solved_modules?: string[];
    completed_learn_ids?: string[];
    mastered_module_ids?: string[];
    frame_equip_history?: string[];
    completed_projects?: { id: string; score: number; completedAt: string }[];
    earned_badge_ids?: string[];
    revealed_badge_ids?: string[];
    streak_days?: number;
  } | null;
  unauthorized?: boolean;
  refreshedSession?: CloudSession;
}

/** Fetches the signed-in user's own profile & progress from Supabase so cross-device logins restore seamlessly */
export async function fetchCloudUserSnapshot(session: CloudSession): Promise<CloudUserSnapshot | null> {
  if (!isSupabaseConfigured() || !session.accessToken || !session.userId) return null;

  let activeSess = session;
  if (activeSess.expiresAt && Date.now() >= activeSess.expiresAt && activeSess.refreshToken) {
    const refreshed = await refreshCloudSession(activeSess);
    if (refreshed) activeSess = refreshed;
  }

  const doFetch = async (token: string) => {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
    };
    return Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/funcel_profiles?user_id=eq.${encodeURIComponent(activeSess.userId)}&select=*&limit=1`, {
        headers,
        cache: "no-store",
      }),
      fetch(`${SUPABASE_URL}/rest/v1/funcel_progress?user_id=eq.${encodeURIComponent(activeSess.userId)}&select=*&limit=1`, {
        headers,
        cache: "no-store",
      }),
    ]);
  };

  try {
    let [pRes, gRes] = await doFetch(activeSess.accessToken);
    if ((pRes.status === 401 || gRes.status === 401) && activeSess.refreshToken) {
      const refreshed = await refreshCloudSession(activeSess);
      if (refreshed) {
        activeSess = refreshed;
        [pRes, gRes] = await doFetch(activeSess.accessToken);
      }
    }
    if (pRes.status === 401 || gRes.status === 401) {
      return { profile: null, progress: null, unauthorized: true };
    }
    const pArr = pRes.ok ? await pRes.json() : [];
    const gArr = gRes.ok ? await gRes.json() : [];
    return {
      profile: Array.isArray(pArr) && pArr.length > 0 ? pArr[0] : null,
      progress: Array.isArray(gArr) && gArr.length > 0 ? gArr[0] : null,
      refreshedSession: activeSess !== session ? activeSess : undefined,
    };
  } catch {
    return null;
  }
}

/** Syncs profile & progress to Supabase so accounts restore across devices & appear globally on Leaderboard */
export async function syncCloudUserSnapshot(
  session: CloudSession,
  payload: CloudSyncPayload
): Promise<boolean> {
  if (!isSupabaseConfigured() || !session.accessToken || !session.userId) return false;

  let activeSess = session;
  if (activeSess.expiresAt && Date.now() >= activeSess.expiresAt && activeSess.refreshToken) {
    const refreshed = await refreshCloudSession(activeSess);
    if (refreshed) activeSess = refreshed;
  }

  const doSync = async (token: string) => {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    };
    const now = new Date().toISOString();
    const baseProfile = {
      user_id: activeSess.userId,
      display_name: payload.display_name,
      email: payload.email,
      initials: payload.initials,
      avatar_frame: payload.avatar_frame,
      excel_ver: payload.excel_ver,
      lb_opt_in: payload.lb_opt_in,
      highlighted_badges: payload.highlighted_badges.slice(0, 3),
      updated_at: now,
    };
    let profileRes = await fetch(`${SUPABASE_URL}/rest/v1/funcel_profiles?on_conflict=user_id`, {
      method: "POST",
      headers,
      body: JSON.stringify({ ...baseProfile, avatar_icon: payload.avatar_icon || "" }),
    });
    if (!profileRes.ok && profileRes.status === 400) {
      profileRes = await fetch(`${SUPABASE_URL}/rest/v1/funcel_profiles?on_conflict=user_id`, {
        method: "POST",
        headers,
        body: JSON.stringify(baseProfile),
      });
    }

    const baseProgress = {
      user_id: activeSess.userId,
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
      revealed_badge_ids: payload.revealed_badge_ids || [],
    };

    let progressRes = await fetch(`${SUPABASE_URL}/rest/v1/funcel_progress?on_conflict=user_id`, {
      method: "POST",
      headers,
      body: JSON.stringify(fullProgress),
    });

    if (!progressRes.ok && progressRes.status === 400) {
      progressRes = await fetch(`${SUPABASE_URL}/rest/v1/funcel_progress?on_conflict=user_id`, {
        method: "POST",
        headers,
        body: JSON.stringify(baseProgress),
      });
    }

    return { profileRes, progressRes };
  };

  try {
    let { profileRes, progressRes } = await doSync(activeSess.accessToken);
    if ((profileRes.status === 401 || progressRes.status === 401) && activeSess.refreshToken) {
      const refreshed = await refreshCloudSession(activeSess);
      if (refreshed) {
        activeSess = refreshed;
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("funcel_cloud_session", JSON.stringify(activeSess));
          } catch {
            // ignore
          }
        }
        ({ profileRes, progressRes } = await doSync(activeSess.accessToken));
      }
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
