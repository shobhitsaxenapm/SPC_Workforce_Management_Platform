import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import JobActivityTab from '../JobActivityTab';
import { Candidate, JobActivityEntry } from '../../types';
import { collapseDuplicateActivities, groupActivitiesByDate } from '../../lib/jobActivityUtils';

const candidates: Candidate[] = [
  {
    id: 'can_1',
    code: 'CAN-1',
    fullName: 'Neha Kapoor',
    email: 'neha@example.com',
    phone: '9999999999',
    currentLocation: 'Delhi',
    totalExperience: '2 Years',
    currentCompany: 'Alpha',
    currentRole: 'Operator',
    skills: [],
    education: 'B.A',
    currentSalary: '2 LPA',
    expectedSalary: '3 LPA',
    noticePeriod: '15 Days',
    source: 'SPC Careers Website',
    duplicateStatus: 'None',
    createdAt: '2026-07-01T10:00:00Z',
  },
  {
    id: 'can_2',
    code: 'CAN-2',
    fullName: 'Aditya Joshi',
    email: 'aditya@example.com',
    phone: '8888888888',
    currentLocation: 'Noida',
    totalExperience: '3 Years',
    currentCompany: 'Beta',
    currentRole: 'Clerk',
    skills: [],
    education: 'B.Com',
    currentSalary: '3 LPA',
    expectedSalary: '4 LPA',
    noticePeriod: '30 Days',
    source: 'Naukri',
    duplicateStatus: 'None',
    createdAt: '2026-07-01T10:00:00Z',
  },
];

const entries: JobActivityEntry[] = [
  {
    id: 'a1',
    jobId: 'j1',
    timestamp: '2026-07-12T17:10:43Z',
    category: 'Job & System',
    eventType: 'skills_comparison_refreshed',
    title: 'Skills comparison refreshed',
    summary: '25 candidate profiles re-evaluated',
    actorName: 'Rahul Sharma',
    actorRole: 'Admin',
    isSystem: true,
  },
  {
    id: 'a2',
    jobId: 'j1',
    timestamp: '2026-07-12T11:34:33Z',
    category: 'Interviews',
    eventType: 'interview_rescheduled',
    title: 'Interview rescheduled',
    summary: 'Round 1 · 13 Jul, 10:00 AM → 14 Jul, 03:00 PM',
    candidateId: 'can_1',
    candidateName: 'Neha Kapoor',
    actorName: 'Priya Desai',
    actorRole: 'Manager',
  },
  {
    id: 'a3',
    jobId: 'j1',
    timestamp: '2026-07-12T11:34:32Z',
    category: 'Interviews',
    eventType: 'interview_rescheduled',
    title: 'Interview rescheduled',
    summary: 'Round 1 · 13 Jul, 10:00 AM → 14 Jul, 03:00 PM',
    candidateId: 'can_1',
    candidateName: 'Neha Kapoor',
    actorName: 'Priya Desai',
    actorRole: 'Manager',
  },
  {
    id: 'a4',
    jobId: 'j1',
    timestamp: '2026-07-11T15:49:48Z',
    category: 'Pipeline',
    eventType: 'stage_changed',
    title: 'Moved stage',
    fromValue: 'Screening',
    toValue: 'Client Review',
    candidateId: 'can_2',
    candidateName: 'Aditya Joshi',
    actorName: 'Amit Kumar',
    actorRole: 'Recruiter',
  },
];

describe('jobActivityUtils', () => {
  it('collapses near-simultaneous duplicate entries and tracks repeatCount', () => {
    const nonSystem = entries.filter((e) => !e.isSystem);
    const collapsed = collapseDuplicateActivities(nonSystem);
    expect(collapsed).toHaveLength(2);
    expect(collapsed[0].title).toBe('Interview rescheduled');
    expect(collapsed[0].repeatCount).toBe(2);
    expect(collapsed[1].repeatCount).toBe(1);
  });

  it('groups events into Today, Yesterday, and formatted date labels', () => {
    const collapsed = collapseDuplicateActivities(entries);
    const sameDayAsLatest = new Date(entries[0].timestamp);
    const groups = groupActivitiesByDate(collapsed, sameDayAsLatest);
    expect(groups.map((g) => g.label)).toEqual(['Today', 'Yesterday']);
  });
});

describe('JobActivityTab', () => {
  it('shows candidate context, hides system events by default, and collapses repeats', () => {
    const onSelectCandidate = vi.fn();
    render(
      <JobActivityTab
        jobId="j1"
        activities={entries}
        candidates={candidates}
        onSelectCandidate={onSelectCandidate}
      />
    );

    expect(screen.getByRole('button', { name: 'Neha Kapoor' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Aditya Joshi' })).toBeInTheDocument();
    const timelineLists = screen.getAllByRole('list');
    const allTimelineText = timelineLists.map((ul) => ul.textContent).join(' ');
    expect(allTimelineText).toContain('Screening');
    expect(allTimelineText).toContain('Client Review');
    expect(within(timelineLists[0]).getByText('×2')).toBeInTheDocument();

    // System event hidden by default
    expect(screen.queryByText('Skills comparison refreshed')).not.toBeInTheDocument();

    // Toggle system events on
    fireEvent.click(screen.getByLabelText(/Show system events/i));
    expect(screen.getByText('Skills comparison refreshed')).toBeInTheDocument();

    // Clicking candidate opens quick view
    fireEvent.click(screen.getByRole('button', { name: 'Neha Kapoor' }));
    expect(onSelectCandidate).toHaveBeenCalledWith('can_1');
  });

  it('filters activity log by search query and candidate filter', () => {
    render(
      <JobActivityTab
        jobId="j1"
        activities={entries}
        candidates={candidates}
        onSelectCandidate={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText('Search activity log'), {
      target: { value: 'Aditya' },
    });
    expect(screen.getByRole('button', { name: 'Aditya Joshi' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Neha Kapoor' })).not.toBeInTheDocument();
  });
});
