// FUNCEL Web Audio SFX Utility (Rich & Distinct Interactive Sounds)
// Rules:
// - Zero external/copyrighted audio files, zero dependencies.
// - No autoplay, no ambient loop, no hover/typing/scroll sounds.
// - Cooldown throttling prevents overlapping audio bursts.

const SFX_STORAGE_KEY = "excel_grid_sfx_enabled";
const DEFAULT_VOLUME = 0.28;
const MIN_COOLDOWN_MS = 65;

let ctx: AudioContext | null = null;
let lastPlayedAt = 0;

export function getSfxEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const val = window.localStorage.getItem(SFX_STORAGE_KEY);
    if (val === null) return true; // default ON so learners immediately feel tactile feedback
    return val === "true";
  } catch {
    return true;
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
  delaySec = 0,
  freqEnd?: number
): void {
  const ac = ensureAudioContext();
  if (!ac) return;
  try {
    const start = ac.currentTime + delaySec;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.03);
  } catch {
    // Fail gracefully if audio is restricted
  }
}

/** Crisp tactile pop for primary buttons. */
export function playUiClick(): void {
  if (!canPlay()) return;
  playTone(620, 0.065, "triangle", DEFAULT_VOLUME * 0.65, 0, 460);
}

/** Airy swipe chime for switching tabs / navigation menus / opening modules. */
export function playTabSwitch(): void {
  if (!canPlay()) return;
  playTone(440, 0.075, "sine", DEFAULT_VOLUME * 0.55, 0, 560);
  playTone(660, 0.09, "sine", DEFAULT_VOLUME * 0.45, 0.04, 720);
}

/** Bright toggle blip for checkboxes, theme switch, and filters. */
export function playToggle(on = true): void {
  if (!canPlay()) return;
  if (on) {
    playTone(520, 0.06, "triangle", DEFAULT_VOLUME * 0.6, 0, 740);
  } else {
    playTone(580, 0.06, "triangle", DEFAULT_VOLUME * 0.55, 0, 390);
  }
}

/** Energetic launch chord when starting a project simulation. */
export function playStartProject(): void {
  if (!canPlay()) return;
  playTone(392.0, 0.14, "triangle", DEFAULT_VOLUME * 0.7, 0);
  playTone(493.88, 0.16, "triangle", DEFAULT_VOLUME * 0.7, 0.06);
  playTone(587.33, 0.22, "sine", DEFAULT_VOLUME * 0.85, 0.12);
}

/** Satisfying lock-in confirmation when submitting an assessment or workbook. */
export function playSubmit(): void {
  if (!canPlay()) return;
  playTone(440, 0.11, "triangle", DEFAULT_VOLUME * 0.75, 0);
  playTone(554.37, 0.11, "triangle", DEFAULT_VOLUME * 0.75, 0.07);
  playTone(659.25, 0.22, "sine", DEFAULT_VOLUME * 0.9, 0.14);
}

/** Cheerful ascending triad on correct simulator answer / task / project completion. */
export function playSuccess(force = false): void {
  if (!canPlay(force)) return;
  playTone(523.25, 0.13, "triangle", DEFAULT_VOLUME * 0.85, 0);
  playTone(659.25, 0.15, "triangle", DEFAULT_VOLUME * 0.85, 0.065);
  playTone(783.99, 0.24, "sine", DEFAULT_VOLUME, 0.13);
}

/** Sparkly celebratory arpeggio fanfare for newly unlocked achievements. */
export function playAchievementUnlock(): void {
  if (!canPlay()) return;
  playTone(523.25, 0.16, "triangle", DEFAULT_VOLUME * 0.9, 0);
  playTone(659.25, 0.18, "triangle", DEFAULT_VOLUME * 0.9, 0.07);
  playTone(783.99, 0.2, "triangle", DEFAULT_VOLUME * 0.95, 0.14);
  playTone(1046.5, 0.36, "sine", DEFAULT_VOLUME * 1.1, 0.21);
}

/** Clear gentle descending tone for wrong answers / validation errors. */
export function playError(): void {
  if (!canPlay()) return;
  playTone(300, 0.14, "sawtooth", DEFAULT_VOLUME * 0.32, 0, 240);
  playTone(230, 0.2, "sawtooth", DEFAULT_VOLUME * 0.28, 0.09, 175);
}
