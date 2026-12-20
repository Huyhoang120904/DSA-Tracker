import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  Flame,
  LayoutDashboard,
  Map as MapIcon,
  RotateCcw,
  User,
} from 'lucide-react';
import { Language, RouteKey, TrackId } from '@/data/types';
import { getTrackCopy } from '@/lib/i18n';
import { DURATION, EASE_OUT_EXPO } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export interface HeaderProfileStats {
  total: number;
  attempted: number;
  green: number;
  yellow: number;
  red: number;
  dueCount: number;
  theoryDone: number;
  theoryTotal: number;
}

export interface HeaderProfileStreak {
  current: number;
  best: number;
  activeToday: boolean;
}

export interface HeaderProfileCardProps {
  stats: HeaderProfileStats;
  streak?: HeaderProfileStreak;
  activeTrackId: TrackId;
  lang: Language;
  onNavigate: (route: RouteKey) => void;
  className?: string;
}

const PROFILE_COPY = {
  vi: {
    triggerAria: (green: number, total: number, streak: number) =>
      `Thống kê học tập: ${green}/${total} thành thạo, chuỗi ${streak} ngày`,
    dialogLabel: 'Thẻ thống kê học viên',
    learnerName: 'Học viên Cadence',
    activeToday: 'Đã học hôm nay',
    mastered: 'Thành thạo',
    attempted: 'Đã làm',
    currentStreak: 'Chuỗi hiện tại',
    bestStreak: 'Kỷ lục chuỗi',
    masteryMix: 'Tỉ lệ thành thạo',
    green: 'Xanh',
    yellow: 'Vàng',
    red: 'Đỏ',
    theory: 'Lý thuyết',
    dueReview: 'Cần ôn tập',
    daysUnit: (_n: number) => 'ngày',
    openDashboard: 'Tiến độ',
    openRoadmap: 'Lộ trình',
  },
  en: {
    triggerAria: (green: number, total: number, streak: number) =>
      `Study stats: ${green}/${total} mastered, ${streak}-day streak`,
    dialogLabel: 'Learner stats card',
    learnerName: 'Cadence Learner',
    activeToday: 'Active today',
    mastered: 'Mastered',
    attempted: 'Attempted',
    currentStreak: 'Current streak',
    bestStreak: 'Best streak',
    masteryMix: 'Mastery mix',
    green: 'Green',
    yellow: 'Yellow',
    red: 'Red',
    theory: 'Theory',
    dueReview: 'Due for review',
    daysUnit: (n: number) => (n === 1 ? 'day' : 'days'),
    openDashboard: 'Dashboard',
    openRoadmap: 'Roadmap',
  },
} as const;

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export function HeaderProfileCard({
  stats,
  streak,
  activeTrackId,
  lang,
  onNavigate,
  className,
}: HeaderProfileCardProps) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const dialogId = React.useId();
  const headingId = React.useId();
  const prefersReduced = useReducedMotion();

  const text = PROFILE_COPY[lang];
  const trackCopy = getTrackCopy(activeTrackId, lang);

  const currentStreak = streak?.current ?? 0;
  const bestStreak = streak?.best ?? 0;
  const activeToday = streak?.activeToday ?? false;

  const masteredPct = pct(stats.green, stats.total);
  const attemptedPct = pct(stats.attempted, stats.total);
  const gWidth = stats.total > 0 ? (stats.green / stats.total) * 100 : 0;
  const yWidth = stats.total > 0 ? (stats.yellow / stats.total) * 100 : 0;
  const rWidth = stats.total > 0 ? (stats.red / stats.total) * 100 : 0;

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && containerRef.current && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleNavigate = (route: RouteKey) => {
    setOpen(false);
    onNavigate(route);
  };

  return (
    <div ref={containerRef} className={cn('relative flex shrink-0 items-center', className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? dialogId : undefined}
        aria-label={text.triggerAria(stats.green, stats.total, currentStreak)}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'inline-flex h-9 max-w-full items-center gap-1.5 rounded-full border border-border bg-surface-elevated/60 px-1.5 text-xs text-foreground transition-colors hover:border-border-strong hover:bg-surface-elevated focus-ring sm:gap-2 sm:px-2.5',
          open && 'border-primary/50 bg-primary-soft/50',
        )}
      >
        <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary-soft text-primary">
          <User className="h-3.5 w-3.5" aria-hidden="true" />
          {activeToday ? (
            <span
              className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-status-green ring-1 ring-surface"
              aria-hidden="true"
            />
          ) : null}
        </span>

        <span className="hidden items-center gap-1.5 font-mono tabular-nums md:inline-flex">
          <span className="font-semibold text-foreground">
            {`${stats.green}/${stats.total}`}
          </span>
          <span className="hidden text-muted-foreground xl:inline">{`${masteredPct}%`}</span>
        </span>

        <span
          className="inline-flex items-center gap-0.5 font-mono text-[11px] tabular-nums sm:text-xs"
          aria-hidden="true"
        >
          <Flame
            className={cn(
              'h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5',
              currentStreak > 0 ? 'text-status-yellow' : 'text-muted-foreground',
            )}
          />
          <span className={cn(currentStreak > 0 ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
            {`${currentStreak}d`}
          </span>
        </span>

        <ChevronDown
          className={cn(
            'hidden h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-fast md:block',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={dialogId}
            role="dialog"
            aria-labelledby={headingId}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: prefersReduced ? 0 : DURATION.fast, ease: EASE_OUT_EXPO }}
            className="fixed right-3 top-[calc(var(--header-height)+0.5rem)] z-50 w-[min(320px,calc(100vw-1.5rem))] rounded-lg border border-border-strong bg-surface p-4 text-foreground shadow-lg sm:absolute sm:right-0 sm:top-full sm:mt-2"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary-soft text-primary">
                  <User className="h-4 w-4" aria-hidden="true" />
                  {activeToday ? (
                    <span
                      className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-status-green ring-2 ring-surface"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
                <div className="min-w-0">
                  <h2 id={headingId} className="truncate text-sm font-semibold text-foreground">
                    {text.learnerName}
                  </h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <Badge variant="primary" className="text-[10px]">
                      {trackCopy.shortLabel}
                    </Badge>
                    {activeToday ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-status-green-text">
                        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {text.activeToday}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            {/* 4-tile KPI Grid */}
            <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
              <div className="rounded-md border border-border bg-background/60 px-2.5 py-2">
                <div className="text-[11px] text-muted-foreground">{text.mastered}</div>
                <div className="mt-0.5 flex items-baseline justify-between gap-1 font-mono tabular-nums">
                  <span className="text-sm font-bold text-status-green-text">
                    {stats.green}/{stats.total}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{masteredPct}%</span>
                </div>
              </div>

              <div className="rounded-md border border-border bg-background/60 px-2.5 py-2">
                <div className="text-[11px] text-muted-foreground">{text.attempted}</div>
                <div className="mt-0.5 flex items-baseline justify-between gap-1 font-mono tabular-nums">
                  <span className="text-sm font-bold text-foreground">
                    {stats.attempted}/{stats.total}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{attemptedPct}%</span>
                </div>
              </div>

              <div className="rounded-md border border-border bg-background/60 px-2.5 py-2">
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Flame
                    className={cn(
                      'h-3 w-3 shrink-0',
                      currentStreak > 0 ? 'text-status-yellow' : 'text-muted-foreground',
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate">{text.currentStreak}</span>
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                  {currentStreak}{' '}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {text.daysUnit(currentStreak)}
                  </span>
                </div>
              </div>

              <div className="rounded-md border border-border bg-background/60 px-2.5 py-2">
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Award
                    className={cn(
                      'h-3 w-3 shrink-0',
                      bestStreak > 0 ? 'text-primary' : 'text-muted-foreground',
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate">{text.bestStreak}</span>
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                  {bestStreak}{' '}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {text.daysUnit(bestStreak)}
                  </span>
                </div>
              </div>
            </div>

            {/* G/Y/R Mastery Mix */}
            <div className="mt-3 border-t border-border pt-3">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-foreground">{text.masteryMix}</span>
                <span className="font-mono tabular-nums text-muted-foreground">
                  {stats.attempted}/{stats.total}
                </span>
              </div>
              <div
                role="img"
                aria-label={`${text.masteryMix}: ${text.green} ${stats.green}, ${text.yellow} ${stats.yellow}, ${text.red} ${stats.red}`}
                className="flex h-2 w-full gap-px overflow-hidden rounded-full bg-surface-elevated"
              >
                {gWidth > 0 ? (
                  <div className="h-full bg-status-green" style={{ width: `${gWidth}%` }} />
                ) : null}
                {yWidth > 0 ? (
                  <div className="h-full bg-status-yellow" style={{ width: `${yWidth}%` }} />
                ) : null}
                {rWidth > 0 ? (
                  <div className="h-full bg-status-red" style={{ width: `${rWidth}%` }} />
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                <span className="inline-flex items-center gap-1 text-status-green-text">
                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="font-sans">{text.green}</span> {stats.green}
                </span>
                <span className="inline-flex items-center gap-1 text-status-yellow-text">
                  <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="font-sans">{text.yellow}</span> {stats.yellow}
                </span>
                <span className="inline-flex items-center gap-1 text-status-red-text">
                  <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="font-sans">{text.red}</span> {stats.red}
                </span>
              </div>
            </div>

            {/* Compact Summary Rows */}
            <dl className="mt-3 divide-y divide-border border-t border-border text-xs">
              <div className="flex items-center justify-between py-2">
                <dt className="text-muted-foreground">{text.theory}</dt>
                <dd className="font-mono font-semibold tabular-nums text-foreground">
                  {stats.theoryDone}/{stats.theoryTotal}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-muted-foreground">{text.dueReview}</dt>
                <dd
                  className={cn(
                    'font-mono font-semibold tabular-nums',
                    stats.dueCount > 0 ? 'text-status-yellow-text' : 'text-foreground',
                  )}
                >
                  {stats.dueCount}
                </dd>
              </div>
            </dl>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleNavigate('dashboard')}
                className="min-h-[36px] max-lg:min-h-[44px]"
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{text.openDashboard}</span>
              </Button>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => handleNavigate('roadmap')}
                className="min-h-[36px] max-lg:min-h-[44px]"
              >
                <MapIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{text.openRoadmap}</span>
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
