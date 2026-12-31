import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEMO_USER_IDS,
  SEED_ACTIVITIES,
  SEED_APPLICATIONS,
  SEED_NOTIFICATIONS,
  SEED_ORGANIZATIONS,
  SEED_PROJECTS,
  SEED_USERS,
} from '../data/seed';
import type {
  ActivityEvent,
  Application,
  ApplicationStatus,
  CompensationType,
  NotificationItem,
  Organization,
  Project,
  ProjectCategory,
  ProjectStatus,
  ToastMessage,
  UserProfile,
  UserRole,
} from '../types/marketplace';
import { buildCompensationDisplay, canManageOrganization } from '../utils/format';

const STORAGE_KEY = 'oshunno-marketplace-v2';

interface PersistedState {
  activeUserId: string;
  users: UserProfile[];
  organizations: Organization[];
  projects: Project[];
  applications: Application[];
  notifications: NotificationItem[];
  activities: ActivityEvent[];
}

export interface CreateProjectInput {
  title: string;
  organizationId: string;
  summary: string;
  description: string;
  category: ProjectCategory;
  requiredSkills: string[];
  deliverables: string[];
  deadline: string;
  workload: string;
  compensationType: CompensationType;
  compensationAmount?: number;
  compensationExchange?: string;
}

export interface OrganizationInput {
  name: string;
  type: string;
  logoUrl?: string;
  logoColor: string;
  description: string;
  website?: string;
  socialLink?: string;
  universityAffiliation?: string;
  location: string;
  contactEmail: string;
}

export interface ApplyProjectInput {
  projectId: string;
  message: string;
  proposedTimeline: string;
  portfolioNote?: string;
}

interface MarketplaceContextValue {
  currentUser: UserProfile;
  users: UserProfile[];
  organizations: Organization[];
  myOrganizations: Organization[];
  projects: Project[];
  applications: Application[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  activities: ActivityEvent[];
  toasts: ToastMessage[];

  // Modals
  selectedProjectId: string | null;
  isPostProjectOpen: boolean;
  postProjectDefaultOrgId: string | null;
  isOrgModalOpen: boolean;
  editingOrganizationId: string | null;
  openProjectDetail: (projectId: string) => void;
  closeProjectDetail: () => void;
  openPostProject: (defaultOrgId?: string) => void;
  closePostProject: () => void;
  openCreateOrganization: () => void;
  openEditOrganization: (orgId: string) => void;
  closeOrgModal: () => void;

  // Actions
  switchRole: (role: UserRole) => void;
  createOrganization: (input: OrganizationInput) => Organization;
  updateOrganization: (orgId: string, input: Partial<OrganizationInput>) => { ok: boolean; error?: string };
  createProject: (input: CreateProjectInput) => { ok: boolean; project?: Project; error?: string };
  applyToProject: (input: ApplyProjectInput) => { ok: boolean; error?: string };
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) => { ok: boolean; error?: string };
  markProjectCompleted: (projectId: string) => { ok: boolean; error?: string };
  updateCurrentUserProfile: (patch: Partial<UserProfile>) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (notificationId: string) => void;
  resetDemoData: () => void;
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;

  // Helpers
  getUserById: (id: string) => UserProfile | undefined;
  getOrganizationById: (id: string) => Organization | undefined;
  getProjectById: (id: string) => Project | undefined;
  getUserApplicationForProject: (projectId: string, userId?: string) => Application | undefined;
  canManageProject: (project: Project, userId?: string) => boolean;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

function getSeedState(): PersistedState {
  return {
    activeUserId: DEMO_USER_IDS.user,
    users: SEED_USERS,
    organizations: SEED_ORGANIZATIONS,
    projects: SEED_PROJECTS,
    applications: SEED_APPLICATIONS,
    notifications: SEED_NOTIFICATIONS,
    activities: SEED_ACTIVITIES,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getSeedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (
      !parsed.users ||
      !parsed.organizations ||
      !parsed.projects ||
      !parsed.applications ||
      !parsed.activeUserId
    ) {
      return getSeedState();
    }
    return {
      activeUserId: parsed.activeUserId,
      users: parsed.users,
      organizations: parsed.organizations,
      projects: parsed.projects,
      applications: parsed.applications,
      notifications: parsed.notifications ?? SEED_NOTIFICATIONS,
      activities: parsed.activities ?? SEED_ACTIVITIES,
    };
  } catch {
    return getSeedState();
  }
}

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isPostProjectOpen, setIsPostProjectOpen] = useState(false);
  const [postProjectDefaultOrgId, setPostProjectDefaultOrgId] = useState<string | null>(null);
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [editingOrganizationId, setEditingOrganizationId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / privacy errors in demo mode.
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const currentUser = useMemo(() => {
    return state.users.find((u) => u.id === state.activeUserId) ?? state.users[0];
  }, [state.users, state.activeUserId]);

  const myOrganizations = useMemo(() => {
    return state.organizations.filter((org) => canManageOrganization(org, currentUser.id));
  }, [state.organizations, currentUser.id]);

  const userNotifications = useMemo(() => {
    return state.notifications.filter(
      (n) =>
        n.recipientId === currentUser.id ||
        n.recipientRole === 'all' ||
        (currentUser.role === 'admin' && n.recipientRole === 'admin')
    );
  }, [state.notifications, currentUser.id, currentUser.role]);

  const unreadNotificationCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications]
  );

  const getOrganizationById = useCallback(
    (id: string) => state.organizations.find((o) => o.id === id),
    [state.organizations]
  );

  const getUserById = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users]
  );

  const getProjectById = useCallback(
    (id: string) => state.projects.find((p) => p.id === id),
    [state.projects]
  );

  const canManageProject = useCallback(
    (project: Project, userId?: string) => {
      const targetId = userId ?? currentUser.id;
      const org = state.organizations.find((o) => o.id === project.organizationId);
      return canManageOrganization(org, targetId);
    },
    [state.organizations, currentUser.id]
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      const targetId = DEMO_USER_IDS[role];
      setState((prev) => ({ ...prev, activeUserId: targetId }));
      const targetUser = state.users.find((u) => u.id === targetId);
      pushToast({
        title: `Viewing as ${role === 'admin' ? 'Admin' : 'User'}`,
        description: targetUser?.name,
      });
    },
    [state.users, pushToast]
  );

  const createOrganization = useCallback(
    (input: OrganizationInput): Organization => {
      const now = new Date().toISOString();
      const newOrg: Organization = {
        id: `org-${Date.now()}`,
        name: input.name.trim(),
        type: input.type.trim(),
        logoUrl: input.logoUrl?.trim() || undefined,
        logoColor: input.logoColor || '#15803D',
        description: input.description.trim(),
        website: input.website?.trim() || undefined,
        socialLink: input.socialLink?.trim() || undefined,
        universityAffiliation: input.universityAffiliation?.trim() || undefined,
        location: input.location.trim(),
        contactEmail: input.contactEmail.trim() || currentUser.email,
        ownerId: currentUser.id,
        managerIds: [],
        createdAt: now.slice(0, 10),
      };

      const activity: ActivityEvent = {
        id: `act-${Date.now()}`,
        actorName: currentUser.name,
        action: 'created organization',
        target: newOrg.name,
        timestamp: now,
        category: 'organization',
      };

      setState((prev) => ({
        ...prev,
        organizations: [newOrg, ...prev.organizations],
        activities: [activity, ...prev.activities].slice(0, 20),
      }));

      pushToast({
        title: 'Organization created',
        description: `${newOrg.name} is ready to publish projects.`,
        variant: 'success',
      });
      return newOrg;
    },
    [currentUser, pushToast]
  );

  const updateOrganization = useCallback(
    (orgId: string, input: Partial<OrganizationInput>): { ok: boolean; error?: string } => {
      const org = state.organizations.find((o) => o.id === orgId);
      if (!org) return { ok: false, error: 'Organization not found.' };
      if (!canManageOrganization(org, currentUser.id)) {
        return { ok: false, error: 'Not authorized to edit this organization.' };
      }

      setState((prev) => ({
        ...prev,
        organizations: prev.organizations.map((o) =>
          o.id === orgId
            ? {
                ...o,
                ...input,
                name: input.name !== undefined ? input.name.trim() : o.name,
                type: input.type !== undefined ? input.type.trim() : o.type,
                description:
                  input.description !== undefined ? input.description.trim() : o.description,
                logoUrl:
                  input.logoUrl !== undefined ? input.logoUrl.trim() || undefined : o.logoUrl,
                website:
                  input.website !== undefined ? input.website.trim() || undefined : o.website,
                socialLink:
                  input.socialLink !== undefined
                    ? input.socialLink.trim() || undefined
                    : o.socialLink,
                universityAffiliation:
                  input.universityAffiliation !== undefined
                    ? input.universityAffiliation.trim() || undefined
                    : o.universityAffiliation,
                location: input.location !== undefined ? input.location.trim() : o.location,
                contactEmail:
                  input.contactEmail !== undefined ? input.contactEmail.trim() : o.contactEmail,
              }
            : o
        ),
      }));

      pushToast({
        title: 'Organization updated',
        description: input.name?.trim() || org.name,
        variant: 'success',
      });
      return { ok: true };
    },
    [state.organizations, currentUser.id, pushToast]
  );

  const createProject = useCallback(
    (input: CreateProjectInput): { ok: boolean; project?: Project; error?: string } => {
      const org = state.organizations.find((o) => o.id === input.organizationId);
      if (!org) return { ok: false, error: 'Select an organization first.' };
      if (!canManageOrganization(org, currentUser.id)) {
        return { ok: false, error: 'You cannot publish under this organization.' };
      }

      const now = new Date().toISOString();
      const newProject: Project = {
        id: `proj-${Date.now()}`,
        title: input.title.trim(),
        organizationId: org.id,
        createdByUserId: currentUser.id,
        summary: input.summary.trim() || input.description.trim().slice(0, 120),
        description: input.description.trim(),
        category: input.category,
        requiredSkills: input.requiredSkills,
        deliverables: input.deliverables,
        deadline: input.deadline,
        workload: input.workload.trim() || 'Flexible schedule',
        compensationType: input.compensationType,
        compensationAmount: input.compensationAmount,
        compensationExchange: input.compensationExchange?.trim(),
        compensationDisplay: buildCompensationDisplay(
          input.compensationType,
          input.compensationAmount,
          input.compensationExchange
        ),
        status: 'Open',
        createdAt: now.slice(0, 10),
        acceptedApplicantIds: [],
      };

      const activity: ActivityEvent = {
        id: `act-${Date.now()}`,
        actorName: org.name,
        action: 'published',
        target: newProject.title,
        timestamp: now,
        category: 'project',
      };

      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        recipientRole: 'admin',
        recipientId: DEMO_USER_IDS.admin,
        title: 'New project published',
        description: `${newProject.title} under ${org.name}.`,
        createdAt: now,
        read: false,
        link: '/explore',
      };

      setState((prev) => ({
        ...prev,
        projects: [newProject, ...prev.projects],
        activities: [activity, ...prev.activities].slice(0, 20),
        notifications: [notif, ...prev.notifications],
      }));

      pushToast({
        title: 'Project published',
        description: `${newProject.title} · ${org.name}`,
        variant: 'success',
      });

      return { ok: true, project: newProject };
    },
    [state.organizations, currentUser.id, pushToast]
  );

  const applyToProject = useCallback(
    (input: ApplyProjectInput): { ok: boolean; error?: string } => {
      const project = state.projects.find((p) => p.id === input.projectId);
      if (!project) return { ok: false, error: 'Project not found.' };
      const org = state.organizations.find((o) => o.id === project.organizationId);
      if (canManageOrganization(org, currentUser.id)) {
        return { ok: false, error: 'You cannot apply to your own organization’s project.' };
      }
      if (project.status === 'Completed') {
        return { ok: false, error: 'This project is completed.' };
      }
      const duplicate = state.applications.some(
        (a) => a.projectId === input.projectId && a.applicantId === currentUser.id
      );
      if (duplicate) {
        return { ok: false, error: 'You have already applied to this project.' };
      }

      const now = new Date().toISOString();
      const newApp: Application = {
        id: `app-${Date.now()}`,
        projectId: input.projectId,
        applicantId: currentUser.id,
        message: input.message.trim(),
        proposedTimeline: input.proposedTimeline.trim(),
        portfolioNote: input.portfolioNote?.trim(),
        status: 'Pending',
        appliedAt: now.slice(0, 10),
      };

      const ownerRecipients = org ? Array.from(new Set([org.ownerId, ...org.managerIds])) : [];
      const ownerNotifs: NotificationItem[] = ownerRecipients.map((uid) => ({
        id: `notif-${Date.now()}-${uid}`,
        recipientRole: 'user',
        recipientId: uid,
        title: 'New applicant received',
        description: `${currentUser.name} applied to ${project.title}.`,
        createdAt: now,
        read: false,
        link: '/my-projects',
      }));

      const activity: ActivityEvent = {
        id: `act-${Date.now()}`,
        actorName: currentUser.name,
        action: 'applied to',
        target: project.title,
        timestamp: now,
        category: 'application',
      };

      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
        notifications: [...ownerNotifs, ...prev.notifications],
        activities: [activity, ...prev.activities].slice(0, 20),
      }));

      pushToast({
        title: 'Application submitted',
        description: org ? org.name : project.title,
        variant: 'success',
      });
      return { ok: true };
    },
    [state.projects, state.organizations, state.applications, currentUser, pushToast]
  );

  const updateApplicationStatus = useCallback(
    (applicationId: string, status: ApplicationStatus): { ok: boolean; error?: string } => {
      const app = state.applications.find((a) => a.id === applicationId);
      if (!app) return { ok: false, error: 'Application not found.' };
      const project = state.projects.find((p) => p.id === app.projectId);
      if (!project) return { ok: false, error: 'Project not found.' };
      const org = state.organizations.find((o) => o.id === project.organizationId);
      if (!canManageOrganization(org, currentUser.id)) {
        return { ok: false, error: 'Only organization owners or managers can update applications.' };
      }

      const applicant = state.users.find((u) => u.id === app.applicantId);
      const now = new Date().toISOString();

      setState((prev) => {
        const nextApps = prev.applications.map((a) =>
          a.id === applicationId ? { ...a, status } : a
        );
        const nextProjects = prev.projects.map((p) => {
          if (p.id !== project.id) return p;
          const acceptedSet = new Set(p.acceptedApplicantIds);
          if (status === 'Accepted') acceptedSet.add(app.applicantId);
          else acceptedSet.delete(app.applicantId);
          const nextAccepted = Array.from(acceptedSet);
          const nextStatus: ProjectStatus =
            p.status === 'Completed'
              ? 'Completed'
              : nextAccepted.length > 0
                ? 'In Progress'
                : 'Open';
          return { ...p, acceptedApplicantIds: nextAccepted, status: nextStatus };
        });

        const notif: NotificationItem = {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          recipientRole: 'user',
          recipientId: app.applicantId,
          title: `Application ${status.toLowerCase()}`,
          description: `${project.title} · ${org?.name ?? ''}`,
          createdAt: now,
          read: false,
          link: '/applications',
        };

        const activity: ActivityEvent = {
          id: `act-${Date.now()}`,
          actorName: org?.name || currentUser.name,
          action: status === 'Accepted' ? 'accepted an applicant for' : 'updated an application on',
          target: project.title,
          timestamp: now,
          category: 'application',
        };

        return {
          ...prev,
          applications: nextApps,
          projects: nextProjects,
          notifications: [notif, ...prev.notifications],
          activities: [activity, ...prev.activities].slice(0, 20),
        };
      });

      pushToast({
        title: `Application ${status}`,
        description: applicant ? `${applicant.name} · ${project.title}` : project.title,
        variant: status === 'Accepted' ? 'success' : 'default',
      });

      return { ok: true };
    },
    [state.applications, state.projects, state.organizations, state.users, currentUser, pushToast]
  );

  const markProjectCompleted = useCallback(
    (projectId: string): { ok: boolean; error?: string } => {
      const project = state.projects.find((p) => p.id === projectId);
      if (!project) return { ok: false, error: 'Project not found.' };
      const org = state.organizations.find((o) => o.id === project.organizationId);
      if (!canManageOrganization(org, currentUser.id)) {
        return { ok: false, error: 'Only organization owners or managers can complete this project.' };
      }
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, status: 'Completed', completedAt: now.slice(0, 10) } : p
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            actorName: org?.name || currentUser.name,
            action: 'completed',
            target: project.title,
            timestamp: now,
            category: 'completion' as const,
          },
          ...prev.activities,
        ].slice(0, 20),
      }));

      pushToast({
        title: 'Project completed',
        description: project.title,
        variant: 'success',
      });
      return { ok: true };
    },
    [state.projects, state.organizations, currentUser, pushToast]
  );

  const updateCurrentUserProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.activeUserId ? { ...u, ...patch } : u)),
        activities: [
          {
            id: `act-${Date.now()}`,
            actorName: patch.name ?? currentUser.name,
            action: 'updated profile',
            target: patch.university || currentUser.name,
            timestamp: now,
            category: 'profile' as const,
          },
          ...prev.activities,
        ].slice(0, 20),
      }));
      pushToast({ title: 'Profile updated', variant: 'success' });
    },
    [currentUser.name, pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientId === currentUser.id ||
        n.recipientRole === 'all' ||
        (currentUser.role === 'admin' && n.recipientRole === 'admin')
          ? { ...n, read: true }
          : n
      ),
    }));
  }, [currentUser.id, currentUser.role]);

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = getSeedState();
    setState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast({ title: 'Demo data reset' });
  }, [pushToast]);

  const getUserApplicationForProject = useCallback(
    (projectId: string, userId?: string) => {
      const targetId = userId ?? currentUser.id;
      return state.applications.find(
        (a) => a.projectId === projectId && a.applicantId === targetId
      );
    },
    [state.applications, currentUser.id]
  );

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      currentUser,
      users: state.users,
      organizations: state.organizations,
      myOrganizations,
      projects: state.projects,
      applications: state.applications,
      notifications: userNotifications,
      unreadNotificationCount,
      activities: state.activities,
      toasts,
      selectedProjectId,
      isPostProjectOpen,
      postProjectDefaultOrgId,
      isOrgModalOpen,
      editingOrganizationId,
      openProjectDetail: (id) => setSelectedProjectId(id),
      closeProjectDetail: () => setSelectedProjectId(null),
      openPostProject: (defaultOrgId) => {
        setPostProjectDefaultOrgId(defaultOrgId ?? null);
        setIsPostProjectOpen(true);
      },
      closePostProject: () => {
        setIsPostProjectOpen(false);
        setPostProjectDefaultOrgId(null);
      },
      openCreateOrganization: () => {
        setEditingOrganizationId(null);
        setIsOrgModalOpen(true);
      },
      openEditOrganization: (orgId) => {
        setEditingOrganizationId(orgId);
        setIsOrgModalOpen(true);
      },
      closeOrgModal: () => {
        setIsOrgModalOpen(false);
        setEditingOrganizationId(null);
      },
      switchRole,
      createOrganization,
      updateOrganization,
      createProject,
      applyToProject,
      updateApplicationStatus,
      markProjectCompleted,
      updateCurrentUserProfile,
      markAllNotificationsRead,
      markNotificationRead,
      resetDemoData,
      dismissToast,
      pushToast,
      getUserById,
      getOrganizationById,
      getProjectById,
      getUserApplicationForProject,
      canManageProject,
    }),
    [
      currentUser,
      state,
      myOrganizations,
      userNotifications,
      unreadNotificationCount,
      toasts,
      selectedProjectId,
      isPostProjectOpen,
      postProjectDefaultOrgId,
      isOrgModalOpen,
      editingOrganizationId,
      switchRole,
      createOrganization,
      updateOrganization,
      createProject,
      applyToProject,
      updateApplicationStatus,
      markProjectCompleted,
      updateCurrentUserProfile,
      markAllNotificationsRead,
      markNotificationRead,
      resetDemoData,
      dismissToast,
      pushToast,
      getUserById,
      getOrganizationById,
      getProjectById,
      getUserApplicationForProject,
      canManageProject,
    ]
  );

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return ctx;
}
