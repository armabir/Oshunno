import type { CompensationType, Organization, UserProfile } from '../types/marketplace';

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'OS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-IN')}`;
}

export function buildCompensationDisplay(
  type: CompensationType,
  amount?: number,
  exchange?: string
): string {
  if (type === 'Monetary') {
    return amount && amount > 0 ? formatBDT(amount) : 'Paid (TBD)';
  }
  if (type === 'Barter') {
    return exchange?.trim() || 'Product or service exchange';
  }
  if (type === 'Hybrid') {
    const cash = amount && amount > 0 ? formatBDT(amount) : '';
    const extra = exchange?.trim() || '';
    if (cash && extra) return `${cash} + ${extra}`;
    return cash || extra || 'Hybrid compensation';
  }
  return 'Voluntary (unpaid)';
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function formatDeadlineLabel(dateStr: string): string {
  const days = daysUntil(dateStr);
  if (days < 0) return `Ended ${formatShortDate(dateStr)}`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days <= 14) return `${days}d left`;
  return formatShortDate(dateStr);
}

export interface CompletionResult {
  percent: number;
  missing: string[];
}

export function calculateTalentCompletion(user: UserProfile): CompletionResult {
  const checks: Array<{ label: string; ok: boolean }> = [
    { label: 'Name & email', ok: Boolean(user.name.trim() && user.email.trim()) },
    { label: 'University & department', ok: Boolean(user.university?.trim() && user.department?.trim()) },
    { label: 'Bio', ok: user.bio.trim().length >= 20 },
    { label: '3+ skills', ok: user.skills.length >= 3 },
    { label: 'Portfolio link', ok: user.portfolio.length >= 1 },
    { label: 'Experience', ok: user.experience.length >= 1 },
    { label: 'Availability', ok: Boolean(user.availability) },
    { label: 'Social link', ok: user.socialLinks.length >= 1 },
  ];
  const done = checks.filter((c) => c.ok).length;
  return {
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
}

export function calculateSingleOrgCompletion(org: Organization): CompletionResult {
  const checks: Array<{ label: string; ok: boolean }> = [
    { label: 'Name & type', ok: Boolean(org.name.trim() && org.type.trim()) },
    { label: 'Logo', ok: Boolean(org.logoUrl?.trim()) },
    { label: 'Description', ok: org.description.trim().length >= 20 },
    { label: 'Website or social', ok: Boolean(org.website?.trim() || org.socialLink?.trim()) },
    { label: 'Contact email', ok: Boolean(org.contactEmail.trim()) },
    { label: 'Location', ok: Boolean(org.location.trim()) },
  ];
  const done = checks.filter((c) => c.ok).length;
  return {
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
}

export function calculateOrganizationSetupCompletion(
  userOrgs: Organization[]
): CompletionResult {
  if (userOrgs.length === 0) {
    return {
      percent: 0,
      missing: ['Create an organization'],
    };
  }
  const scored = userOrgs.map((org) => calculateSingleOrgCompletion(org));
  scored.sort((a, b) => b.percent - a.percent);
  return scored[0];
}

export function canManageOrganization(org: Organization | undefined, userId: string): boolean {
  if (!org) return false;
  return org.ownerId === userId || org.managerIds.includes(userId);
}

export function compensationLabel(type: CompensationType): string {
  if (type === 'Barter') return 'Barter / Exchange';
  return type;
}
