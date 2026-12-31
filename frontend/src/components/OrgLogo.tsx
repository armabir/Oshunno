import { useState } from 'react';
import { getInitials } from '../utils/format';

interface OrgLogoProps {
  name: string;
  logoUrl?: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<OrgLogoProps['size']>, string> = {
  xs: 'h-6 w-6 rounded-md text-[10px]',
  sm: 'h-8 w-8 rounded-lg text-[11px]',
  md: 'h-10 w-10 rounded-xl text-xs',
  lg: 'h-12 w-12 rounded-xl text-sm',
  xl: 'h-16 w-16 rounded-2xl text-lg',
};

export function OrgLogo({
  name,
  logoUrl,
  color = '#15803D',
  size = 'md',
  className = '',
}: OrgLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (logoUrl && !imgFailed) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        onError={() => setImgFailed(true)}
        className={`shrink-0 border border-[var(--border-subtle)] bg-[var(--bg-surface)] object-cover ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center font-display font-bold text-white ring-1 ring-black/5 dark:ring-white/10 ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}

