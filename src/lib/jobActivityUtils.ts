import { JobActivityCategory, JobActivityEntry } from '../types';

export interface GroupedJobActivityEntry extends JobActivityEntry {
  repeatCount: number;
  groupedTimestamps: string[];
}

export interface JobActivityDayGroup {
  dateKey: string;
  label: string;
  items: GroupedJobActivityEntry[];
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Admin',
  COMPANY_ADMIN: 'Admin',
  MANAGER: 'Manager',
  RECRUITER: 'Recruiter',
  CLIENT: 'Client',
  SYSTEM: 'System',
};

export function formatActorRole(role?: string): string {
  if (!role) return '';
  const upper = role.trim().toUpperCase();
  return ROLE_LABELS[upper] || role;
}

export function formatActivityTime(timestamp: string): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Collapses consecutive (or near-consecutive within `windowMs`) identical events
 * so rapid retries or repeated saves (e.g. duplicate reschedule or match refreshes)
 * appear once with a `×N` badge instead of cluttering the audit feed.
 */
export function collapseDuplicateActivities(
  entries: JobActivityEntry[],
  windowMs = 2 * 60 * 1000
): GroupedJobActivityEntry[] {
  const sorted = [...entries].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const result: GroupedJobActivityEntry[] = [];
  for (const item of sorted) {
    const prev = result[result.length - 1];
    const itemMs = new Date(item.timestamp).getTime();
    const prevMs = prev ? new Date(prev.timestamp).getTime() : 0;

    const isSameSignature =
      prev &&
      prev.jobId === item.jobId &&
      prev.eventType === item.eventType &&
      (prev.candidateId || '') === (item.candidateId || '') &&
      (prev.summary || '') === (item.summary || '') &&
      (prev.fromValue || '') === (item.fromValue || '') &&
      (prev.toValue || '') === (item.toValue || '') &&
      prev.actorName === item.actorName &&
      Math.abs(prevMs - itemMs) <= windowMs;

    if (isSameSignature) {
      prev.repeatCount += 1;
      prev.groupedTimestamps.push(item.timestamp);
    } else {
      result.push({
        ...item,
        repeatCount: 1,
        groupedTimestamps: [item.timestamp],
      });
    }
  }
  return result;
}

function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function groupActivitiesByDate(
  entries: GroupedJobActivityEntry[],
  now = new Date()
): JobActivityDayGroup[] {
  const todayKey = toDayKey(now);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toDayKey(yesterday);

  const groups = new Map<string, JobActivityDayGroup>();

  for (const entry of entries) {
    const date = new Date(entry.timestamp);
    if (isNaN(date.getTime())) continue;
    const key = toDayKey(date);
    let label: string;
    if (key === todayKey) {
      label = 'Today';
    } else if (key === yesterdayKey) {
      label = 'Yesterday';
    } else {
      label = new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(date);
    }

    const existing = groups.get(key);
    if (existing) {
      existing.items.push(entry);
    } else {
      groups.set(key, { dateKey: key, label, items: [entry] });
    }
  }

  return Array.from(groups.values());
}

export const ACTIVITY_CATEGORY_STYLES: Record<
  JobActivityCategory,
  { badge: string; iconBg: string; iconText: string; dot: string }
> = {
  Pipeline: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    iconBg: 'bg-blue-50',
    iconText: 'text-blue-600',
    dot: 'bg-blue-500',
  },
  Screening: {
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    iconBg: 'bg-violet-50',
    iconText: 'text-violet-600',
    dot: 'bg-violet-500',
  },
  Interviews: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-600',
    dot: 'bg-amber-500',
  },
  'Client Review': {
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    iconBg: 'bg-cyan-50',
    iconText: 'text-cyan-700',
    dot: 'bg-cyan-600',
  },
  'Offers & Joining': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    dot: 'bg-emerald-500',
  },
  'Job & System': {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-600',
    dot: 'bg-slate-400',
  },
};
