import * as React from 'react';
import {
  CalendarDays,
  BookOpen,
  Code2,
  RotateCcw,
  Settings2,
  Sun,
  Moon,
  Menu,
  X,
  SkipForward,
  Compass,
  Clock,
  Lock,
} from 'lucide-react';
import { Language, RouteKey, ThemeMode } from '@/data/types';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Controls';

interface NavItem {
  key: RouteKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface AppShellProps {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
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
  stats: {
    total: number;
    attempted: number;
    green: number;
    yellow: number;
    red: number;
    dueCount: number;
  };
  toastMessage: string | null;
  children: React.ReactNode;
}

export function AppShell({
  activeRoute,
  onNavigate,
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
  toastMessage,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const copy = getCopy(lang);

  const navItems: NavItem[] = [
    { key: 'today', label: copy.nav.today, icon: Compass },
    { key: 'schedule', label: copy.nav.schedule, icon: CalendarDays },
    { key: 'reviews', label: copy.nav.reviews, icon: RotateCcw, badge: stats.dueCount },
    { key: 'course', label: copy.nav.course, icon: Code2 },
    { key: 'resources', label: copy.nav.resources, icon: BookOpen },
    { key: 'settings', label: copy.nav.settings, icon: Settings2 },
  ];

  const handleNav = (key: RouteKey) => {
    onNavigate(key);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Desktop Navigation Rail */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-rail lg:shrink-0 lg:flex-col border-r border-rail-border bg-rail text-rail-foreground">
        <div className="flex h-header items-center gap-2.5 border-b border-rail-border px-5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-base font-semibold tracking-tight text-rail-foreground">
            Cadence DSA
          </span>
        </div>

        <nav aria-label={lang === 'vi' ? 'Điều hướng chính' : 'Primary navigation'} className="flex flex-1 flex-col gap-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item.key)}
                className={cn(
                  'flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors duration-fast focus-ring',
                  active
                    ? 'bg-rail-active text-rail-foreground'
                    : 'text-rail-muted hover:bg-rail-hover hover:text-rail-foreground',
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span className="rounded-sm bg-status-yellow-soft px-1.5 py-0.5 font-mono text-xs tabular-nums text-status-yellow-text">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-rail-border p-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-rail-muted">
              <span>{copy.nav.mastery}</span>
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
            <div className="mt-1 flex items-center justify-between font-mono text-xs tabular-nums text-rail-muted">
              <span>{formatHumanDate(startDate, false, lang)}</span>
              <span>→</span>
              <span>{formatHumanDate(endDate, false, lang)}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-64 max-w-[82vw] flex-col border-r border-rail-border bg-rail text-rail-foreground">
            <div className="flex h-header items-center justify-between border-b border-rail-border px-4">
              <span className="flex items-center gap-2 text-base font-semibold">
                <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                Cadence DSA
              </span>
              <button
                type="button"
                aria-label={copy.nav.closeMenu}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-1.5 text-rail-muted hover:bg-rail-hover hover:text-rail-foreground focus-ring"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav aria-label={lang === 'vi' ? 'Menu di động' : 'Mobile navigation'} className="flex flex-1 flex-col gap-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeRoute === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNav(item.key)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-fast focus-ring',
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
              <div className="mt-auto flex flex-col gap-2 border-t border-rail-border pt-3">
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
                  className="flex w-full items-center gap-2 rounded-md border border-rail-border px-3 py-2 text-xs font-medium text-rail-muted transition-colors hover:bg-rail-hover hover:text-rail-foreground focus-ring"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.auth.lockButtonTitle}
                </button>
              </div>
            </nav>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-header items-center justify-between gap-2 border-b border-border bg-surface/95 px-3 backdrop-blur-sm sm:px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label={copy.nav.openMenu}
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-surface-elevated hover:text-foreground focus-ring lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <span className="truncate text-sm font-semibold text-foreground lg:hidden">
              Cadence DSA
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
            <Button
              variant="secondary"
              size="sm"
              onClick={onSkipToday}
              title={copy.nav.skipTodayTitle(todayISO)}
              className="gap-1.5 px-2.5 sm:px-3"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {todayIsSkipped ? copy.nav.todaySkipped : copy.nav.skipToday}
              </span>
              <span className="sm:hidden">+1d</span>
            </Button>

            <div
              className="hidden items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 font-mono text-xs tabular-nums text-foreground md:flex"
              title={copy.nav.attemptedTitle}
            >
              <span>{stats.attempted}</span>
              <span className="text-muted-foreground">/</span>
              <span className="text-muted-foreground">{stats.total}</span>
            </div>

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
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </header>

        {toastMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="border-b border-primary/30 bg-primary-soft px-4 py-2 text-center text-xs font-medium text-foreground"
          >
            {toastMessage}
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-5 lg:px-6 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
