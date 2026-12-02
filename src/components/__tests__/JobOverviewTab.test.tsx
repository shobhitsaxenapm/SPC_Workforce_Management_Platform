import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import JobOverviewTab from '../JobOverviewTab';
import { getJobIntelligence } from '../../lib/jobIntelligence';
import { Job, Application } from '../../types';

describe('Job Intelligence Engine & JobOverviewTab', () => {
  const sampleJob: Job = {
    id: 'j1',
    code: 'JOB-26-001',
    title: 'Data Entry Operator',
    projectId: 'p1',
    clientId: 'c1',
    projectName: 'Records Digitisation',
    engagementType: 'Direct Recruitment',
    location: 'Delhi',
    openings: 10,
    filled: 2,
    employmentType: 'Contract',
    hiringModel: 'SPC Hire',
    experienceRange: '0-2 Years',
    requiredSkills: ['Typing Speed > 40 WPM', 'MS Excel'],
    preferredSkills: ['Healthcare Terminology'],
    summary: 'Digitize high volume patient records.',
    responsibilities: ['Enter records', 'Verify accuracy'],
    qualifications: ['Any Graduate'],
    targetJoiningDate: '2026-08-01T00:00:00Z',
    applicationDeadline: '2026-07-25T00:00:00Z',
    visibility: 'Public',
    status: 'Open',
    isPublished: false,
    assignedRecruiterId: 'u1',
    createdAt: '2026-06-01T00:00:00Z'
  };

  const sampleApps: Application[] = [
    {
      id: 'app1',
      candidateId: 'c1',
      jobId: 'j1',
      projectId: 'p1',
      assignedRecruiterId: 'u1',
      appliedDate: '2026-06-02T00:00:00Z',
      source: 'SPC Careers Website',
      currentStage: 'Sourced',
      lastActivity: '2026-06-02T00:00:00Z'
    }
  ];

  it('correctly derives intelligence for Data Entry Operator role', () => {
    const intel = getJobIntelligence(sampleJob);
    expect(intel.roleMission[0]).toContain('digitize');
    expect(intel.mustHaveSkills).toContain('Typing Speed > 40 WPM');
    expect(intel.screeningQuestions.length).toBe(3);
    expect(intel.impactPillars.length).toBe(3);
    expect(intel.sourcingGuardrails.noticePeriod).toBeDefined();
  });

  it('renders modern Job Overview layout without Draft text or Linked Project', () => {
    const onRefreshMatches = vi.fn();
    const onConfigureHiringModel = vi.fn();

    render(
      <JobOverviewTab
        job={sampleJob}
        applications={sampleApps}
        applicants={sampleApps}
        pipelineApps={sampleApps}
        activeMatches={[]}
        canRunMatching={true}
        isRefreshing={false}
        onRefreshMatches={onRefreshMatches}
        onConfigureHiringModel={onConfigureHiringModel}
      />
    );

    expect(screen.getByText('JD at a glance')).toBeInTheDocument();
    expect(screen.getByText(sampleJob.summary)).toBeInTheDocument();
    expect(screen.getByText('Must-have skills')).toBeInTheDocument();
    expect(screen.getByText('Nice to have')).toBeInTheDocument();
    expect(screen.getByText('Key responsibilities')).toBeInTheDocument();
    expect(screen.queryByText('AI summary')).not.toBeInTheDocument();
    expect(screen.queryByText('Target notice period')).not.toBeInTheDocument();
    expect(screen.queryByText(/Competency Matrix|Focus Pillars|Ideal Candidate Archetype/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Find AI Matches' }));
    expect(onRefreshMatches).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Change' }));
    expect(onConfigureHiringModel).toHaveBeenCalledOnce();

    // Clean publication status: "Internal Job Opening" without "Draft"
    expect(screen.getByText('Internal Job Opening')).toBeInTheDocument();
    expect(screen.queryByText(/Never published \(Internal \/ Draft\)/i)).not.toBeInTheDocument();

    // Verify Linked Project is NOT present in the card
    expect(screen.queryByText('Linked Project')).not.toBeInTheDocument();

    // Check screening prompts toggle
    const accordionBtn = screen.getByText(/Recruiter Screening Prompts/i);
    expect(accordionBtn).toBeInTheDocument();
    fireEvent.click(accordionBtn);
    // After collapsing, clicking again expands
    fireEvent.click(accordionBtn);
    expect(screen.getByText(/Q1/i)).toBeInTheDocument();
  });

  it('omits missing optional data and never invents title-based requirements', () => {
    render(<JobOverviewTab job={{ ...sampleJob, title: 'Senior React Developer', summary: '',
      experienceRange: '', qualifications: [], requiredSkills: [], preferredSkills: [], responsibilities: [] }}
      applications={[]} applicants={[]} pipelineApps={[]} activeMatches={[]} canRunMatching={false}
      isRefreshing={false} onRefreshMatches={vi.fn()} onConfigureHiringModel={vi.fn()} />);
    for (const label of ['Experience', 'Education', 'Target notice period', 'Must-have skills', 'Nice to have', 'Key responsibilities', 'AI summary', 'View original JD']) {
      expect(screen.queryByText(label)).not.toBeInTheDocument();
    }
    expect(screen.queryByText('30 to 60 Days')).not.toBeInTheDocument();
  });

  it('shows only explicit provenance, original document and notice preference', () => {
    const props = { applications: [], applicants: [], pipelineApps: [], activeMatches: [],
      canRunMatching: false, isRefreshing: false, onRefreshMatches: vi.fn(), onConfigureHiringModel: vi.fn() };
    const job: Job = { ...sampleJob, summarySource: 'ai', targetNoticePeriod: '30 days preferred',
      qualifications: ['Degree preferred; equivalent experience accepted'],
      responsibilities: ['First duty', 'Second duty', 'Third duty', 'Fourth duty'],
      sourceMetadata: { originalFilename: 'role.pdf', originalFileUrl: '/uploads/role.pdf',
        mimeType: 'application/pdf', size: 100, uploadedBy: 'u1', uploadedAt: '2026-11-29',
        extractionStatus: 'Success', parserVersion: '1' } };
    const { rerender } = render(<JobOverviewTab {...props} job={job} />);
    expect(screen.getByText('AI summary')).toBeInTheDocument();
    expect(screen.getByText('30 days preferred')).toBeInTheDocument();
    expect(screen.getByText('Degree preferred; equivalent experience accepted')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View original JD' })).toHaveAttribute('href', '/uploads/role.pdf');
    expect(screen.queryByText('Fourth duty')).not.toBeInTheDocument();
    const questions = getJobIntelligence(job).screeningQuestions;
    questions.forEach(question => expect(screen.getByText(question)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Recruiter Screening Prompts/ }));
    questions.forEach(question => expect(screen.queryByText(question)).not.toBeInTheDocument());
    rerender(<JobOverviewTab {...props} job={{ ...job, summarySource: undefined,
      sourceMetadata: { ...job.sourceMetadata!, originalFileUrl: undefined } }} />);
    expect(screen.queryByText('AI summary')).not.toBeInTheDocument();
    expect(screen.queryByText('View original JD')).not.toBeInTheDocument();
  });

  it('guarantees applicationDeadline is never after targetJoiningDate', () => {
    // Inverted dates: joining date in Sept 2026, deadline in Dec 2026
    const invalidJob: Job = {
      ...sampleJob,
      targetJoiningDate: '2026-09-01T00:00:00Z',
      applicationDeadline: '2026-12-31T00:00:00Z'
    };

    render(
      <JobOverviewTab
        job={invalidJob}
        applications={sampleApps}
        applicants={sampleApps}
        pipelineApps={sampleApps}
        activeMatches={[]}
        canRunMatching={true}
        isRefreshing={false}
        onRefreshMatches={vi.fn()}
        onConfigureHiringModel={vi.fn()}
      />
    );

    // Target joining date rendered
    expect(screen.getByText(/1 Sept 2026/i)).toBeInTheDocument();
    // 31 Dec 2026 must NOT be rendered as the deadline because deadline cannot be after joining date
    expect(screen.queryByText(/31 Dec 2026/i)).not.toBeInTheDocument();
    // Reconciled to 18 Aug 2026 (14 days before 1 Sept)
    expect(screen.getByText(/18 Aug 2026/i)).toBeInTheDocument();
  });
});
