import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, apiRequest, getStoredToken, setStoredToken } from '../lib/api';
import type {
  ActivityEvent,
  Application,
  ApplicationStatus,
  CompensationType,
  NotificationItem,
  Organization,
  OrganizationType,
  Project,
  ProjectCategory,
  ToastMessage,
  UserProfile,
  WorkAttachment,
} from '../types/marketplace';
import { canManageOrganization } from '../utils/format';

interface BootstrapPayload {
  currentUser: UserProfile | null;
  users: UserProfile[];
  organizations: Organization[];
  projects: Project[];
  applications: Application[];
  notifications: NotificationItem[];
  activities: ActivityEvent[];
}

interface AuthResponse {
  accessToken: string;
  user: UserProfile;
}

const FALLBACK_USER: UserProfile = {
  id: 'guest',
  role: 'user',
  name: 'Guest',
  email: '',
  avatarColor: '#15803D',
  location: 'Dhaka, Bangladesh',
  joinedDate: '',
  bio: '',
  skills: [],
  availability: 'Available',
  portfolio: [],
  experience: [],
  socialLinks: [],
};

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
  type: OrganizationType;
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

export interface SubmitWorkInput {
  projectId: string;
  note: string;
  attachments: WorkAttachment[];
}

export interface SuspensionTarget {
  entityType: 'user' | 'organization' | 'project';
  entityId: string;
  entityName: string;
  currentlySuspended: boolean;
}

type ActionResult<T = object> = Promise<({ ok: boolean; error?: string } & Partial<T>)>;

interface MarketplaceContextValue {
  currentUser: UserProfile;
  isAuthenticated: boolean;
  isLoading: boolean;
  loadError: string | null;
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
  selectedOrgId: string | null;
  isPostProjectOpen: boolean;
  postProjectDefaultOrgId: string | null;
  isOrgModalOpen: boolean;
  editingOrganizationId: string | null;
  suspendTarget: SuspensionTarget | null;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openProjectDetail: (projectId: string) => void;
  closeProjectDetail: () => void;
  openOrganizationDetail: (orgId: string) => void;
  closeOrganizationDetail: () => void;
  openPostProject: (defaultOrgId?: string) => void;
  closePostProject: () => void;
  openCreateOrganization: () => void;
  openEditOrganization: (orgId: string) => void;
  closeOrgModal: () => void;
  openSuspendModal: (target: SuspensionTarget) => void;
  closeSuspendModal: () => void;
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;

  // Auth & Actions
  refreshAll: () => Promise<void>;
  login: (email: string, password: string) => ActionResult;
  register: (input: { name: string; email: string; password: string; university?: string }) => ActionResult;
  logout: () => Promise<void>;
  createOrganization: (input: OrganizationInput) => ActionResult<{ organization: Organization }>;
  updateOrganization: (orgId: string, input: Partial<OrganizationInput>) => ActionResult;
  createProject: (input: CreateProjectInput) => ActionResult<{ project: Project }>;
  applyToProject: (input: ApplyProjectInput) => ActionResult;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) => ActionResult;
  submitProjectWork: (input: SubmitWorkInput) => ActionResult;
  requestProjectRework: (projectId: string, reason: string) => ActionResult;
  acceptAndCompleteProject: (projectId: string, rating: number, comment?: string) => ActionResult;
  markProjectCompleted: (projectId: string) => ActionResult;
  setEntitySuspension: (
    entityType: 'user' | 'organization' | 'project',
    entityId: string,
    suspend: boolean,
    reason?: string
  ) => ActionResult;
  updateCurrentUserProfile: (patch: Partial<UserProfile>) => ActionResult;
  markAllNotificationsRead: () => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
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

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modals
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [isPostProjectOpen, setIsPostProjectOpen] = useState(false);
  const [postProjectDefaultOrgId, setPostProjectDefaultOrgId] = useState<string | null>(null);
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [editingOrganizationId, setEditingOrganizationId] = useState<string | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<SuspensionTarget | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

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

  const applyBootstrap = useCallback((data: BootstrapPayload) => {
    setAuthUser(data.currentUser);
    setUsers(data.users);
    setOrganizations(data.organizations);
    setProjects(data.projects);
    setApplications(data.applications);
    setNotifications(data.notifications);
    setActivities(data.activities);
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const data = await apiRequest<BootstrapPayload>('/bootstrap');
      applyBootstrap(data);
      setLoadError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Oshunno API.';
      setLoadError(msg);
    }
  }, [applyBootstrap]);

  // Initial load: reuse stored JWT if present; otherwise hydrate public marketplace data
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest<BootstrapPayload>('/bootstrap');
        if (!active) return;
        applyBootstrap(data);
        if (!data.currentUser && getStoredToken()) {
          setStoredToken(null);
        }
        setLoadError(null);
      } catch (err) {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to connect to backend API.');
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [applyBootstrap]);

  const currentUser = authUser ?? FALLBACK_USER;
  const isAuthenticated = Boolean(authUser);

  const myOrganizations = useMemo(
    () =>
      isAuthenticated
        ? organizations.filter((org) => canManageOrganization(org, currentUser.id))
        : [],
    [organizations, currentUser.id, isAuthenticated]
  );

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const getUserById = useCallback((id: string) => users.find((u) => u.id === id), [users]);
  const getOrganizationById = useCallback(
    (id: string) => organizations.find((o) => o.id === id),
    [organizations]
  );
  const getProjectById = useCallback(
    (id: string) => projects.find((p) => p.id === id),
    [projects]
  );
  const canManageProject = useCallback(
    (project: Project, userId?: string) => {
      if (!isAuthenticated && !userId) return false;
      const targetId = userId ?? currentUser.id;
      const org = organizations.find((o) => o.id === project.organizationId);
      return canManageOrganization(org, targetId);
    },
    [organizations, currentUser.id, isAuthenticated]
  );
  const getUserApplicationForProject = useCallback(
    (projectId: string, userId?: string) => {
      if (!isAuthenticated && !userId) return undefined;
      const targetId = userId ?? currentUser.id;
      return applications.find((a) => a.projectId === projectId && a.applicantId === targetId);
    },
    [applications, currentUser.id, isAuthenticated]
  );

  const handleError = useCallback(
    (err: unknown, fallback: string) => {
      const msg = err instanceof ApiError || err instanceof Error ? err.message : fallback;
      if (err instanceof ApiError && err.status === 401) {
        setIsAuthModalOpen(true);
      }
      pushToast({ title: msg, variant: 'warning' });
      return { ok: false, error: msg };
    },
    [pushToast]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await apiRequest<AuthResponse>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        setStoredToken(res.accessToken);
        await refreshAll();
        pushToast({ title: `Signed in as ${res.user.name}`, variant: 'success' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Invalid credentials.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const register = useCallback(
    async (input: { name: string; email: string; password: string; university?: string }) => {
      try {
        const res = await apiRequest<AuthResponse>('/auth/register', {
          method: 'POST',
          body: JSON.stringify(input),
        });
        setStoredToken(res.accessToken);
        await refreshAll();
        pushToast({ title: `Welcome, ${res.user.name}`, variant: 'success' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Could not create account.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const logout = useCallback(async () => {
    setStoredToken(null);
    await refreshAll();
    pushToast({ title: 'Signed out' });
  }, [refreshAll, pushToast]);

  const createOrganization = useCallback(
    async (input: OrganizationInput) => {
      try {
        const org = await apiRequest<Organization>('/organizations', {
          method: 'POST',
          body: JSON.stringify(input),
        });
        await refreshAll();
        pushToast({ title: 'Organization created', description: org.name, variant: 'success' });
        return { ok: true, organization: org };
      } catch (err) {
        return handleError(err, 'Could not create organization.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const updateOrganization = useCallback(
    async (orgId: string, input: Partial<OrganizationInput>) => {
      try {
        const org = await apiRequest<Organization>(`/organizations/${orgId}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        });
        await refreshAll();
        pushToast({ title: 'Organization updated', description: org.name, variant: 'success' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Could not update organization.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const createProject = useCallback(
    async (input: CreateProjectInput) => {
      try {
        const project = await apiRequest<Project>('/projects', {
          method: 'POST',
          body: JSON.stringify(input),
        });
        await refreshAll();
        pushToast({ title: 'Project published', description: project.title, variant: 'success' });
        return { ok: true, project };
      } catch (err) {
        return handleError(err, 'Could not publish project.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const applyToProject = useCallback(
    async (input: ApplyProjectInput) => {
      try {
        await apiRequest(`/projects/${input.projectId}/apply`, {
          method: 'POST',
          body: JSON.stringify({
            message: input.message,
            proposedTimeline: input.proposedTimeline,
            portfolioNote: input.portfolioNote,
          }),
        });
        await refreshAll();
        pushToast({ title: 'Application submitted', variant: 'success' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Could not submit application.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const updateApplicationStatus = useCallback(
    async (applicationId: string, status: ApplicationStatus) => {
      try {
        await apiRequest(`/applications/${applicationId}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        });
        await refreshAll();
        pushToast({ title: `Application ${status}`, variant: status === 'Accepted' ? 'success' : 'default' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Could not update application.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const submitProjectWork = useCallback(
    async (input: SubmitWorkInput) => {
      try {
        await apiRequest(`/projects/${input.projectId}/submit`, {
          method: 'POST',
          body: JSON.stringify({ note: input.note, attachments: input.attachments }),
        });
        await refreshAll();
        pushToast({ title: 'Work submitted', variant: 'success' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Could not submit work.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const requestProjectRework = useCallback(
    async (projectId: string, reason: string) => {
      try {
        await apiRequest(`/projects/${projectId}/rework`, {
          method: 'POST',
          body: JSON.stringify({ reason }),
        });
        await refreshAll();
        pushToast({ title: 'Rework requested', variant: 'warning' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Could not request rework.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const acceptAndCompleteProject = useCallback(
    async (projectId: string, rating: number, comment?: string) => {
      try {
        await apiRequest(`/projects/${projectId}/complete`, {
          method: 'POST',
          body: JSON.stringify({ rating, comment }),
        });
        await refreshAll();
        pushToast({ title: `Completed & rated ${rating}/5`, variant: 'success' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Could not complete project.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const markProjectCompleted = useCallback(
    (projectId: string) => acceptAndCompleteProject(projectId, 5, 'Completed'),
    [acceptAndCompleteProject]
  );

  const setEntitySuspension = useCallback(
    async (
      entityType: 'user' | 'organization' | 'project',
      entityId: string,
      suspend: boolean,
      reason?: string
    ) => {
      try {
        await apiRequest('/admin/suspend', {
          method: 'PATCH',
          body: JSON.stringify({ entityType, entityId, suspend, reason }),
        });
        await refreshAll();
        pushToast({
          title: suspend ? `Suspended ${entityType}` : `Restored ${entityType}`,
          variant: suspend ? 'warning' : 'success',
        });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Moderation action failed.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const updateCurrentUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      try {
        await apiRequest<UserProfile>('/users/me', {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        await refreshAll();
        pushToast({ title: 'Profile updated', variant: 'success' });
        return { ok: true };
      } catch (err) {
        return handleError(err, 'Could not save profile.');
      }
    },
    [refreshAll, pushToast, handleError]
  );

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  }, []);

  const markNotificationRead = useCallback(async (notificationId: string) => {
    try {
      await apiRequest(`/notifications/${notificationId}/read`, { method: 'PATCH' });
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      currentUser,
      isAuthenticated,
      isLoading,
      loadError,
      users,
      organizations,
      myOrganizations,
      projects,
      applications,
      notifications,
      unreadNotificationCount,
      activities,
      toasts,
      selectedProjectId,
      selectedOrgId,
      isPostProjectOpen,
      postProjectDefaultOrgId,
      isOrgModalOpen,
      editingOrganizationId,
      suspendTarget,
      isAuthModalOpen,
      authModalMode,
      openProjectDetail: (id) => setSelectedProjectId(id),
      closeProjectDetail: () => setSelectedProjectId(null),
      openOrganizationDetail: (id) => setSelectedOrgId(id),
      closeOrganizationDetail: () => setSelectedOrgId(null),
      openPostProject: (defaultOrgId) => {
        if (!isAuthenticated) {
          setAuthModalMode('login');
          setIsAuthModalOpen(true);
          return;
        }
        setPostProjectDefaultOrgId(defaultOrgId ?? null);
        setIsPostProjectOpen(true);
      },
      closePostProject: () => {
        setIsPostProjectOpen(false);
        setPostProjectDefaultOrgId(null);
      },
      openCreateOrganization: () => {
        if (!isAuthenticated) {
          setAuthModalMode('login');
          setIsAuthModalOpen(true);
          return;
        }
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
      openSuspendModal: (target) => setSuspendTarget(target),
      closeSuspendModal: () => setSuspendTarget(null),
      openAuthModal: (mode = 'login') => {
        setAuthModalMode(mode);
        setIsAuthModalOpen(true);
      },
      closeAuthModal: () => setIsAuthModalOpen(false),
      refreshAll,
      login,
      register,
      logout,
      createOrganization,
      updateOrganization,
      createProject,
      applyToProject,
      updateApplicationStatus,
      submitProjectWork,
      requestProjectRework,
      acceptAndCompleteProject,
      markProjectCompleted,
      setEntitySuspension,
      updateCurrentUserProfile,
      markAllNotificationsRead,
      markNotificationRead,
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
      isAuthenticated,
      isLoading,
      loadError,
      users,
      organizations,
      myOrganizations,
      projects,
      applications,
      notifications,
      unreadNotificationCount,
      activities,
      toasts,
      selectedProjectId,
      selectedOrgId,
      isPostProjectOpen,
      postProjectDefaultOrgId,
      isOrgModalOpen,
      editingOrganizationId,
      suspendTarget,
      isAuthModalOpen,
      authModalMode,
      refreshAll,
      login,
      register,
      logout,
      createOrganization,
      updateOrganization,
      createProject,
      applyToProject,
      updateApplicationStatus,
      submitProjectWork,
      requestProjectRework,
      acceptAndCompleteProject,
      markProjectCompleted,
      setEntitySuspension,
      updateCurrentUserProfile,
      markAllNotificationsRead,
      markNotificationRead,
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
