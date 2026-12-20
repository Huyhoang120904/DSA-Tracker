import * as React from 'react';
import {
  Download,
  Upload,
  CalendarDays,
  Trash2,
  X,
  Plus,
  FileText,
  Calendar,
  Table,
  FileJson,
  Eye,
  EyeOff,
} from 'lucide-react';
import { CourseSettings, CourseStoreState, Language, ScheduleResult } from '@/data/types';
import { formatFullDate, isValidISODate } from '@/lib/dateUtils';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { formatSlotTimeRange, getHolidayPresets } from '@/lib/scheduler';
import { useTrack } from '@/tracks/TrackContext';
import {
  downloadFile,
  exportToCSV,
  exportToICS,
  exportToJSON,
  exportToMarkdown,
  parseImportedJSON,
} from '@/lib/exporters';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/Dialog';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';

interface SettingsExportsViewProps {
  state: CourseStoreState;
  schedule: ScheduleResult;
  lang: Language;
  onSetStartDate: (dateISO: string) => void;
  onUpdateStudyTimes: (patch: Partial<CourseSettings>) => void;
  onToggleSkipDate: (dateISO: string) => void;
  onApplyHolidayPreset: (presetId: string) => void;
  onImportState: (newState: CourseStoreState) => void;
  onResetAll: () => void;
  onNotify: (message: string) => void;
}

export function SettingsExportsView({
  state,
  schedule,
  lang,
  onSetStartDate,
  onUpdateStudyTimes,
  onToggleSkipDate,
  onApplyHolidayPreset,
  onImportState,
  onResetAll,
  onNotify,
}: SettingsExportsViewProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const { settings } = state;
  const presets = React.useMemo(() => getHolidayPresets(lang), [lang]);
  const [newSkipDate, setNewSkipDate] = React.useState('');
  const [showMdPreview, setShowMdPreview] = React.useState(false);
  const [importFeedback, setImportFeedback] = React.useState<{ ok: boolean; msg: string } | null>(
    null,
  );
  const [resetOpen, setResetOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const exportSettings = React.useMemo(() => ({ ...settings, lang }), [settings, lang]);

  const mdContent = React.useMemo(
    () => (showMdPreview ? exportToMarkdown(schedule, state.progress, exportSettings, track) : ''),
    [showMdPreview, schedule, state.progress, exportSettings, track],
  );

  const handleAddSkipDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidISODate(newSkipDate)) return;
    if (!settings.skippedDates.includes(newSkipDate)) {
      onToggleSkipDate(newSkipDate);
      onNotify(copy.toasts.customSkipped(newSkipDate));
    }
    setNewSkipDate('');
  };

  const handleExportMD = () => {
    const content = exportToMarkdown(schedule, state.progress, exportSettings, track);
    downloadFile(
      `${trackCopy.exportPrefix}-${settings.startDate}.md`,
      content,
      'text/markdown;charset=utf-8',
    );
    onNotify(copy.toasts.expMd);
  };

  const handleExportICS = () => {
    const content = exportToICS(schedule, exportSettings, track);
    downloadFile(
      `${trackCopy.exportPrefix}-${settings.startDate}.ics`,
      content,
      'text/calendar;charset=utf-8',
    );
    onNotify(trackCopy.toastsExpIcs);
  };

  const handleExportCSV = () => {
    const content = exportToCSV(schedule, state.progress, lang, track);
    downloadFile(
      `${trackCopy.exportPrefix}-${settings.startDate}.csv`,
      content,
      'text/csv;charset=utf-8',
    );
    onNotify(copy.toasts.expCsv);
  };

  const handleExportJSON = () => {
    const content = exportToJSON(state, track.id);
    downloadFile(
      `${trackCopy.exportPrefix}-backup-${settings.startDate}.json`,
      content,
      'application/json;charset=utf-8',
    );
    onNotify(copy.toasts.expJson);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = parseImportedJSON(String(reader.result ?? ''), track.id, lang);
      if (result.ok) {
        onImportState(result.state);
        setImportFeedback({ ok: true, msg: copy.toasts.restoredBackupFile(file.name) });
        onNotify(copy.toasts.restoredBackup);
      } else {
        setImportFeedback({ ok: false, msg: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.settings.title}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{trackCopy.settingsSubtitle}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold text-foreground">
              {copy.settings.dateSectionTitle}
            </h2>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="start-date-input" className="text-xs font-medium text-foreground">
              {copy.settings.startDateLabel}
            </label>
            <Input
              id="start-date-input"
              type="date"
              value={settings.startDate}
              onChange={(e) => {
                if (isValidISODate(e.target.value)) {
                  onSetStartDate(e.target.value);
                  onNotify(copy.toasts.startChanged(e.target.value));
                }
              }}
              className="max-w-[240px] font-mono tabular-nums"
            />
            <p className="text-xs text-muted-foreground">
              {copy.settings.projectedEnd}{' '}
              <span className="font-mono font-semibold tabular-nums text-foreground">
                {formatFullDate(schedule.endDate, lang)}
              </span>{' '}
              {copy.settings.courseDaysNote}
            </p>
          </div>

          <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="weekday-time" className="text-xs font-medium text-foreground">
                {copy.settings.weekdayTimeLabel}
              </label>
              <Input
                id="weekday-time"
                type="time"
                value={settings.weekdayTime}
                onChange={(e) => onUpdateStudyTimes({ weekdayTime: e.target.value })}
                className="font-mono tabular-nums"
              />
              <span className="text-[11px] text-muted-foreground">
                {formatSlotTimeRange(settings.weekdayTime, settings.weekdayDurationMin)}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="weekend-time" className="text-xs font-medium text-foreground">
                {copy.settings.weekendTimeLabel}
              </label>
              <Input
                id="weekend-time"
                type="time"
                value={settings.weekendTime}
                onChange={(e) => onUpdateStudyTimes({ weekendTime: e.target.value })}
                className="font-mono tabular-nums"
              />
              <span className="text-[11px] text-muted-foreground">
                {formatSlotTimeRange(settings.weekendTime, settings.weekendDurationMin)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <span className="text-xs font-semibold text-foreground">
              {copy.settings.skippedHeading}
            </span>

            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => {
                const active = preset.dates.every((d) => settings.skippedDates.includes(d));
                return (
                  <Button
                    key={preset.id}
                    variant={active ? 'default' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      onApplyHolidayPreset(preset.id);
                      onNotify(
                        active
                          ? copy.toasts.presetRemoved(preset.label)
                          : copy.toasts.presetApplied(preset.label),
                      );
                    }}
                    title={preset.description}
                  >
                    {active ? '✓ ' : '+ '}
                    {preset.label}
                  </Button>
                );
              })}
            </div>

            <form onSubmit={handleAddSkipDate} className="flex flex-wrap items-center gap-2">
              <Input
                type="date"
                value={newSkipDate}
                onChange={(e) => setNewSkipDate(e.target.value)}
                aria-label={copy.settings.customSkipAria}
                className="min-w-[160px] flex-1 font-mono tabular-nums sm:max-w-[200px] sm:flex-none"
              />
              <Button
                type="submit"
                size="sm"
                variant="secondary"
                disabled={!isValidISODate(newSkipDate)}
                className="min-h-[36px]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.settings.skipDateBtn}
              </Button>
            </form>

            {settings.skippedDates.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {settings.skippedDates.map((d) => (
                  <Badge key={d} variant="mono" className="gap-1.5 pr-1">
                    {d}
                    <button
                      type="button"
                      onClick={() => onToggleSkipDate(d)}
                      aria-label={copy.settings.removeSkipAria(d)}
                      className="rounded-sm p-0.5 text-muted-foreground hover:bg-surface hover:text-foreground focus-ring"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">{copy.settings.noSkipped}</p>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
          <div className="flex items-center gap-2">
            <Download className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="text-base font-semibold text-foreground">
              {copy.settings.exportSectionTitle}
            </h2>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {trackCopy.settingsExportDesc(settings.startDate)}
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button variant="secondary" onClick={handleExportMD} className="h-auto justify-start py-3">
              <FileText className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex flex-col items-start text-left">
                <span className="text-xs font-semibold">{copy.settings.expMdTitle}</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  {trackCopy.settingsExpMdSub}
                </span>
              </span>
            </Button>

            <Button variant="secondary" onClick={handleExportICS} className="h-auto justify-start py-3">
              <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex flex-col items-start text-left">
                <span className="text-xs font-semibold">{copy.settings.expIcsTitle}</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  {trackCopy.settingsExpIcsSub}
                </span>
              </span>
            </Button>

            <Button variant="secondary" onClick={handleExportCSV} className="h-auto justify-start py-3">
              <Table className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex flex-col items-start text-left">
                <span className="text-xs font-semibold">{copy.settings.expCsvTitle}</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  {copy.settings.expCsvSub}
                </span>
              </span>
            </Button>

            <Button variant="secondary" onClick={handleExportJSON} className="h-auto justify-start py-3">
              <FileJson className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex flex-col items-start text-left">
                <span className="text-xs font-semibold">{copy.settings.expJsonTitle}</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  {copy.settings.expJsonSub}
                </span>
              </span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              aria-label={copy.settings.restoreBtn}
            />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.settings.restoreBtn}
            </Button>

            <Button variant="ghost" size="sm" onClick={() => setShowMdPreview((v) => !v)}>
              {showMdPreview ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.settings.hideMd}
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.settings.previewMd}
                </>
              )}
            </Button>
          </div>

          {importFeedback ? (
            <p
              role="alert"
              className={
                importFeedback.ok
                  ? 'rounded-md border border-status-green/35 bg-status-green-soft px-3 py-2 text-xs text-status-green-text'
                  : 'rounded-md border border-status-red/35 bg-status-red-soft px-3 py-2 text-xs text-status-red-text'
              }
            >
              {importFeedback.msg}
            </p>
          ) : null}

          <CollapsibleMotion open={showMdPreview}>
            <pre className="max-h-72 overflow-auto rounded-md border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground">
              {mdContent}
            </pre>
          </CollapsibleMotion>
        </section>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-status-red/30 bg-surface px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground">{copy.settings.dangerTitle}</h2>
          <p className="text-xs text-muted-foreground">{copy.settings.dangerDesc}</p>
        </div>

        <Dialog open={resetOpen} onOpenChange={setResetOpen}>
          <DialogTrigger asChild>
            <Button variant="red" size="sm">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.settings.resetBtn}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{copy.settings.dialogTitle}</DialogTitle>
              <DialogDescription>{copy.settings.dialogDesc}</DialogDescription>
            </DialogHeader>
            <div className="mt-5 flex items-center justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary" size="sm">
                  {copy.settings.cancel}
                </Button>
              </DialogClose>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  onResetAll();
                  setResetOpen(false);
                  onNotify(copy.toasts.resetDone);
                }}
              >
                {copy.settings.confirmReset}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
}
