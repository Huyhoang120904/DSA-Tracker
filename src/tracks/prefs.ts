import { Language, ThemeMode, TrackId } from '@/data/types';

export const ACTIVE_TRACK_KEY = 'cadence_active_track_v1';
export const PREFS_KEY = 'cadence_prefs_v1';
const LEGACY_DSA_KEY = 'cadence_dsa_v1';

export interface SharedPrefs {
  theme: ThemeMode;
  lang: Language;
}

const DEFAULT_PREFS: SharedPrefs = {
  theme: 'dark',
  lang: 'vi',
};

export function readActiveTrackId(): TrackId {
  if (typeof window === 'undefined') return 'dsa';
  try {
    const raw = window.localStorage.getItem(ACTIVE_TRACK_KEY);
    return raw === 'sysdesign' || raw === 'devops' ? raw : 'dsa';
  } catch {
    return 'dsa';
  }
}

export function writeActiveTrackId(id: TrackId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_TRACK_KEY, id);
  } catch {
    // Ignore storage quota / access errors
  }
}

export function readSharedPrefs(): SharedPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SharedPrefs>;
      return {
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        lang: parsed.lang === 'en' ? 'en' : 'vi',
      };
    }

    // Fallback: seed from existing cadence_dsa_v1 on first load
    const legacyRaw = window.localStorage.getItem(LEGACY_DSA_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as {
        settings?: { theme?: unknown; lang?: unknown };
      };
      return {
        theme: legacy.settings?.theme === 'light' ? 'light' : 'dark',
        lang: legacy.settings?.lang === 'en' ? 'en' : 'vi',
      };
    }
  } catch {
    // Ignore malformed JSON / storage errors
  }
  return DEFAULT_PREFS;
}

export function writeSharedPrefs(prefs: SharedPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / access errors
  }
}
