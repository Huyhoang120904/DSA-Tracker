import { compileTrack } from '../src/content/compile';
import {
  CONTENT_SCHEMA_VERSION,
  type UnifiedLesson,
  type UnifiedTrackContent,
} from '../src/content/schema';
import { validateTrackContent, type ContentValidationIssue } from '../src/content/validate';
import { DSA_CONTENT } from '../src/content/tracks/dsa';
import { SYSTEM_DESIGN_CONTENT } from '../src/content/tracks/sysdesign';
import { DEVOPS_CONTENT } from '../src/content/tracks/devops';

const jsonMode = process.argv.includes('--json');
const tracks: UnifiedTrackContent<UnifiedLesson>[] = [
  DSA_CONTENT,
  SYSTEM_DESIGN_CONTENT,
  DEVOPS_CONTENT,
];

const allIssues: ContentValidationIssue[] = [];
const summaries: string[] = [];

for (const track of tracks) {
  const issues = validateTrackContent(track);
  allIssues.push(...issues);
  const errors = issues.filter((i) => i.severity === 'error').length;
  const warnings = issues.filter((i) => i.severity === 'warning').length;
  const runtime = compileTrack(track);
  const foundations = track.foundations ?? [];
  const totalMinutes = foundations.reduce((sum, f) => sum + f.readMinutes, 0);
  const totalReadings = foundations.reduce((sum, f) => sum + (f.deepReadings?.length ?? 0), 0);
  summaries.push(
    `[${track.id}] v${track.schemaVersion} | weeks=${runtime.totalWeeks} days=${runtime.totalDays} lessons=${runtime.items.length} resources=${runtime.resources.length} toolkit=${runtime.toolkitItems.length} foundations=${foundations.length} (${totalMinutes}m, ${totalReadings} readings) | errors=${errors} warnings=${warnings}`,
  );
}

const errorIssues = allIssues.filter((i) => i.severity === 'error');

if (jsonMode) {
  process.stdout.write(
    JSON.stringify({
      schemaVersion: CONTENT_SCHEMA_VERSION,
      tracks: {
        dsa: DSA_CONTENT,
        sysdesign: SYSTEM_DESIGN_CONTENT,
        devops: DEVOPS_CONTENT,
      },
    }),
  );
  if (errorIssues.length > 0) {
    for (const issue of allIssues) {
      console.error(`[${issue.severity.toUpperCase()}] [${issue.trackId}] ${issue.path}: ${issue.message}`);
    }
    process.exit(1);
  }
} else {
  for (const line of summaries) {
    console.log(line);
  }
  for (const issue of allIssues) {
    const line = `[${issue.severity.toUpperCase()}] [${issue.trackId}] ${issue.path}: ${issue.message}`;
    if (issue.severity === 'error') {
      console.error(line);
    } else {
      console.warn(line);
    }
  }
  if (errorIssues.length > 0) {
    process.exit(1);
  }
}
