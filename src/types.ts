export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type ProjectStatus = 'Draft' | 'Active' | 'On Hold' | 'Completed' | 'Cancelled';
export type EngagementType = 'Direct Recruitment' | 'Staffing – SPC Payroll';
export type AgreementStatus = 'Draft' | 'Signed';
export type ProjectFulfilmentStatus = 'Unfilled' | 'Partially Filled' | 'Fulfilled';
export type JobStatus = 'Draft' | 'Open' | 'On Hold' | 'Closed';
export type JobHoldReason = 'Client Hold' | 'Internal Hold' | 'Sourcing Difficulty';
export type JobCloseReason = 'Positions Filled/Placed' | 'Lost to Competitor' | 'Client Cancelled';
export type JobVisibility = 'Public' | 'Private';
export type ApplicationStage = 
  | 'New'
  | 'Under Review'
  | 'Application Rejected'
  | 'Sourced'
  | 'Screening'
  | 'Client Review'
  | 'Interviewing'
  | 'Selected'
  | 'Offered'
  | 'Joining Pending'
  | 'Hired/Placed'
  | 'Joined'
  | 'Rejected'
  | 'Withdrawn';

export type CandidateJobSource =
  | 'SPC Careers Website'
  | 'LinkedIn'
  | 'Naukri'
  | 'Manual Upload'
  | 'Bulk Upload'
  | 'AI Match'
  | 'Recruiter Added';

export const CANONICAL_SOURCES: readonly CandidateJobSource[] = [
  'SPC Careers Website',
  'LinkedIn',
  'Naukri',
  'Manual Upload',
  'Bulk Upload',
  'AI Match',
  'Recruiter Added',
] as const;

export type ApplicationSubstate = 
  | 'Added to Pipeline' | 'Ready for Screening'
  | 'Application Received'
  | 'Screening In Progress' | 'Awaiting Candidate Information' | 'Screening Completed'
  | 'Round 1 To Schedule' | 'Round 1 Scheduled' | 'Round 1 Feedback Pending'
  | 'Next Round To Schedule' | 'Round 2 Scheduled' | 'Round 2 Feedback Pending'
  | 'Additional Round To Schedule' | 'Final Feedback Pending' | 'Interview Completed'
  | 'On Hold'
  | 'Offer Draft' | 'Offer Ready for Review' | 'Offer Sent' | 'Offer Accepted' 
  | 'Offer Declined' | 'Offer Expired' | 'Offer Withdrawn'
  | 'Ready for Onboarding' | 'Onboarding Started' | 'Joined'
  | string;

export type InterviewStatus = 'Scheduled' | 'Completed' | 'Cancelled' | 'Rescheduled' | 'No Show';
export type OfferStatus = 'Offer Draft' | 'Pending Approval' | 'Approved' | 'Offer Issued' | 'Sent' | 'Viewed' | 'Accepted' | 'Declined' | 'Expired' | 'Withdrawn' | 'Negotiating' | 'Revised Draft' | 'Revised Offer Issued' | 'Superseded';
export type OnboardingStatus = 'Documents Requested' | 'Documents Submitted' | 'Verification In Progress' | 'Changes Requested' | 'Approved' | 'Joining Scheduled' | 'Completed';
export type DeploymentStatus = 'Scheduled' | 'Active' | 'Completed' | 'Terminated';
export type BillingModel = 'Monthly' | 'Daily' | 'Hourly';
export type AttendanceStatus = 'Draft' | 'Submitted' | 'Client Approved' | 'Rejected' | 'Locked for Billing';
export type BillingStatus = 'Draft' | 'Pending Approval' | 'Approved' | 'Invoice Ready' | 'Sent' | 'Paid' | 'Disputed';

export type HiringModel = 'Client Hire' | 'SPC Hire';
export const HIRING_MODELS = ['Client Hire', 'SPC Hire'] as const;

export type PlacementBillingStatus = 
  | 'Billing Eligible'
  | 'Invoice Draft'
  | 'Invoice Sent'
  | 'Payment Pending'
  | 'Paid'
  | 'Disputed'
  | 'Cancelled';

export const PLACEMENT_BILLING_STATUSES = [
  'Billing Eligible',
  'Invoice Draft',
  'Invoice Sent',
  'Payment Pending',
  'Paid',
  'Disputed',
  'Cancelled'
] as const;

export type PlacementStatus = 'Joining Pending' | 'Joined' | 'Did Not Join';

export interface PlacementBillingHistoryItem {
  id: string;
  fromStatus?: PlacementBillingStatus;
  toStatus: PlacementBillingStatus;
  changedAt: string;
  changedBy: string;
  notes?: string;
  invoiceNumber?: string;
  feeAmount?: string | number;
}

export interface Placement {
  id: string;
  applicationId: string;
  candidateId: string;
  jobId: string;
  clientId: string;
  hiringModel: 'Client Hire';
  status: PlacementStatus;
  expectedJoiningDate: string;
  actualJoiningDate?: string;
  notes?: string;
  didNotJoinReason?: string;
  billingStatus?: PlacementBillingStatus;
  billingHistory?: PlacementBillingHistoryItem[];
  invoiceNumber?: string;
  invoiceDate?: string;
  feeAmount?: string | number;
  paidDate?: string;
  createdAt: string;
  updatedAt: string;
}
export type OffboardingStatus = 'Initiated' | 'Client Clearance Pending' | 'Final Attendance Pending' | 'Final Settlement Pending' | 'Completed' | 'Cancelled';
export type PrimaryIndustry = 
  | 'BFSI' | 'BPO_KPO_ITES' | 'CONSULTING_PROFESSIONAL_SERVICES' 
  | 'CONSTRUCTION_REAL_ESTATE' | 'EDUCATION_TRAINING' | 'ENERGY_UTILITIES' 
  | 'FMCG_CONSUMER_GOODS' | 'GOVERNMENT_PUBLIC_SECTOR' | 'HEALTHCARE_LIFE_SCIENCES' 
  | 'HOSPITALITY_TRAVEL_TOURISM' | 'INFORMATION_TECHNOLOGY_SOFTWARE' 
  | 'LOGISTICS_TRANSPORTATION_WAREHOUSING' | 'MANUFACTURING_ENGINEERING' 
  | 'MEDIA_ADVERTISING_ENTERTAINMENT' | 'RETAIL_ECOMMERCE' | 'TELECOMMUNICATIONS' 
  | 'OTHER';

export interface Client {
  id: string;
  name: string;
  industry: PrimaryIndustry;
  industryOtherText?: string;
  status: 'Active' | 'Inactive';
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  locations: string[];
  activeProjectsCount: number;
  openPositionsCount: number;
  lastActivity: string;
}

export interface Project {
  id: string;
  code: string;
  clientId: string;
  projectName: string;
  engagementType: EngagementType;
  projectDescription?: string;
  agreementReference?: string;
  agreementStartDate?: string;
  agreementEndDate?: string;
  agreementStatus?: AgreementStatus;
  locations: string[];
  totalRequestedHeadcount: number;
  targetJoiningDate: string;
  projectOwner?: string;
  clientContactPerson?: string;
  payrollEmployerModel?: string;
  agreementDocumentMetadata?: {
    filename: string;
    fileType: string;
    size: number;
    uploadDate: string;
  };
  status: ProjectStatus;
  version: number;
  revisions?: ProjectRevision[];
  createdAt: string;
  updatedAt: string;
  notes?: string;
  sourceMetadata?: ProjectSourceMetadata;
}

export interface ProjectRevision {
  id: string;
  projectId: string;
  version: number;
  changedFields: string[];
  previousValues: Record<string, any>;
  newValues: Record<string, any>;
  changedBy: string;
  changedAt: string;
  reason: string;
  impactSnapshot?: {
    linkedJobsCount?: number;
    pipelineCount?: number;
    filledCount?: number;
    offersCount?: number;
  };
}

export interface ProjectSourceMetadata {
  originalFilename: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  uploadedAt: string;
  extractionStatus: 'Success' | 'Partial' | 'Failed';
  parserVersion: string;
}

export interface ExtractedProjectData {
  clientName?: string;
  businessUnit?: string;
  projectName?: string;
  totalRequestedHeadcount?: number;
  locations?: string[];
  targetJoiningDate?: string;
  priority?: string;
  requiredSkills?: string[];
  preferredSkills?: string[];
  experience?: string;
  qualifications?: string[];
  assignedRecruiter?: string;
  notes?: string;
}

export interface JobSourceMetadata {
  originalFileUrl?: string; // Only when the uploaded original is retrievable.
  originalFilename: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  uploadedAt: string;
  extractionStatus: 'Success' | 'Partial' | 'Failed';
  parserVersion: string;
}

export interface ExtractedJobData {
  title?: string;
  summary?: string;
  responsibilities?: string[];
  requiredSkills?: string[];
  preferredSkills?: string[];
  experienceRange?: string;
  qualifications?: string[];
  location?: string;
  workArrangement?: string;
  employmentType?: string;
  openings?: number;
  salaryInformation?: string;
  contractDuration?: string;
  applicationDeadline?: string;
  targetJoiningDate?: string;
  linkedClientProject?: string;
  clientName?: string;
}

export interface Job {
  id: string;
  code: string;
  projectId: string;
  clientId: string;
  title: string;
  projectName: string;
  location: string;
  openings: number;
  filled: number;
  engagementType: EngagementType;
  employmentType: string;
  experienceRange: string;
  requiredSkills: string[];
  preferredSkills: string[];
  summary: string;
  summarySource?: 'ai' | 'manual';
  targetNoticePeriod?: string;
  responsibilities: string[];
  qualifications: string[];
  targetJoiningDate: string;
  applicationDeadline: string;
  assignedRecruiterId: string;
  visibility: JobVisibility;
  status: JobStatus;
  hiringModel?: HiringModel | 'Not Configured';
  isPublished?: boolean;
  publishedAt?: string;
  createdAt?: string;
  firstPublishedAt?: string;
  unpublishedAt?: string;
  sourceMetadata?: JobSourceMetadata;
  holdReason?: JobHoldReason;
  closedAt?: string;
  closedBy?: string;
  closeReason?: JobCloseReason;
  closeNote?: string;
}

export interface EmploymentEntry {
  company: string;
  role: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  responsibilities?: string[];
  relevanceTag?: 'Direct Match' | 'Relevant Domain' | 'Adjacent Experience' | 'General';
  aiAnalysis?: string;
}

export interface EducationEntry {
  qualification: string;
  institution: string;
  completionYear?: string;
}

export interface Candidate {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  currentLocation: string;
  totalExperience: string;
  currentCompany: string;
  currentRole: string;
  skills: string[];
  education: string;
  currentSalary: string;
  expectedSalary: string;
  noticePeriod: string;
  resumeUrl?: string;
  resumeFileUrl?: string;
  rawResumeText?: string;
  source: string;
  linkedInUrl?: string;
  duplicateStatus: 'None' | 'Possible Duplicate' | 'Confirmed Duplicate';
  createdAt?: string;
  professionalSummary?: string;
  experienceAnalysisSummary?: string;
  employmentHistory?: EmploymentEntry[];
  educationEntries?: EducationEntry[];
  languages?: string[];
  preferredLocation?: string;
  willingToRelocate?: 'Yes' | 'No' | '';
  availableFrom?: string;
  recruiterNotes?: string;
  createdMethod?: string;
}

export interface ScreeningData {
  status: 'Pending' | 'Passed' | 'Requested Info' | 'Awaiting Candidate Information';
  candidateInterested?: boolean;
  availabilityConfirmed?: boolean;
  noticePeriodConfirmed?: boolean;
  locationConfirmed?: boolean;
  compensationConfirmed?: boolean;
  minQualificationVerified?: boolean;
  skillsReviewed?: boolean;
  communicationNotes?: string;
  recruiterNotes?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface RequestResponse {
  id: string;
  requestId: string;
  receivedAt: string;
  channel: string;
  candidateResponse: Record<string, string>;
  recruiterNote?: string;
  supportingDocument?: string;
}

export interface InformationRequest {
  id: string;
  applicationId: string;
  candidateId: string;
  jobId: string;
  questions: string[];
  candidateMessage: string;
  internalNote?: string;
  communicationMethod: 'Email' | 'SMS' | 'Manual Follow-up';
  communicationStatus: 'Sent' | 'Recorded manually' | 'External follow-up required';
  requestedBy: string;
  requestedAt: string;
  dueDate: string;
  status: 'Draft' | 'Awaiting Response' | 'Response Received' | 'Resolved' | 'Cancelled';
  responses?: RequestResponse[];
  cancellationReason?: string;
}

export interface Application {
  id: string;
  candidateId: string;
  jobId: string;
  projectId: string;
  currentStage: ApplicationStage;
  currentSubstate?: ApplicationSubstate;
  appliedDate: string;
  source: CandidateJobSource;
  associationOrigin?: string;
  assignedRecruiterId: string;
  matchScore?: number;
  matchStrengths?: string[];
  matchGaps?: string[];
  rejectionReason?: string;
  screeningData?: ScreeningData;
  clientReviewStatus?: 'Submitted' | 'Feedback Pending' | 'Approved' | 'Rejected' | 'CV Shared' | 'Shortlisted' | 'Client Rejected' | 'More Info Requested' | 'On Hold' | string;
  clientReviewComment?: string;
  lastActivity: string;
}

export interface ClientReviewBatch {
  id: string;
  token: string;
  jobId: string;
  clientId: string;
  applicationIds: string[];
  createdAt: string;
  submittedAt?: string;
  targetCount: number; // usually 10
  message?: string;
  status: 'Draft' | 'Submitted';
  candidateStatuses: Record<string, string>;
  viewedAt?: string;
}
export interface MatchScoreBreakdown {
  skills: number;
  experience: number;
  location: number;
  education: number;
  availability: number;
  employmentType: number;
}

export interface JobMatch {
  candidateId: string;
  score: number;
  breakdown: MatchScoreBreakdown;
  missingRequirements: string[];
  mismatchReasons: string[];
  matchStrengths: string[];
  dismissed: boolean;
}

export interface JobMatchRun {
  id: string;
  jobId: string;
  timestamp: string;
  engineVersion: string;
  stale: boolean;
  matches: JobMatch[];
}

export type DerivedFeedbackStatus = 'Not Due' | 'Pending' | 'Partially Received' | 'Received';

export type RecruiterInterviewOutcome = 
  | 'Next Round' 
  | 'Selected' 
  | 'Rejected' 
  | 'On Hold' 
  | 'Additional Discussion Required';

export type InterviewActionRecommendation = 
  | 'Advance to Next Round'
  | 'Proceed to Offer'
  | 'Keep on Hold'
  | 'Reject Application'
  | 'Hire'
  | 'Hold'
  | 'Reject';

export interface InterviewerInvitation {
  id: string;
  interviewerId?: string;
  name: string;
  email?: string;
  role?: string;
  secureFeedbackToken: string;
  feedbackStatus: 'Not Due' | 'Pending' | 'Submitted';
  submittedAt?: string;
  overallRating?: number;
  overallResult?: 'Strong Hire' | 'Hire' | 'Hold' | 'Reject';
  recommendation?: InterviewActionRecommendation | string;
  strengths?: string;
  concerns?: string;
  feedbackNotes?: string;
  invitedAt?: string;
  reminderSentAt?: string;
  reminderCount?: number;
}

export interface Interview {
  id: string;
  applicationId: string;
  jobId: string;
  candidateId: string;
  clientId: string;
  roundName?: string;
  roundNumber?: number;
  interviewType?: string;
  interviewerId?: string;
  scheduledAt: string;
  durationMinutes: number;
  scheduledEndAt?: string;
  interviewerName: string;
  interviewerEmail?: string;
  interviewers?: InterviewerInvitation[];
  mode: 'Phone' | 'Video' | 'In-person' | 'Manual Link';
  status: InterviewStatus;
  feedbackStatus: 'Not Started' | 'Pending' | 'Submitted' | DerivedFeedbackStatus;
  timezone?: string;
  provider?: 'Google Meet' | 'Microsoft Teams' | 'Zoom' | 'None';
  meetingLink?: string;
  overallRating?: number;
  feedbackNotes?: string;
  recommendation?: InterviewActionRecommendation | string;
  overallResult?: 'Strong Hire' | 'Hire' | 'Hold' | 'Reject';
  strengths?: string;
  concerns?: string;
  rescheduleReason?: string;
  rescheduledAt?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  noShowWho?: 'Candidate' | 'Interviewer' | 'Both';
  noShowNote?: string;
  candidateInstructions?: string;
  internalNotes?: string;
  recruiterOutcome?: RecruiterInterviewOutcome;
  recruiterOutcomeNotes?: string;
  recruiterOutcomeConfirmedAt?: string;
  recruiterOutcomeConfirmedBy?: string;
}

export interface OfferActivity {
  id: string;
  action: string;
  date: string;
  actor: string;
  comment?: string;
}

export interface Offer {
  id: string;
  applicationId: string;
  candidateId: string;
  jobId: string;
  clientId: string;
  offeredRole: string;
  offeredCompensation: string;
  proposedJoiningDate: string;
  contractDuration: string;
  approvalRequired: boolean;
  approvedBy?: string;
  status: OfferStatus;
  sentDate?: string;
  expiryDate?: string;
  notes?: string;
  onboardingStarted?: boolean;
  onboardingId?: string;
  rejectionReason?: string;
  rejectedAt?: string;
  acceptedAt?: string;
  withdrawnAt?: string;
  extendedAt?: string;
  assignedRecruiterId?: string;

  // Version Control Fields
  version?: number;
  parentOfferId?: string;
  negotiationNote?: string;


  // Added Comprehensive Offer Fields
  employingEntity?: 'SPC' | 'Client';
  employingEntityName?: string;
  registeredOfficeAddress?: string;
  offerDate?: string;
  offerReference?: string;
  department?: string;
  workLocation?: string;
  employmentType?: string;
  reportingManager?: string;
  annualCTC?: string;
  fixedCompensation?: string;
  variableCompensation?: string;
  otherAllowances?: string;
  probationPeriod?: string;
  noticePeriod?: string;
  workingHours?: string;
  authorizedSignatoryName?: string;
  authorizedSignatoryDesignation?: string;
  additionalTerms?: string;
  
  // Version and Tracking
  templateVersion?: string;
  deliveryStatus?: 'Not Sent' | 'Sending' | 'Sent' | 'Failed' | 'Delivery Pending';
  activities?: OfferActivity[];
}

export interface Onboarding {
  id: string;
  candidateId: string;
  clientId: string;
  projectId: string;
  jobId: string;
  role: string;
  proposedJoiningDate: string;
  assignedHrId: string;
  status: OnboardingStatus;
  documents: { name: string; submitted: boolean; approved: boolean }[];
  offerId?: string;
  documentsStatus?: 'Pending' | 'Verified';
  backgroundCheckStatus?: 'Pending' | 'In Progress' | 'Cleared';
  plannedJoiningDate?: string;
}

export interface Employee {
  id: string;
  code: string;
  candidateId: string;
  fullName: string;
  email: string;
  phone: string;
  status: 'Active' | 'Exited' | 'On Bench';
  joinedDate: string;
}

export interface Deployment {
  id: string;
  employeeId: string;
  clientId: string;
  projectName: string;
  location: string;
  role: string;
  startDate: string;
  endDate?: string;
  reportingManager: string;
  billingModel: BillingModel;
  billingRate: number;
  salaryCost: number;
  status: DeploymentStatus;
}

export interface Attendance {
  id: string;
  deploymentId: string;
  clientId: string;
  period: string; // e.g. "July 2026"
  billingModel: BillingModel;
  presentDays?: number;
  absentDays?: number;
  workedDays?: number;
  workedHours?: number;
  overtimeHours?: number;
  status: AttendanceStatus;
}

export interface Billing {
  id: string;
  clientId: string;
  billingCycle: string; // e.g. "July 2026"
  totalAmount: number;
  adjustments: number;
  taxAmount: number;
  finalAmount: number;
  status: BillingStatus;
  items: { deploymentId: string; amount: number; description: string }[];
}

export interface Offboarding {
  id: string;
  deploymentId: string;
  employeeId: string;
  exitType: 'Resignation' | 'Termination' | 'Contract End';
  lastWorkingDate: string;
  exitReason: string;
  clientClearanceRequired: boolean;
  clientClearanceStatus: 'Pending' | 'Cleared' | 'Not Required';
  finalAttendanceStatus: 'Pending' | 'Cleared';
  finalBillingStatus: 'Pending' | 'Cleared';
  documentClosureStatus: 'Pending' | 'Cleared';
  status: OffboardingStatus;
}

export interface TalentPoolEntry {
  id: string;
  candidateId: string;
  experience: string;
  preferredRoles: string[];
  preferredLocations: string[];
  topSkills: string[];
  availability: string;
  poolTags: string[];
  lastContacted: string;
  consentStatus: 'Active' | 'Expiring Soon' | 'Expired' | 'Not Recorded';
}

export interface User {
  id: string;
  name: string;
  role: 'ADMIN' | 'MANAGER' | 'RECRUITER';
  email: string;
  avatarUrl?: string;
}

export type JobActivityCategory =
  | 'Pipeline'
  | 'Screening'
  | 'Interviews'
  | 'Client Review'
  | 'Offers & Joining'
  | 'Job & System';

export interface JobActivityEntry {
  id: string;
  jobId: string;
  timestamp: string;
  category: JobActivityCategory;
  eventType: string;
  title: string;
  summary?: string;
  fromValue?: string;
  toValue?: string;
  candidateId?: string;
  candidateName?: string;
  actorId?: string;
  actorName: string;
  actorRole?: string;
  isSystem?: boolean;
}
