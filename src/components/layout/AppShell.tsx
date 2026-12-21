import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  BookOpen,
  Network,
  RotateCcw,
  Settings2,
  Sun,
  Moon,
  Menu,
  X,
  SkipForward,
  Compass,
  LayoutDashboard,
  Lock,
  Map as MapIcon,
} from 'lucide-react';
import { Language, RouteKey, ThemeMode, TrackId } from '@/data/types';
import { BackupReminderStatus } from '@/lib/backup';
import { CrossTrackSummary } from '@/lib/crossTrackStats';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { SPRING_INDICATOR } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { BrandIcon } from '@/components/ui/BrandIcon';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Controls';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/Drawer';
import { AnimatedNumber } from '@/components/ui/MotionPrimitives';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { TrackSwitcher } from './TrackSwitcher';
import {
  HeaderProfileCard,
  type HeaderProfileStats,
  type HeaderProfileStreak,
} from './HeaderProfileCard';

interface NavItem {
  key: RouteKey;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface AppShellProps {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  activeTrackId: TrackId;
  onSwitchTrack: (id: TrackId) => void;
  startDate: string;
  endDate: string;
  activeWeek: number;
  todayISO: string;
  theme: ThemeMode;
  lang: Language;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onLock: () => void;
  onSkipToday: () => void;
  todayIsSkipped: boolean;
  stats: HeaderProfileStats;
  streak?: HeaderProfileStreak;
  crossTrack?: CrossTrackSummary;
  weeklySolved?: number;
  weeklyGoal?: number;
  onChangeWeeklyGoal?: (goal: number) => void;
  backupReminder?: BackupReminderStatus;
  onDismissBackupReminder?: () => void;
  children: React.ReactNode;
}

export function AppShell({
  activeRoute,
  onNavigate,
  activeTrackId,
  onSwitchTrack,
  startDate,
  endDate,
  activeWeek,
  todayISO,
  theme,
  lang,
  onToggleTheme,
  onToggleLang,
  onLock,
  onSkipToday,
  todayIsSkipped,
  stats,
  streak,
  crossTrack,
  weeklySolved,
  weeklyGoal,
  onChangeWeeklyGoal,
  backupReminder,
  onDismissBackupReminder,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(activeTrackId, lang);

  React.useEffect(() => {
    if (isDesktop && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [isDesktop, mobileMenuOpen]);

  const navItems: NavItem[] = [
    { key: 'today', label: copy.nav.today, shortLabel: copy.nav.today, icon: Compass },
    {
      key: 'dashboard',
      label: copy.nav.dashboard,
      shortLabel: copy.nav.shortDashboard,
      icon: LayoutDashboard,
    },
    {
      key: 'roadmap',
      label: copy.roadmapBoard.navLabel,
      shortLabel: copy.nav.shortRoadmap,
      icon: MapIcon,
    },
    {
      key: 'course',
      label: copy.nav.course,
      shortLabel: copy.nav.shortCourse,
      icon: Network,
    },
    {
      key: 'schedule',
      label: copy.nav.schedule,
      shortLabel: copy.nav.shortSchedule,
      icon: CalendarDays,
    },
    {
      key: 'reviews',
      label: copy.nav.reviews,
      shortLabel: copy.nav.shortReviews,
      icon: RotateCcw,
      badge: stats.dueCount,
    },
    {
      key: 'resources',
      label: copy.nav.resources,
      shortLabel: copy.nav.shortResources,
      icon: BookOpen,
    },
    {
      key: 'settings',
      label: copy.nav.settings,
      shortLabel: copy.nav.shortSettings,
      icon: Settings2,
    },
  ];

  // Primary 5 destinations in mobile bottom bar (remaining live in the swipeable Vaul drawer)
  const mobileBottomKeys: readonly RouteKey[] = ['today', 'dashboard', 'roadmap', 'course', 'reviews'];
  const mobileBottomNav = mobileBottomKeys
    .map((key) => navItems.find((item) => item.key === key))
    .filter((item): item is NavItem => item !== undefined);

  const handleNav = (key: RouteKey) => {
    onNavigate(key);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-[100dvh] w-full bg-background text-foreground">
      {/* Desktop Navigation Rail */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:w-rail lg:shrink-0 lg:flex-col lg:overflow-hidden border-r border-rail-border bg-rail text-rail-foreground">
        <div className="flex h-header shrink-0 items-center gap-2.5 border-b border-rail-border px-5">
          <BrandIcon className="h-7 w-7 shrink-0" aria-hidden={true} />
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="text-base font-semibold tracking-tight text-rail-foreground">
              Cadence
            </span>
            <span className="truncate text-[11px] font-medium text-rail-muted">
              {trackCopy.trackLabel}
            </span>
          </div>
        </div>

        <div className="shrink-0 border-b border-rail-border px-3 py-2.5">
          <TrackSwitcher
            activeTrackId={activeTrackId}
            onSwitchTrack={onSwitchTrack}
            lang={lang}
            layoutIdPrefix="desktop-rail"
          />
        </div>

        <nav
          aria-label={copy.nav.primaryNavAria}
          className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item.key)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors duration-fast focus-ring',
                  active
                    ? 'text-rail-foreground'
                    : 'text-rail-muted hover:bg-rail-hover hover:text-rail-foreground',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="desktop-nav-active"
                    transition={SPRING_INDICATOR}
                    className="absolute inset-0 rounded-md bg-rail-active"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10 flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="relative z-10 rounded-sm bg-status-yellow-soft px-1.5 py-0.5 font-mono text-xs tabular-nums text-status-yellow-text">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-rail-border p-4">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-xs text-rail-muted">
              <span>{copy.nav.theoryShort}</span>
              <span className="font-mono tabular-nums text-rail-foreground">
                <AnimatedNumber value={stats.theoryDone} />/{stats.theoryTotal}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-rail-muted">
              <span>{copy.nav.practiceShort}</span>
              <span className="font-mono tabular-nums text-rail-foreground">
                <AnimatedNumber value={stats.green} />/{stats.total}
              </span>
            </div>
            <ProgressBar
              value={stats.green}
              max={stats.total}
              className="h-1.5 bg-rail-hover"
              indicatorClassName="bg-status-green"
              label={copy.nav.mastery}
            />
            <div className="mt-0.5 flex items-center justify-between font-mono text-xs tabular-nums text-rail-muted">
              <span>{formatHumanDate(startDate, false, lang)}</span>
              <span>→</span>
              <span>{formatHumanDate(endDate, false, lang)}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer (Vaul — swipe-to-dismiss + focus trap + Escape) */}
      <Drawer open={mobileMenuOpen} onOpenChange={setMobileMenuOpen} direction="left">
        <DrawerContent direction="left" className="lg:hidden" overlayClassName="lg:hidden">
          <div className="flex h-header items-center justify-between border-b border-rail-border px-4">
            <DrawerTitle className="flex min-w-0 items-center gap-2 text-base font-semibold text-rail-foreground">
              <BrandIcon className="h-6 w-6 shrink-0" aria-hidden={true} />
              <span className="flex min-w-0 items-baseline gap-1.5">
                <span>Cadence</span>
                <span className="truncate text-xs font-medium text-rail-muted">
                  {trackCopy.shortLabel}
                </span>
              </span>
            </DrawerTitle>
            <DrawerDescription className="sr-only">
              {copy.nav.mobileDrawerDesc}
            </DrawerDescription>
            <button
              type="button"
              aria-label={copy.nav.closeMenu}
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-rail-muted hover:bg-rail-hover hover:text-rail-foreground focus-ring"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="border-b border-rail-border px-3 py-2.5">
            <TrackSwitcher
              activeTrackId={activeTrackId}
              onSwitchTrack={(id) => {
                setMobileMenuOpen(false);
                onSwitchTrack(id);
              }}
              lang={lang}
              layoutIdPrefix="mobile-drawer"
            />
          </div>
          <nav
            aria-label={copy.nav.mobileNavAria}
            className="flex flex-1 flex-col gap-1 overflow-y-auto p-3"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNav(item.key)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[44px] w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-fast focus-ring',
                    active
                      ? 'bg-rail-active text-rail-foreground'
                      : 'text-rail-muted hover:bg-rail-hover hover:text-rail-foreground',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span className="rounded-sm bg-status-yellow-soft px-1.5 py-0.5 font-mono text-xs tabular-nums text-status-yellow-text">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}

            <div className="mt-auto flex flex-col gap-3 border-t border-rail-border pt-3">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs text-rail-muted">
                  <span>{copy.nav.theoryShort}</span>
                  <span className="font-mono tabular-nums text-rail-foreground">
                    {stats.theoryDone}/{stats.theoryTotal}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-rail-muted">
                  <span>{copy.nav.practiceShort}</span>
                  <span className="font-mono tabular-nums text-rail-foreground">
                    {stats.green}/{stats.total}
                  </span>
                </div>
                <ProgressBar
                  value={stats.green}
                  max={stats.total}
                  className="h-1.5 bg-rail-hover"
                  indicatorClassName="bg-status-green"
                  label={copy.nav.mastery}
                />
              </div>

              <div className="flex items-center justify-between font-mono text-xs tabular-nums text-rail-muted">
                <span>{formatHumanDate(startDate, false, lang)}</span>
                <span>→</span>
                <span>{formatHumanDate(endDate, false, lang)}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLock();
                }}
                className="flex min-h-[42px] w-full items-center gap-2 rounded-md border border-rail-border px-3 py-2 text-xs font-medium text-rail-muted transition-colors hover:bg-rail-hover hover:text-rail-foreground focus-ring"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.auth.lockButtonTitle}
              </button>
            </div>
          </nav>
        </DrawerContent>
      </Drawer>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-header items-center justify-between gap-2 border-b border-border bg-surface/95 px-3 backdrop-blur-sm sm:px-4 lg:px-6 xl:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label={copy.nav.openMenu}
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground focus-ring lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <span className="truncate text-sm font-semibold text-foreground lg:hidden">
              Cadence
              <span className="hidden font-medium text-muted-foreground sm:inline">
                {' '}
                {trackCopy.shortLabel}
              </span>
            </span>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="rounded-sm border border-border bg-surface-elevated px-2 py-1 font-mono text-xs tabular-nums text-foreground">
                {copy.nav.weekLabel(activeWeek)}
              </span>
              <button
                type="button"
                onClick={() => handleNav('settings')}
                className="inline-flex items-center gap-1.5 rounded-sm border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground focus-ring"
                title={copy.nav.changeStartTitle}
              >
                <span>{copy.nav.startLabel}</span>
                <span className="font-mono tabular-nums text-foreground">
                  {formatHumanDate(startDate, true, lang)}
                </span>
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <HeaderProfileCard
              stats={stats}
              streak={streak}
              activeTrackId={activeTrackId}
              lang={lang}
              onNavigate={handleNav}
              crossTrack={crossTrack}
              weeklySolved={weeklySolved}
              weeklyGoal={weeklyGoal}
              onChangeWeeklyGoal={onChangeWeeklyGoal}
              backupReminder={backupReminder}
              onDismissBackupReminder={onDismissBackupReminder}
            />

            <Button
              variant="secondary"
              size="sm"
              onClick={onSkipToday}
              title={copy.nav.skipTodayTitle(todayISO)}
              className="h-9 gap-1.5 px-2.5 sm:px-3"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {todayIsSkipped ? copy.nav.todaySkipped : copy.nav.skipToday}
              </span>
              <span className="sm:hidden">+1d</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onToggleLang}
              aria-label={copy.nav.switchLangAria}
              title={copy.nav.switchLangAria}
              className="h-9 px-2.5 font-mono text-xs font-semibold"
            >
              {lang === 'vi' ? 'VI' : 'EN'}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={onLock}
              aria-label={copy.auth.lockButtonTitle}
              title={copy.auth.lockButtonTitle}
              className="hidden sm:inline-flex"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? copy.nav.switchToLight : copy.nav.switchToDark}
              title={theme === 'dark' ? copy.nav.switchToLight : copy.nav.switchToDark}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ opacity: 0, rotate: -35, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 35, scale: 0.8 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex items-center justify-center"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>
        </header>

        <main className="w-full flex-1 px-3.5 py-4 pb-24 sm:px-4 sm:py-5 lg:px-6 lg:py-6 lg:pb-6 xl:px-8">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar (< lg) */}
        <nav
          aria-label={copy.nav.quickNavAria}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <div className="grid grid-cols-5">
            {mobileBottomNav.map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNav(item.key)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors focus-ring',
                    active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="mobile-nav-active"
                      transition={SPRING_INDICATOR}
                      className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative inline-flex items-center justify-center">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    {item.badge && item.badge > 0 ? (
                      <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-status-yellow px-1 font-mono text-[10px] font-semibold leading-none tabular-nums text-primary-foreground">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    ) : null}
                  </span>
                  <span className="max-w-full truncate leading-none">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
