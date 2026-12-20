import * as React from 'react';
import { Lock, Eye, EyeOff, Sun, Moon, AlertTriangle, ArrowRight } from 'lucide-react';
import { Language, ThemeMode } from '@/data/types';
import { AuthErrorCode } from '@/hooks/useAuthSession';
import { getCopy } from '@/lib/i18n';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface AccessKeyGateProps {
  lang: Language;
  theme: ThemeMode;
  error: AuthErrorCode;
  submitting: boolean;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onSubmitKey: (key: string) => Promise<boolean>;
  onClearError: () => void;
}

export function AccessKeyGate({
  lang,
  theme,
  error,
  submitting,
  onToggleLang,
  onToggleTheme,
  onSubmitKey,
  onClearError,
}: AccessKeyGateProps) {
  const copy = getCopy(lang);
  const [keyValue, setKeyValue] = React.useState('');
  const [showKey, setShowKey] = React.useState(false);

  const errorMessage =
    error === 'INVALID_KEY'
      ? copy.auth.invalidError
      : error === 'KEY_REQUIRED'
        ? copy.auth.emptyError
        : error === 'AUTH_NOT_CONFIGURED'
          ? copy.auth.notConfiguredError
          : error === 'NETWORK_ERROR'
            ? copy.auth.networkError
            : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSubmitKey(keyValue);
    if (!ok) {
      setKeyValue('');
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <div className="flex h-header items-center justify-end gap-2 px-4 lg:px-6">
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleLang}
          aria-label={copy.nav.switchLangAria}
          className="h-9 px-2.5 font-mono text-xs font-semibold"
        >
          {lang === 'vi' ? 'VI' : 'EN'}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? copy.nav.switchToLight : copy.nav.switchToDark}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
      </div>

      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <section
          aria-labelledby="access-gate-title"
          className="w-full max-w-sm rounded-lg border border-border bg-surface p-6"
        >
          <div className="mb-5 flex flex-col gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-soft text-primary">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h1
                id="access-gate-title"
                className="text-lg font-semibold tracking-tight text-foreground"
              >
                {copy.auth.title}
              </h1>
              <p className="text-sm text-muted-foreground">{copy.auth.subtitle}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="access-key-input" className="text-xs font-medium text-foreground">
                {copy.auth.keyLabel}
              </label>
              <div className="relative">
                <Input
                  id="access-key-input"
                  type={showKey ? 'text' : 'password'}
                  autoComplete="current-password"
                  autoFocus
                  value={keyValue}
                  onChange={(e) => {
                    setKeyValue(e.target.value);
                    if (error) onClearError();
                  }}
                  placeholder={copy.auth.keyPlaceholder}
                  disabled={submitting}
                  className="pr-10 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  aria-label={showKey ? copy.auth.hideKeyAria : copy.auth.showKeyAria}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground transition-colors hover:text-foreground focus-ring"
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {errorMessage ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-status-red/35 bg-status-red-soft px-3 py-2 text-xs text-status-red-text"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <Button type="submit" size="lg" disabled={submitting} className="w-full">
              <span>{submitting ? copy.auth.verifying : copy.auth.submit}</span>
              {!submitting ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
            </Button>
          </form>

          <p className="mt-4 border-t border-border pt-3 text-center text-xs text-muted-foreground">
            {copy.auth.sessionHint}
          </p>
        </section>
      </main>
    </div>
  );
}
