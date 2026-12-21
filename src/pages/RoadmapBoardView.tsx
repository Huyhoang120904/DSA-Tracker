import * as React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Language, ProblemProgress, StudyItem, TrackId } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import {
  BreakdownDimension,
  RingMetricMode,
  RoadmapBoardFilter,
  buildRoadmapBoardSummary,
  hasActiveBoardFilter,
  pickRandomUnsolvedItem,
} from '@/lib/roadmapBoard';
import { SkippedDayPolicy } from '@/lib/streaks';
import { cn } from '@/lib/utils';
import { useTrack } from '@/tracks/TrackContext';
import { RoadmapBoardCanvas } from '@/components/roadmap/RoadmapBoardCanvas';
import { RoadmapNodeDrawer } from '@/components/roadmap/RoadmapNodeDrawer';
import {
  RoadmapHelpDialog,
  RoadmapSettingsDialog,
} from '@/components/roadmap/RoadmapBoardModals';
import { RoadmapStatsCard } from '@/components/roadmap/RoadmapStatsCard';
import { RoadmapActivityCard } from '@/components/roadmap/RoadmapActivityCard';

const BOARD_PREFS_STORAGE_KEY = 'cadence.roadmapBoard.prefs.v1';

interface BoardPreferences {
  ringMode: RingMetricMode;
  streakPolicy: SkippedDayPolicy;
  showLabels: boolean;
}

const DEFAULT_BOARD_PREFS: BoardPreferences = {
  ringMode: 'mastered',
  streakPolicy: 'preserve',
  showLabels: true,
};

function readBoardPrefs(): BoardPreferences {
  if (typeof window === 'undefined') return DEFAULT_BOARD_PREFS;
  try {
    const raw = window.localStorage.getItem(BOARD_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_BOARD_PREFS;
    const parsed = JSON.parse(raw) as Partial<BoardPreferences> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_BOARD_PREFS;
    return {
      ringMode: parsed.ringMode === 'attempted' ? 'attempted' : 'mastered',
      streakPolicy: parsed.streakPolicy === 'strict' ? 'strict' : 'preserve',
      showLabels: typeof parsed.showLabels === 'boolean' ? parsed.showLabels : true,
    };
  } catch {
    return DEFAULT_BOARD_PREFS;
  }
}

function writeBoardPrefs(prefs: BoardPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOARD_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export interface RoadmapBoardViewProps {
  progress: Readonly<Record<string, ProblemProgress>>;
  completedTheoryWeeks: readonly number[];
  activityLog: Readonly<Record<string, number>>;
  skippedDates?: readonly string[] | ReadonlySet<string>;
  todayISO: string;
  lang: Language;
  activeTrackId?: TrackId;
  onSwitchTrack: (id: TrackId) => void;
  onOpenInToday: (item: StudyItem) => void;
  onOpenWeekTheory?: (week: number) => void;
  onStartWeekPractice?: (week: number) => void;
  onNotify?: (message: string, tone?: 'default' | 'success' | 'warning' | 'error') => void;
  className?: string;
}

export function RoadmapBoardView({
  progress,
  completedTheoryWeeks,
  activityLog,
  skippedDates,
  todayISO,
  lang,
  activeTrackId,
  onSwitchTrack,
  onOpenInToday,
  onOpenWeekTheory,
  onStartWeekPractice,
  onNotify,
  className,
}: RoadmapBoardViewProps) {
  const track = useTrack();
  const resolvedTrackId = activeTrackId ?? track.id;
  const copy = getCopy(lang);
  const rb = copy.roadmapBoard;

  const [prefs, setPrefs] = React.useState<BoardPreferences>(readBoardPrefs);
  const [selectedWeek, setSelectedWeek] = React.useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [highlightedWeek, setHighlightedWeek] = React.useState<number | null>(null);
  const [highlightedItemId, setHighlightedItemId] = React.useState<string | null>(null);
  const [focusRequestToken, setFocusRequestToken] = React.useState(0);
  const [activeBreakdownKey, setActiveBreakdownKey] = React.useState<string | null>(null);
  const [activeBreakdownDimension, setActiveBreakdownDimension] =
    React.useState<BreakdownDimension | null>(null);
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    writeBoardPrefs(prefs);
  }, [prefs]);

  // Reset ephemeral selection & filters whenever the active track changes so stale node IDs never linger.
  React.useEffect(() => {
    setSelectedWeek(null);
    setDrawerOpen(false);
    setHighlightedWeek(null);
    setHighlightedItemId(null);
    setActiveBreakdownKey(null);
    setActiveBreakdownDimension(null);
    setStatusMessage(null);
  }, [track.id]);

  const breakdownLabels = React.useMemo<Record<string, string>>(
    () => ({
      ...rb.stats.breakdownLabels.difficulty,
      ...rb.stats.breakdownLabels.exerciseType,
      other: rb.stats.breakdownLabels.fallbackOther,
    }),
    [rb.stats.breakdownLabels],
  );

  const summary = React.useMemo(
    () =>
      buildRoadmapBoardSummary(
        track,
        progress,
        completedTheoryWeeks,
        lang,
        breakdownLabels,
      ),
    [track, progress, completedTheoryWeeks, lang, breakdownLabels],
  );

  const filter = React.useMemo<RoadmapBoardFilter | null>(() => {
    if (!activeBreakdownKey) return null;
    return {
      breakdownKey: activeBreakdownKey,
      breakdownDimension: activeBreakdownDimension ?? summary.breakdown.dimension,
    };
  }, [activeBreakdownKey, activeBreakdownDimension, summary.breakdown.dimension]);

  const hasActiveFilters = hasActiveBoardFilter(filter);

  const activeFilterLabel = React.useMemo(() => {
    if (!activeBreakdownKey) return null;
    const row = summary.breakdown.rows.find((r) => r.key === activeBreakdownKey);
    return row?.label ?? activeBreakdownKey;
  }, [activeBreakdownKey, summary.breakdown.rows]);

  const selectedNode = React.useMemo(
    () =>
      selectedWeek !== null
        ? (summary.nodes.find((n) => n.week === selectedWeek) ?? null)
        : null,
    [summary.nodes, selectedWeek],
  );

  const handleSelectNode = React.useCallback((week: number) => {
    setSelectedWeek(week);
    setHighlightedWeek(null);
    setHighlightedItemId(null);
    setStatusMessage(null);
    setDrawerOpen(true);
  }, []);

  const handleNavigateNode = React.useCallback((week: number) => {
    setSelectedWeek(week);
    setHighlightedWeek(week);
    setHighlightedItemId(null);
    setStatusMessage(null);
    setFocusRequestToken((t) => t + 1);
    setDrawerOpen(true);
  }, []);

  const handleClearSelection = React.useCallback(() => {
    setDrawerOpen(false);
    setSelectedWeek(null);
    setHighlightedWeek(null);
    setHighlightedItemId(null);
  }, []);

  const handleToggleBreakdownKey = React.useCallback(
    (key: string, dimension: BreakdownDimension) => {
      setStatusMessage(null);
      setHighlightedItemId(null);
      setActiveBreakdownKey((prevKey) => {
        if (prevKey === key && activeBreakdownDimension === dimension) {
          setActiveBreakdownDimension(null);
          return null;
        }
        setActiveBreakdownDimension(dimension);
        return key;
      });
    },
    [activeBreakdownDimension],
  );

  const handleResetFilters = React.useCallback(() => {
    setActiveBreakdownKey(null);
    setActiveBreakdownDimension(null);
    setHighlightedWeek(null);
    setHighlightedItemId(null);
    setStatusMessage(null);
  }, []);

  const handlePickRandom = React.useCallback(() => {
    const picked = pickRandomUnsolvedItem(track.items, progress, {
      filter,
      dimension: summary.breakdown.dimension,
    });
    if (!picked) {
      setStatusMessage(rb.actions.allSolvedToast);
      onNotify?.(rb.actions.allSolvedToast, 'success');
      return;
    }
    setStatusMessage(null);
    setHighlightedItemId(picked.id);
    setHighlightedWeek(picked.week);
    setSelectedWeek(picked.week);
    setFocusRequestToken((t) => t + 1);
    setDrawerOpen(true);
  }, [track.items, progress, filter, summary.breakdown.dimension, rb.actions.allSolvedToast, onNotify]);

  const handleSwitchTrack = React.useCallback(
    (nextId: TrackId) => {
      if (nextId === resolvedTrackId) return;
      setSelectedWeek(null);
      setDrawerOpen(false);
      setHighlightedWeek(null);
      setHighlightedItemId(null);
      setActiveBreakdownKey(null);
      setActiveBreakdownDimension(null);
      setStatusMessage(null);
      onSwitchTrack(nextId);
    },
    [resolvedTrackId, onSwitchTrack],
  );

  const handleOpenInToday = React.useCallback(
    (item: StudyItem) => {
      setDrawerOpen(false);
      onOpenInToday(item);
    },
    [onOpenInToday],
  );

  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-5 lg:-my-3 lg:h-[calc(100dvh-var(--header-height)-1.5rem)] lg:gap-3 lg:overflow-hidden',
        className,
      )}
    >
      <div className="flex shrink-0 flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-3">
        <h1 className="shrink-0 text-xl font-semibold tracking-tight text-foreground lg:text-lg">
          {rb.pageTitle}
        </h1>
        <p className="min-w-0 text-sm text-muted-foreground lg:truncate lg:text-xs">
          {rb.pageSubtitle}
        </p>
      </div>

      {statusMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="flex shrink-0 items-center justify-between gap-3 rounded-lg border border-status-green/35 bg-status-green-soft px-4 py-2.5 text-sm text-status-green-text"
        >
          <span className="flex min-w-0 items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label={rb.drawer.close}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-status-green-text transition-colors hover:bg-background/30 focus-ring max-lg:h-11 max-lg:w-11"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div className="grid min-w-0 items-start gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_328px] lg:items-stretch lg:gap-3 xl:grid-cols-[minmax(0,1fr)_356px]">
        <RoadmapBoardCanvas
          summary={summary}
          progress={progress}
          selectedWeek={selectedWeek}
          highlightedWeek={highlightedWeek}
          focusRequestToken={focusRequestToken}
          filter={filter}
          breakdownDimension={summary.breakdown.dimension}
          activeFilterLabel={activeFilterLabel}
          showLabels={prefs.showLabels}
          lang={lang}
          onSelectNode={handleSelectNode}
          onClearSelection={handleClearSelection}
          onResetFilters={handleResetFilters}
          className="lg:h-full lg:min-h-0"
        />

        <aside className="flex min-w-0 flex-col gap-5 lg:h-full lg:min-h-0 lg:gap-2.5 lg:overflow-y-auto">
          <RoadmapStatsCard
            ringMastered={summary.ringMastered}
            ringAttempted={summary.ringAttempted}
            ringMode={prefs.ringMode}
            onRingModeChange={(ringMode) => setPrefs((p) => ({ ...p, ringMode }))}
            breakdown={summary.breakdown}
            activeBreakdownKey={activeBreakdownKey}
            onToggleBreakdownKey={handleToggleBreakdownKey}
            activeTrackId={resolvedTrackId}
            onSwitchTrack={handleSwitchTrack}
            hasActiveFilters={hasActiveFilters}
            onPickRandom={handlePickRandom}
            onResetFilters={handleResetFilters}
            onOpenHelp={() => setHelpOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            lang={lang}
          />

          <RoadmapActivityCard
            activityLog={activityLog}
            skippedDates={skippedDates}
            todayISO={todayISO}
            policy={prefs.streakPolicy}
            lang={lang}
          />
        </aside>
      </div>

      <RoadmapNodeDrawer
        open={drawerOpen && selectedNode !== null}
        onOpenChange={(open) => {
          setDrawerOpen(open);
          if (!open) {
            setHighlightedItemId(null);
          }
        }}
        node={selectedNode}
        allNodes={summary.nodes}
        progress={progress}
        filter={filter}
        breakdownDimension={summary.breakdown.dimension}
        activeFilterLabel={activeFilterLabel}
        highlightedItemId={highlightedItemId}
        lang={lang}
        onNavigateNode={handleNavigateNode}
        onOpenInToday={handleOpenInToday}
        onResetFilters={handleResetFilters}
        onOpenWeekTheory={
          onOpenWeekTheory
            ? (week) => {
                setDrawerOpen(false);
                onOpenWeekTheory(week);
              }
            : undefined
        }
        onStartWeekPractice={
          onStartWeekPractice
            ? (week) => {
                setDrawerOpen(false);
                onStartWeekPractice(week);
              }
            : undefined
        }
      />

      <RoadmapHelpDialog
        open={helpOpen}
        onOpenChange={setHelpOpen}
        lang={lang}
        streakPolicy={prefs.streakPolicy}
      />

      <RoadmapSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        lang={lang}
        ringMode={prefs.ringMode}
        onRingModeChange={(ringMode) => setPrefs((p) => ({ ...p, ringMode }))}
        streakPolicy={prefs.streakPolicy}
        onStreakPolicyChange={(streakPolicy) => setPrefs((p) => ({ ...p, streakPolicy }))}
        showLabels={prefs.showLabels}
        onShowLabelsChange={(showLabels) => setPrefs((p) => ({ ...p, showLabels }))}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}
