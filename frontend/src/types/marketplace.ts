export type UserRole = 'user' | 'admin';

export type CompensationType = 'Monetary' | 'Barter' | 'Hybrid' | 'Voluntary';

export type ProjectStatus = 'Open' | 'In Progress' | 'Completed';

export type ApplicationStatus = 'Pending' | 'Accepted' | 'Rejected';

export type AvailabilityStatus = 'Available' | 'Limited' | 'Busy';

export type OrganizationType = 'Business' | 'Club' | 'Team' | 'Startup' | 'Other';

export type ProjectCategory =
  | 'Web Development'
  | 'Graphic Design'
  | 'Photography'
  | 'Video Editing'
  | 'UI/UX Design'
  | 'Content & Copywriting'
  | 'Marketing & Social Media'
  | 'Mobile Development';

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  organization: string;
  period: string;
  summary: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface WorkAttachment {
  id: string;
  name: string;
  url?: string;
  sizeLabel?: string;
}

export interface WorkSubmission {
  id: string;
  submittedByUserId: string;
  note: string;
  attachments: WorkAttachment[];
  submittedAt: string; // ISO
  status: 'Submitted' | 'Rework Requested' | 'Approved';
  reworkReason?: string;
  rating?: number; // 1–5
  reviewComment?: string;
  reviewedAt?: string;
}

export interface SuspensionInfo {
  suspended: boolean;
  reason?: string;
  suspendedAt?: string;
}

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  logoUrl?: string;
  logoColor: string;
  description: string;
  website?: string;
  socialLink?: string;
  universityAffiliation?: string;
  location: string;
  contactEmail: string;
  ownerId: string;
  managerIds: string[];
  createdAt: string; // YYYY-MM-DD
  suspension?: SuspensionInfo;
}

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  avatarColor: string;
  avatarUrl?: string;
  location: string;
  joinedDate: string;

  university?: string;
  department?: string;
  yearOfStudy?: string;
  bio: string;
  skills: string[];
  availability?: AvailabilityStatus;
  portfolio: PortfolioItem[];
  experience: ExperienceItem[];
  socialLinks: SocialLink[];

  // Work & rating metrics (base demo seed + live ratings from completed projects)
  completedJobsCount?: number;
  baseRating?: number; // out of 5
  baseReviewCount?: number;

  suspension?: SuspensionInfo;
}

export interface Project {
  id: string;
  title: string;
  organizationId: string;
  createdByUserId: string;
  summary: string;
  description: string;
  category: ProjectCategory;
  requiredSkills: string[];
  deliverables: string[];
  deadline: string; // YYYY-MM-DD
  workload: string;
  compensationType: CompensationType;
  compensationAmount?: number;
  compensationExchange?: string;
  compensationDisplay: string;
  status: ProjectStatus;
  createdAt: string; // YYYY-MM-DD
  completedAt?: string;
  acceptedApplicantIds: string[];
  submission?: WorkSubmission;
  suspension?: SuspensionInfo;
}

export interface Application {
  id: string;
  projectId: string;
  applicantId: string;
  message: string;
  proposedTimeline: string;
  portfolioNote?: string;
  status: ApplicationStatus;
  appliedAt: string; // YYYY-MM-DD
}

export interface NotificationItem {
  id: string;
  recipientRole: UserRole | 'all';
  recipientId?: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface ActivityEvent {
  id: string;
  actorName: string;
  action: string;
  target: string;
  timestamp: string;
  category: 'project' | 'application' | 'completion' | 'organization' | 'profile' | 'moderation';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning';
}
