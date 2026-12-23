// FUNCEL Optional Web Audio SFX Utility (Midnight Aurora v1.0)
// Rules:
// - OFF by default (explicit user opt-in required).
// - Soft default volume (0.12 = 12%).
// - Zero external/copyrighted audio files, zero dependencies.
// - No autoplay, no ambient loop, no hover/typing/scroll sounds.
// - Cooldown throttling prevents overlapping audio bursts.

const SFX_STORAGE_KEY = "excel_grid_sfx_enabled";
const DEFAULT_VOLUME = 0.12;
const MIN_COOLDOWN_MS = 140;

let ctx: AudioContext | null = null;
let lastPlayedAt = 0;

export function getSfxEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SFX_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSfxEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SFX_STORAGE_KEY, enabled ? "true" : "false");
    if (enabled) {
      ensureAudioContext();
    }
  } catch {
    // Fail silently if storage is blocked
  }
}

function ensureAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

function canPlay(force = false): boolean {
  if (!force && !getSfxEnabled()) return false;
  const now = Date.now();
  if (now - lastPlayedAt < MIN_COOLDOWN_MS) return false;
  lastPlayedAt = now;
  return true;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = "sine",
  gainPeak = DEFAULT_VOLUME,
  delaySec = 0
): void {
  const ac = ensureAudioContext();
  if (!ac) return;
  try {
    const start = ac.currentTime + delaySec;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  } catch {
    // Fail gracefully if audio is restricted
  }
}

/** Optional soft tick for primary actions only (never hover/typing). */
export function playUiClick(): void {
  if (!canPlay()) return;
  playTone(520, 0.055, "sine", DEFAULT_VOLUME * 0.65);
}

/** Short calm confirmation chime on task/exercise/project completion. */
export function playSuccess(force = false): void {
  if (!canPlay(force)) return;
  playTone(523.25, 0.14, "sine", DEFAULT_VOLUME, 0);
  playTone(659.25, 0.18, "sine", DEFAULT_VOLUME * 0.9, 0.07);
}

/** Distinct 250-500ms celebration cue for newly earned achievements only. */
export function playAchievementUnlock(): void {
  if (!canPlay()) return;
  playTone(523.25, 0.18, "triangle", DEFAULT_VOLUME, 0);
  playTone(659.25, 0.2, "triangle", DEFAULT_VOLUME, 0.09);
  playTone(783.99, 0.28, "sine", DEFAULT_VOLUME * 1.05, 0.18);
}

/** Soft low cue for errors (visual feedback remains primary). */
export function playError(): void {
  if (!canPlay()) return;
  playTone(260, 0.14, "sine", DEFAULT_VOLUME * 0.75, 0);
  playTone(220, 0.16, "sine", DEFAULT_VOLUME * 0.65, 0.08);
}
