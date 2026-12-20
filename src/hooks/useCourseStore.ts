import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_PROBLEMS, TOTAL_COURSE_DAYS } from '@/data/curriculum';
import { CourseSettings, CourseStoreState, Language, MasteryRating, ThemeMode } from '@/data/types';
import { getTodayISO, isValidISODate } from '@/lib/dateUtils';
import { DEFAULT_START_DATE, HOLIDAY_PRESETS, generateSchedule } from '@/lib/scheduler';
import { applyRating, createEmptyProgress, getReviewBuckets } from '@/lib/spacedRepetition';

export const STORAGE_KEY = 'cadence_dsa_v1';

export function createDefaultState(): CourseStoreState {
  return {
    version: 1,
    settings: {
      startDate: DEFAULT_START_DATE,
      theme: 'dark',
      lang: 'vi',
      weekdayTime: '20:00',
      weekdayDurationMin: 60,
      weekendTime: '09:00',
      weekendDurationMin: 150,
      skippedDates: [],
    },
    progress: {},
    bookmarkedResourceIds: ['neetcode-roadmap', 'py-collections', 'py-time-complexity', 'tih-coding'],
    completedCsWeeks: [],
    completedTheoryWeeks: [],
  };
}

function loadInitialState(): CourseStoreState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<CourseStoreState>;
    const defaults = createDefaultState();
    return {
      version: 1,
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
        lang: parsed.settings?.lang === 'en' ? 'en' : 'vi',
        skippedDates: Array.isArray(parsed.settings?.skippedDates)
          ? parsed.settings.skippedDates.filter(isValidISODate)
          : [],
      },
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      bookmarkedResourceIds: Array.isArray(parsed.bookmarkedResourceIds)
        ? parsed.bookmarkedResourceIds
        : defaults.bookmarkedResourceIds,
      completedCsWeeks: Array.isArray(parsed.completedCsWeeks) ? parsed.completedCsWeeks : [],
      completedTheoryWeeks: Array.isArray(parsed.completedTheoryWeeks)
        ? parsed.completedTheoryWeeks.filter((w): w is number => typeof w === 'number' && w >= 1 && w <= 12)
        : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function useCourseStore() {
  const [state, setState] = useState<CourseStoreState>(loadInitialState);
  const todayISO = useMemo(() => getTodayISO(), []);
  const lang: Language = state.settings.lang ?? 'vi';

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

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
    document.title =
      lang === 'vi'
        ? 'Cadence DSA — Lộ trình 12 Tuần Phỏng vấn Python'
        : 'Cadence DSA — 12-Week Python Interview Workbench';
  }, [lang]);

  const schedule = useMemo(
    () =>
      generateSchedule(state.settings.startDate, state.settings.skippedDates, TOTAL_COURSE_DAYS, lang),
    [state.settings.startDate, state.settings.skippedDates, lang],
  );

  const reviewBuckets = useMemo(
    () => getReviewBuckets(ALL_PROBLEMS, state.progress, todayISO),
    [state.progress, todayISO],
  );

  const stats = useMemo(() => {
    let green = 0;
    let yellow = 0;
    let red = 0;
    let totalSeconds = 0;
    for (const p of ALL_PROBLEMS) {
      const prog = state.progress[p.id];
      if (!prog) continue;
      if (prog.rating === 'green') green++;
      else if (prog.rating === 'yellow') yellow++;
      else if (prog.rating === 'red') red++;
      totalSeconds += prog.secondsLogged ?? 0;
    }
    return {
      total: ALL_PROBLEMS.length,
      attempted: green + yellow + red,
      green,
      yellow,
      red,
      totalMinutes: Math.round(totalSeconds / 60),
      dueCount: reviewBuckets.overdue.length + reviewBuckets.dueToday.length,
      theoryDone: state.completedTheoryWeeks.length,
      theoryTotal: 12,
    };
  }, [state.progress, state.completedTheoryWeeks.length, reviewBuckets]);

  const setStartDate = useCallback((dateISO: string) => {
    if (!isValidISODate(dateISO)) return;
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, startDate: dateISO },
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme: prev.settings.theme === 'dark' ? 'light' : 'dark' },
    }));
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, lang: nextLang },
    }));
  }, []);

  const toggleLang = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, lang: prev.settings.lang === 'en' ? 'vi' : 'en' },
    }));
  }, []);

  const updateStudyTimes = useCallback((patch: Partial<CourseSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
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
        const updated = applyRating(prev.progress[problemId], rating, todayISO);
        return {
          ...prev,
          progress: { ...prev.progress, [problemId]: updated },
        };
      });
    },
    [todayISO],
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

  const toggleCoreCsWeek = useCallback((week: number) => {
    setState((prev) => {
      const exists = prev.completedCsWeeks.includes(week);
      return {
        ...prev,
        completedCsWeeks: exists
          ? prev.completedCsWeeks.filter((w) => w !== week)
          : [...prev.completedCsWeeks, week].sort((a, b) => a - b),
      };
    });
  }, []);

  const toggleTheoryWeek = useCallback((week: number) => {
    if (week < 1 || week > 12) return;
    setState((prev) => {
      const exists = prev.completedTheoryWeeks.includes(week);
      return {
        ...prev,
        completedTheoryWeeks: exists
          ? prev.completedTheoryWeeks.filter((w) => w !== week)
          : [...prev.completedTheoryWeeks, week].sort((a, b) => a - b),
      };
    });
  }, []);

  const markTheoryWeekDone = useCallback((week: number) => {
    if (week < 1 || week > 12) return;
    setState((prev) => {
      if (prev.completedTheoryWeeks.includes(week)) return prev;
      return {
        ...prev,
        completedTheoryWeeks: [...prev.completedTheoryWeeks, week].sort((a, b) => a - b),
      };
    });
  }, []);

  const importState = useCallback((newState: CourseStoreState) => {
    setState(newState);
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(createDefaultState());
  }, []);

  return {
    state,
    lang,
    todayISO,
    schedule,
    reviewBuckets,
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
    importState,
    resetAllProgress,
  };
}
