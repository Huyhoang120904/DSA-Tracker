import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CourseSettings,
  CourseStoreState,
  Language,
  MasteryRating,
  ReviewIntervalPolicy,
  ThemeMode,
} from '@/data/types';
import { getTodayISO, isValidISODate } from '@/lib/dateUtils';
import { HOLIDAY_PRESETS, generateSchedule } from '@/lib/scheduler';
import { applyRating, createEmptyProgress, getReviewBuckets } from '@/lib/spacedRepetition';
import {
  deriveActivityLogFromProgress,
  recordActivity,
  sanitizeActivityLog,
} from '@/lib/streaks';
import { DSA_TRACK } from '@/tracks/dsa';
import { readSharedPrefs, writeSharedPrefs } from '@/tracks/prefs';
import { TrackRuntime } from '@/tracks/types';

export const STORAGE_KEY = DSA_TRACK.storageKey;

function sanitizePositiveInts(values: unknown): number[] | undefined {
  if (!Array.isArray(values)) return undefined;
  const filtered = values.filter(
    (n): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0,
  );
  return filtered.length > 0 ? filtered : undefined;
}

function sanitizeReviewDay(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 6
    ? value
    : undefined;
}

function sanitizeReviewOverride(raw: unknown): Partial<ReviewIntervalPolicy> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const input = raw as Partial<ReviewIntervalPolicy>;
  const cleaned: Partial<ReviewIntervalPolicy> = {};
  const yellow = sanitizePositiveInts(input.yellow);
  const red = sanitizePositiveInts(input.red);
  const reviewDayOfWeek = sanitizeReviewDay(input.reviewDayOfWeek);
  if (yellow) cleaned.yellow = yellow;
  if (red) cleaned.red = red;
  if (reviewDayOfWeek !== undefined) cleaned.reviewDayOfWeek = reviewDayOfWeek;
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

function resolveReviewPolicy(
  override: Partial<ReviewIntervalPolicy> | undefined,
  fallback: ReviewIntervalPolicy,
): ReviewIntervalPolicy {
  return {
    yellow: sanitizePositiveInts(override?.yellow) ?? fallback.yellow,
    red: sanitizePositiveInts(override?.red) ?? fallback.red,
    reviewDayOfWeek: sanitizeReviewDay(override?.reviewDayOfWeek) ?? fallback.reviewDayOfWeek,
  };
}

export function createDefaultState(track: TrackRuntime = DSA_TRACK): CourseStoreState {
  const prefs = readSharedPrefs();
  const { weekdayTime, weekdayDurationMin, weekendTime, weekendDurationMin } =
    track.schedule.defaultSession;
  return {
    version: 1,
    settings: {
      startDate: track.defaultStartDate,
      theme: prefs.theme,
      lang: prefs.lang,
      weekdayTime,
      weekdayDurationMin,
      weekendTime,
      weekendDurationMin,
      skippedDates: [],
    },
    progress: {},
    activityLog: {},
    bookmarkedResourceIds: [...track.defaultBookmarks],
    completedCsWeeks: [],
    completedTheoryWeeks: [],
    completedFoundationIds: [],
  };
}

function loadInitialState(track: TrackRuntime): CourseStoreState {
  const defaults = createDefaultState(track);
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(track.storageKey);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CourseStoreState>;
    const prefs = readSharedPrefs();
    const reviewIntervals = sanitizeReviewOverride(parsed.settings?.reviewIntervals);
    const validFoundationIds = new Set(track.foundations.map((f) => f.id));
    const settings: CourseSettings = {
      ...defaults.settings,
      ...(parsed.settings ?? {}),
      theme: prefs.theme,
      lang: prefs.lang,
      skippedDates: Array.isArray(parsed.settings?.skippedDates)
        ? parsed.settings.skippedDates.filter(isValidISODate)
        : [],
    };
    if (reviewIntervals) {
      settings.reviewIntervals = reviewIntervals;
    } else {
      delete settings.reviewIntervals;
    }
    const progress =
      parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {};
    const activityLog =
      sanitizeActivityLog(parsed.activityLog) ?? deriveActivityLogFromProgress(progress);
    return {
      version: 1,
      settings,
      progress,
      activityLog,
      bookmarkedResourceIds: Array.isArray(parsed.bookmarkedResourceIds)
        ? parsed.bookmarkedResourceIds
        : defaults.bookmarkedResourceIds,
      completedCsWeeks: Array.isArray(parsed.completedCsWeeks)
        ? parsed.completedCsWeeks.filter(
            (w): w is number => typeof w === 'number' && w >= 1 && w <= track.totalWeeks,
          )
        : [],
      completedTheoryWeeks: Array.isArray(parsed.completedTheoryWeeks)
        ? parsed.completedTheoryWeeks.filter(
            (w): w is number => typeof w === 'number' && w >= 1 && w <= track.totalWeeks,
          )
        : [],
      completedFoundationIds: Array.isArray(parsed.completedFoundationIds)
        ? Array.from(
            new Set(
              parsed.completedFoundationIds.filter(
                (id): id is string => typeof id === 'string' && validFoundationIds.has(id),
              ),
            ),
          )
        : [],
    };
  } catch {
    return defaults;
  }
}

export function useCourseStore(track: TrackRuntime = DSA_TRACK) {
  const [state, setState] = useState<CourseStoreState>(() => loadInitialState(track));
  const todayISO = useMemo(() => getTodayISO(), []);
  const lang: Language = state.settings.lang ?? 'vi';

  useEffect(() => {
    try {
      window.localStorage.setItem(track.storageKey, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state, track.storageKey]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark');
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeMeta) {
      const bgToken = getComputedStyle(document.documentElement)
        .getPropertyValue('--background')
        .trim();
      if (bgToken) {
        themeMeta.content = `hsl(${bgToken})`;
      }
    }
  }, [state.settings.theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = track.documentTitle[lang];
  }, [lang, track]);

  const schedule = useMemo(
    () =>
      generateSchedule(
        state.settings.startDate,
        state.settings.skippedDates,
        track.totalDays,
        lang,
        track,
      ),
    [state.settings.startDate, state.settings.skippedDates, lang, track],
  );

  const reviewPolicy = useMemo(
    () => resolveReviewPolicy(state.settings.reviewIntervals, track.schedule.reviewIntervals),
    [track.schedule.reviewIntervals, state.settings.reviewIntervals],
  );

  const reviewBuckets = useMemo(
    () => getReviewBuckets(track.items, state.progress, todayISO, reviewPolicy.reviewDayOfWeek),
    [track.items, state.progress, todayISO, reviewPolicy.reviewDayOfWeek],
  );

  const activityLog = useMemo(
    () => state.activityLog ?? deriveActivityLogFromProgress(state.progress),
    [state.activityLog, state.progress],
  );

  const stats = useMemo(() => {
    let green = 0;
    let yellow = 0;
    let red = 0;
    let totalSeconds = 0;
    for (const p of track.items) {
      const prog = state.progress[p.id];
      if (!prog) continue;
      if (prog.rating === 'green') green++;
      else if (prog.rating === 'yellow') yellow++;
      else if (prog.rating === 'red') red++;
      totalSeconds += prog.secondsLogged ?? 0;
    }
    return {
      total: track.items.length,
      attempted: green + yellow + red,
      green,
      yellow,
      red,
      totalMinutes: Math.round(totalSeconds / 60),
      dueCount: reviewBuckets.overdue.length + reviewBuckets.dueToday.length,
      theoryDone: state.completedTheoryWeeks.length,
      theoryTotal: track.totalWeeks,
    };
  }, [track.items, track.totalWeeks, state.progress, state.completedTheoryWeeks.length, reviewBuckets]);

  const setStartDate = useCallback((dateISO: string) => {
    if (!isValidISODate(dateISO)) return;
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, startDate: dateISO },
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => {
      const nextLang: Language = prev.settings.lang ?? 'vi';
      writeSharedPrefs({ theme, lang: nextLang });
      return {
        ...prev,
        settings: { ...prev.settings, theme },
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const nextTheme: ThemeMode = prev.settings.theme === 'dark' ? 'light' : 'dark';
      const nextLang: Language = prev.settings.lang ?? 'vi';
      writeSharedPrefs({ theme: nextTheme, lang: nextLang });
      return {
        ...prev,
        settings: { ...prev.settings, theme: nextTheme },
      };
    });
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setState((prev) => {
      writeSharedPrefs({ theme: prev.settings.theme, lang: nextLang });
      return {
        ...prev,
        settings: { ...prev.settings, lang: nextLang },
      };
    });
  }, []);

  const toggleLang = useCallback(() => {
    setState((prev) => {
      const nextLang: Language = prev.settings.lang === 'en' ? 'vi' : 'en';
      writeSharedPrefs({ theme: prev.settings.theme, lang: nextLang });
      return {
        ...prev,
        settings: { ...prev.settings, lang: nextLang },
      };
    });
  }, []);

  const updateStudyTimes = useCallback((patch: Partial<CourseSettings>) => {
    setState((prev) => {
      const nextSettings = { ...prev.settings, ...patch };
      if (patch.theme !== undefined || patch.lang !== undefined) {
        writeSharedPrefs({
          theme: nextSettings.theme,
          lang: nextSettings.lang ?? 'vi',
        });
      }
      return {
        ...prev,
        settings: nextSettings,
      };
    });
  }, []);

  const toggleSkipDate = useCallback((dateISO: string) => {
    if (!isValidISODate(dateISO)) return;
    setState((prev) => {
      const exists = prev.settings.skippedDates.includes(dateISO);
      const skippedDates = exists
        ? prev.settings.skippedDates.filter((d) => d !== dateISO)
        : [...prev.settings.skippedDates, dateISO].sort();
      return {
        ...prev,
        settings: { ...prev.settings, skippedDates },
      };
    });
  }, []);

  const skipDateAndShift = useCallback((dateISO: string) => {
    if (!isValidISODate(dateISO)) return false;
    let added = false;
    setState((prev) => {
      if (prev.settings.skippedDates.includes(dateISO)) return prev;
      added = true;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          skippedDates: [...prev.settings.skippedDates, dateISO].sort(),
        },
      };
    });
    return added;
  }, []);

  const applyHolidayPreset = useCallback((presetId: string) => {
    const preset = HOLIDAY_PRESETS.find((h) => h.id === presetId);
    if (!preset) return;
    setState((prev) => {
      const allIncluded = preset.dates.every((d) => prev.settings.skippedDates.includes(d));
      const skippedDates = allIncluded
        ? prev.settings.skippedDates.filter((d) => !preset.dates.includes(d))
        : Array.from(new Set([...prev.settings.skippedDates, ...preset.dates])).sort();
      return {
        ...prev,
        settings: { ...prev.settings, skippedDates },
      };
    });
  }, []);

  const rateProblem = useCallback(
    (problemId: string, rating: MasteryRating) => {
      setState((prev) => {
        const updated = applyRating(prev.progress[problemId], rating, todayISO, reviewPolicy);
        const nextActivityLog =
          rating !== 'none'
            ? recordActivity(prev.activityLog, todayISO, 1)
            : (prev.activityLog ?? {});
        return {
          ...prev,
          progress: { ...prev.progress, [problemId]: updated },
          activityLog: nextActivityLog,
        };
      });
    },
    [todayISO, reviewPolicy],
  );

  const updateProblemNotes = useCallback(
    (problemId: string, patch: { patternTrigger?: string; notes?: string }) => {
      setState((prev) => {
        const existing = prev.progress[problemId] ?? createEmptyProgress();
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [problemId]: { ...existing, ...patch },
          },
        };
      });
    },
    [],
  );

  const toggleEdgeCase = useCallback((problemId: string, index: number) => {
    setState((prev) => {
      const existing = prev.progress[problemId] ?? createEmptyProgress();
      const set = new Set(existing.checkedEdgeCases);
      if (set.has(index)) set.delete(index);
      else set.add(index);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [problemId]: { ...existing, checkedEdgeCases: Array.from(set).sort((a, b) => a - b) },
        },
      };
    });
  }, []);

  const logTimerSeconds = useCallback((problemId: string, seconds: number) => {
    if (seconds <= 0) return;
    setState((prev) => {
      const existing = prev.progress[problemId] ?? createEmptyProgress();
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [problemId]: { ...existing, secondsLogged: (existing.secondsLogged ?? 0) + seconds },
        },
      };
    });
  }, []);

  const toggleBookmark = useCallback((resourceId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedResourceIds.includes(resourceId);
      return {
        ...prev,
        bookmarkedResourceIds: exists
          ? prev.bookmarkedResourceIds.filter((id) => id !== resourceId)
          : [...prev.bookmarkedResourceIds, resourceId],
      };
    });
  }, []);

  const toggleCoreCsWeek = useCallback(
    (week: number) => {
      setState((prev) => {
        const exists = prev.completedCsWeeks.includes(week);
        return {
          ...prev,
          completedCsWeeks: exists
            ? prev.completedCsWeeks.filter((w) => w !== week)
            : [...prev.completedCsWeeks, week].sort((a, b) => a - b),
          activityLog: exists
            ? (prev.activityLog ?? {})
            : recordActivity(prev.activityLog, todayISO, 1),
        };
      });
    },
    [todayISO],
  );

  const toggleTheoryWeek = useCallback(
    (week: number) => {
      if (week < 1 || week > track.totalWeeks) return;
      setState((prev) => {
        const exists = prev.completedTheoryWeeks.includes(week);
        return {
          ...prev,
          completedTheoryWeeks: exists
            ? prev.completedTheoryWeeks.filter((w) => w !== week)
            : [...prev.completedTheoryWeeks, week].sort((a, b) => a - b),
          activityLog: exists
            ? (prev.activityLog ?? {})
            : recordActivity(prev.activityLog, todayISO, 1),
        };
      });
    },
    [track.totalWeeks, todayISO],
  );

  const markTheoryWeekDone = useCallback(
    (week: number) => {
      if (week < 1 || week > track.totalWeeks) return;
      setState((prev) => {
        if (prev.completedTheoryWeeks.includes(week)) return prev;
        return {
          ...prev,
          completedTheoryWeeks: [...prev.completedTheoryWeeks, week].sort((a, b) => a - b),
          activityLog: recordActivity(prev.activityLog, todayISO, 1),
        };
      });
    },
    [track.totalWeeks, todayISO],
  );

  const toggleFoundationTopic = useCallback(
    (topicId: string) => {
      if (!track.foundations.some((f) => f.id === topicId)) return;
      setState((prev) => {
        const current = prev.completedFoundationIds ?? [];
        const exists = current.includes(topicId);
        return {
          ...prev,
          completedFoundationIds: exists
            ? current.filter((id) => id !== topicId)
            : [...current, topicId],
          activityLog: exists
            ? (prev.activityLog ?? {})
            : recordActivity(prev.activityLog, todayISO, 1),
        };
      });
    },
    [track.foundations, todayISO],
  );

  const markAllFoundationsDone = useCallback(() => {
    const allIds = track.foundations.map((f) => f.id);
    setState((prev) => {
      const currentSet = new Set(prev.completedFoundationIds ?? []);
      const newlyDone = allIds.filter((id) => !currentSet.has(id)).length;
      if (newlyDone === 0) return prev;
      return {
        ...prev,
        completedFoundationIds: allIds,
        activityLog: recordActivity(prev.activityLog, todayISO, newlyDone),
      };
    });
  }, [track.foundations, todayISO]);

  const importState = useCallback((newState: CourseStoreState) => {
    writeSharedPrefs({
      theme: newState.settings.theme,
      lang: newState.settings.lang ?? 'vi',
    });
    const nextActivityLog =
      sanitizeActivityLog(newState.activityLog) ??
      deriveActivityLogFromProgress(newState.progress);
    setState({ ...newState, activityLog: nextActivityLog });
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(createDefaultState(track));
  }, [track]);

  return {
    state,
    lang,
    todayISO,
    schedule,
    reviewBuckets,
    activityLog,
    stats,
    setStartDate,
    setTheme,
    toggleTheme,
    setLang,
    toggleLang,
    updateStudyTimes,
    toggleSkipDate,
    skipDateAndShift,
    applyHolidayPreset,
    rateProblem,
    updateProblemNotes,
    toggleEdgeCase,
    logTimerSeconds,
    toggleBookmark,
    toggleCoreCsWeek,
    toggleTheoryWeek,
    markTheoryWeekDone,
    toggleFoundationTopic,
    markAllFoundationsDone,
    importState,
    resetAllProgress,
  };
}
