// Clean API response mappers matching the exact frontend TypeScript shapes.

function toSuspension(suspended: boolean, reason: string | null, suspendedAt: Date | null) {
  if (!suspended) return undefined;
  return {
    suspended: true,
    reason: reason ?? undefined,
    suspendedAt: suspendedAt?.toISOString(),
  };
}

export function mapUser(user: any) {
  return {
    id: user.id,
    role: user.role as 'user' | 'admin',
    name: user.name,
    email: user.email,
    avatarColor: user.avatarColor,
    avatarUrl: user.avatarUrl ?? undefined,
    location: user.location,
    joinedDate: user.joinedDate,
    university: user.university ?? undefined,
    department: user.department ?? undefined,
    yearOfStudy: user.yearOfStudy ?? undefined,
    bio: user.bio,
    skills: user.skills ?? [],
    availability: user.availability ?? 'Available',
    portfolio: Array.isArray(user.portfolio) ? user.portfolio : [],
    experience: Array.isArray(user.experience) ? user.experience : [],
    socialLinks: Array.isArray(user.socialLinks) ? user.socialLinks : [],
    completedJobsCount: user.completedJobsCount ?? 0,
    baseRating: user.baseRating ?? 0,
    baseReviewCount: user.baseReviewCount ?? 0,
    suspension: toSuspension(user.suspended, user.suspensionReason, user.suspendedAt),
  };
}

export function mapOrganization(org: any) {
  return {
    id: org.id,
    name: org.name,
    type: org.type,
    logoUrl: org.logoUrl ?? undefined,
    logoColor: org.logoColor,
    description: org.description,
    website: org.website ?? undefined,
    socialLink: org.socialLink ?? undefined,
    universityAffiliation: org.universityAffiliation ?? undefined,
    location: org.location,
    contactEmail: org.contactEmail,
    ownerId: org.ownerId,
    managerIds: Array.isArray(org.managers) ? org.managers.map((m: { id: string }) => m.id) : [],
    createdAt: org.createdAt instanceof Date ? org.createdAt.toISOString().slice(0, 10) : String(org.createdAt),
    suspension: toSuspension(org.suspended, org.suspensionReason, org.suspendedAt),
  };
}

export function mapProjectStatus(status: string): 'Open' | 'In Progress' | 'Completed' {
  if (status === 'InProgress') return 'In Progress';
  if (status === 'Completed') return 'Completed';
  return 'Open';
}

export function mapSubmissionStatus(
  status: string
): 'Submitted' | 'Rework Requested' | 'Approved' {
  if (status === 'ReworkRequested') return 'Rework Requested';
  if (status === 'Approved') return 'Approved';
  return 'Submitted';
}

export function mapProject(project: any) {
  return {
    id: project.id,
    title: project.title,
    organizationId: project.organizationId,
    createdByUserId: project.createdByUserId,
    summary: project.summary,
    description: project.description,
    category: project.category,
    requiredSkills: project.requiredSkills ?? [],
    deliverables: project.deliverables ?? [],
    deadline: project.deadline,
    workload: project.workload,
    compensationType: project.compensationType,
    compensationAmount: project.compensationAmount ?? undefined,
    compensationExchange: project.compensationExchange ?? undefined,
    compensationDisplay: project.compensationDisplay,
    status: mapProjectStatus(project.status),
    createdAt:
      project.createdAt instanceof Date
        ? project.createdAt.toISOString().slice(0, 10)
        : String(project.createdAt),
    completedAt: project.completedAt ?? undefined,
    acceptedApplicantIds: project.acceptedApplicantIds ?? [],
    submission: project.submission
      ? {
          id: project.submission.id,
          submittedByUserId: project.submission.submittedByUserId,
          note: project.submission.note,
          attachments: Array.isArray(project.submission.attachments)
            ? project.submission.attachments
            : [],
          submittedAt:
            project.submission.submittedAt instanceof Date
              ? project.submission.submittedAt.toISOString()
              : String(project.submission.submittedAt),
          status: mapSubmissionStatus(project.submission.status),
          reworkReason: project.submission.reworkReason ?? undefined,
          rating: project.submission.rating ?? undefined,
          reviewComment: project.submission.reviewComment ?? undefined,
          reviewedAt: project.submission.reviewedAt
            ? project.submission.reviewedAt.toISOString()
            : undefined,
        }
      : undefined,
    suspension: toSuspension(
      project.suspended,
      project.suspensionReason,
      project.suspendedAt
    ),
  };
}

export function mapApplication(app: any) {
  return {
    id: app.id,
    projectId: app.projectId,
    applicantId: app.applicantId,
    message: app.message,
    proposedTimeline: app.proposedTimeline,
    portfolioNote: app.portfolioNote ?? undefined,
    status: app.status,
    appliedAt:
      app.appliedAt instanceof Date
        ? app.appliedAt.toISOString().slice(0, 10)
        : String(app.appliedAt),
  };
}

export function mapNotification(n: any) {
  return {
    id: n.id,
    recipientRole: n.recipientRole,
    recipientId: n.recipientId ?? undefined,
    title: n.title,
    description: n.description,
    read: n.read,
    link: n.link ?? undefined,
    createdAt: n.createdAt instanceof Date ? n.createdAt.toISOString() : String(n.createdAt),
  };
}

export function mapActivity(a: any) {
  return {
    id: a.id,
    actorName: a.actorName,
    action: a.action,
    target: a.target,
    category: a.category,
    timestamp: a.timestamp instanceof Date ? a.timestamp.toISOString() : String(a.timestamp),
  };
}

