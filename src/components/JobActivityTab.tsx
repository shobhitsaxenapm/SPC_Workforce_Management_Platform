import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  GitBranch,
  Layers,
  Search,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import { Candidate, JobActivityCategory, JobActivityEntry } from '../types';
import { cn, formatDateTime } from '../lib/utils';
import {
  ACTIVITY_CATEGORY_STYLES,
  collapseDuplicateActivities,
  formatActivityTime,
  formatActorRole,
  groupActivitiesByDate,
} from '../lib/jobActivityUtils';

interface JobActivityTabProps {
  jobId: string;
  activities: JobActivityEntry[];
  candidates: Candidate[];
  onSelectCandidate: (candidateId: string) => void;
}

const CATEGORIES: Array<'All' | JobActivityCategory> = [
  'All',
  'Pipeline',
  'Screening',
  'Client Review',
  'Interviews',
  'Offers & Joining',
  'Job & System',
];

function CategoryIcon({ category, className }: { category: JobActivityCategory; className?: string }) {
  switch (category) {
    case 'Pipeline':
      return <GitBranch className={className} />;
    case 'Screening':
      return <ClipboardCheck className={className} />;
    case 'Interviews':
      return <CalendarClock className={className} />;
    case 'Client Review':
      return <Send className={className} />;
    case 'Offers & Joining':
      return <CheckCircle2 className={className} />;
    case 'Job & System':
    default:
      return <Briefcase className={className} />;
  }
}

export default function JobActivityTab({
  jobId,
  activities,
  candidates,
  onSelectCandidate,
}: JobActivityTabProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | JobActivityCategory>('All');
  const [candidateFilter, setCandidateFilter] = useState<string>('All');
  const [actorFilter, setActorFilter] = useState<string>('All');
  const [showSystemEvents, setShowSystemEvents] = useState(false);
  const [groupRepeats, setGroupRepeats] = useState(true);

  const jobEvents = useMemo(
    () => activities.filter((a) => a.jobId === jobId),
    [activities, jobId]
  );

  const resolveCandidateName = (entry: JobActivityEntry): string | undefined => {
    if (entry.candidateId) {
      const found = candidates.find((c) => c.id === entry.candidateId);
      if (found?.fullName) return found.fullName;
    }
    return entry.candidateName;
  };

  const candidateOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of jobEvents) {
      if (!entry.candidateId) continue;
      const name = resolveCandidateName(entry);
      if (name && !map.has(entry.candidateId)) {
        map.set(entry.candidateId, name);
      }
    }
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [jobEvents, candidates]);

  const actorOptions = useMemo(() => {
    const set = new Set<string>();
    for (const entry of jobEvents) {
      if (entry.actorName) set.add(entry.actorName);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [jobEvents]);

  const systemCount = useMemo(
    () => jobEvents.filter((e) => e.isSystem).length,
    [jobEvents]
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    const includeSystem = showSystemEvents || categoryFilter === 'Job & System';

    const matched = jobEvents.filter((entry) => {
      if (entry.isSystem && !includeSystem) return false;
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) return false;
      if (candidateFilter !== 'All' && entry.candidateId !== candidateFilter) return false;
      if (actorFilter !== 'All' && entry.actorName !== actorFilter) return false;

      if (q) {
        const candName = (resolveCandidateName(entry) || '').toLowerCase();
        const haystack = [
          entry.title,
          entry.summary || '',
          entry.fromValue || '',
          entry.toValue || '',
          entry.actorName,
          entry.category,
          candName,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (groupRepeats) {
      return collapseDuplicateActivities(matched);
    }

    return [...matched]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .map((item) => ({
        ...item,
        repeatCount: 1,
        groupedTimestamps: [item.timestamp],
      }));
  }, [
    jobEvents,
    search,
    categoryFilter,
    candidateFilter,
    actorFilter,
    showSystemEvents,
    groupRepeats,
    candidates,
  ]);

  const dayGroups = useMemo(() => groupActivitiesByDate(filteredEvents), [filteredEvents]);

  const hasActiveFilters =
    search.trim() !== '' ||
    categoryFilter !== 'All' ||
    candidateFilter !== 'All' ||
    actorFilter !== 'All' ||
    showSystemEvents;

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setCandidateFilter('All');
    setActorFilter('All');
    setShowSystemEvents(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              Activity &amp; Audit Log
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
              {!showSystemEvents && systemCount > 0 && categoryFilter !== 'Job & System'
                ? ` · ${systemCount} system refresh ${systemCount === 1 ? 'event' : 'events'} hidden`
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={groupRepeats}
                onChange={(e) => setGroupRepeats(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                Group repeats
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showSystemEvents}
                onChange={(e) => setShowSystemEvents(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Show system events{systemCount > 0 ? ` (${systemCount})` : ''}</span>
            </label>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium border transition-colors',
                  active
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search + Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 pt-1">
          <div className="relative lg:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate, action, stage, or note..."
              aria-label="Search activity log"
              className="w-full pl-9 pr-8 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="lg:col-span-3">
            <select
              value={candidateFilter}
              onChange={(e) => setCandidateFilter(e.target.value)}
              aria-label="Filter by candidate"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="All">All Candidates</option>
              {candidateOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              aria-label="Filter by team member"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="All">All Team Members</option>
              {actorOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-1 flex items-center justify-end">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="w-full px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grouped Timeline */}
      {dayGroups.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <Activity className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700">No matching activity events</p>
          <p className="text-xs text-slate-500 mt-1">
            {hasActiveFilters
              ? 'Try clearing filters or enabling system events to see all records.'
              : 'Actions taken on this job and its candidates will appear here.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 px-4 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {dayGroups.map((group) => (
            <div
              key={group.dateKey}
              className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
            >
              <div className="px-5 py-2.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {group.label}
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                  {group.items.length} {group.items.length === 1 ? 'event' : 'events'}
                </span>
              </div>

              <ul className="divide-y divide-slate-100">
                {group.items.map((item) => {
                  const style = ACTIVITY_CATEGORY_STYLES[item.category];
                  const candidateName = resolveCandidateName(item);
                  const roleLabel = formatActorRole(item.actorRole);

                  return (
                    <li
                      key={item.id}
                      className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                            style.iconBg,
                            style.iconText
                          )}
                        >
                          <CategoryIcon category={item.category} className="w-4 h-4" />
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            {candidateName && item.candidateId && (
                              <span className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onSelectCandidate(item.candidateId!)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-50 text-slate-900 hover:text-blue-700 text-xs font-semibold border border-slate-200/80 hover:border-blue-200 transition-colors"
                                  title="Open candidate profile"
                                >
                                  <UserCheck className="w-3 h-3 text-slate-500" />
                                  {candidateName}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCandidateFilter((curr) =>
                                      curr === item.candidateId ? 'All' : item.candidateId!
                                    )
                                  }
                                  aria-label={`Filter activity to ${candidateName}`}
                                  title={
                                    candidateFilter === item.candidateId
                                      ? 'Show all candidates'
                                      : `Filter log to ${candidateName}`
                                  }
                                  className={cn(
                                    'p-1 rounded hover:bg-slate-100 transition-colors',
                                    candidateFilter === item.candidateId
                                      ? 'text-blue-600 bg-blue-50'
                                      : 'text-slate-400 hover:text-slate-600'
                                  )}
                                >
                                  <Filter className="w-3 h-3" />
                                </button>
                              </span>
                            )}

                            <span className="text-sm font-medium text-slate-900">
                              {item.title}
                            </span>

                            {item.fromValue && item.toValue && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium">
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                  {item.fromValue}
                                </span>
                                <ArrowRight className="w-3 h-3 text-slate-400" />
                                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                                  {item.toValue}
                                </span>
                              </span>
                            )}

                            <span
                              className={cn(
                                'px-2 py-0.5 rounded-full text-[11px] font-medium border',
                                style.badge
                              )}
                            >
                              {item.category}
                            </span>

                            {item.repeatCount > 1 && (
                              <span
                                title={`Recorded ${item.repeatCount} times:\n${item.groupedTimestamps
                                  .map((t) => formatDateTime(t))
                                  .join('\n')}`}
                                className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-semibold cursor-help"
                              >
                                &times;{item.repeatCount}
                              </span>
                            )}
                          </div>

                          {item.summary && (
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {item.summary}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right metadata: time + actor */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 shrink-0 pl-11 sm:pl-0">
                        <span
                          title={formatDateTime(item.timestamp)}
                          className="text-xs font-medium text-slate-700 tabular-nums"
                        >
                          {formatActivityTime(item.timestamp)}
                        </span>
                        <span className="text-[11px] text-slate-500 whitespace-nowrap">
                          {item.actorName}
                          {roleLabel ? (
                            <span className="text-slate-400"> &middot; {roleLabel}</span>
                          ) : null}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
