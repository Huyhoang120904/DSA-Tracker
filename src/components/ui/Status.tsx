import * as React from 'react';
import { CheckCircle2, AlertTriangle, RotateCcw, Circle } from 'lucide-react';
import { Difficulty, Language, MasteryRating } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { Badge } from './Badge';

export function DifficultyBadge({
  difficulty,
  lang = 'vi',
}: {
  difficulty: Difficulty;
  lang?: Language;
}) {
  const copy = getCopy(lang);
  const variant =
    difficulty === 'Easy' ? 'green' : difficulty === 'Medium' ? 'yellow' : 'red';
  return <Badge variant={variant}>{copy.badges.difficulty[difficulty]}</Badge>;
}

export function MasteryBadge({
  rating,
  lang = 'vi',
}: {
  rating: MasteryRating;
  lang?: Language;
}) {
  const copy = getCopy(lang);
  if (rating === 'green') {
    return (
      <Badge variant="green">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        {copy.badges.mastered}
      </Badge>
    );
  }
  if (rating === 'yellow') {
    return (
      <Badge variant="yellow">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        {copy.badges.review3d}
      </Badge>
    );
  }
  if (rating === 'red') {
    return (
      <Badge variant="red">
        <RotateCcw className="h-3 w-3" aria-hidden="true" />
        {copy.badges.redo37d}
      </Badge>
    );
  }
  return (
    <Badge variant="neutral">
      <Circle className="h-2.5 w-2.5" aria-hidden="true" />
      {copy.badges.unrated}
    </Badge>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-elevated text-muted-foreground">
        {icon}
      </div>
      <div className="flex max-w-md flex-col gap-1">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
