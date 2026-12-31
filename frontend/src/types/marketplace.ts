export type UserRole = 'user' | 'admin';

export type CompensationType = 'Monetary' | 'Barter' | 'Hybrid' | 'Voluntary';

export type ProjectStatus = 'Open' | 'In Progress' | 'Completed';

export type ApplicationStatus = 'Pending' | 'Accepted' | 'Rejected';

export type AvailabilityStatus = 'Available' | 'Limited' | 'Busy';

export type OrganizationType =
  | 'Business / Startup'
  | 'Clothing Brand'
  | 'University Club'
  | 'Student-Led Business'
  | 'Small Business'
  | 'Team / Group';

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

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType | string;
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

  // Talent profile fields (available to every regular user)
  university?: string;
  department?: string;
  yearOfStudy?: string;
  bio: string;
  skills: string[];
  availability?: AvailabilityStatus;
  portfolio: PortfolioItem[];
  experience: ExperienceItem[];
  socialLinks: SocialLink[];
  completedDemoProjects?: number;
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
  compensationAmount?: number; // BDT for Monetary / Hybrid
  compensationExchange?: string; // Description for Barter / Hybrid
  compensationDisplay: string;
  status: ProjectStatus;
  createdAt: string; // ISO date
  completedAt?: string;
  acceptedApplicantIds: string[];
}

export interface Application {
  id: string;
  projectId: string;
  applicantId: string;
  message: string;
  proposedTimeline: string;
  portfolioNote?: string;
  status: ApplicationStatus;
  appliedAt: string; // ISO date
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
  category: 'project' | 'application' | 'completion' | 'organization' | 'profile';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning';
}
