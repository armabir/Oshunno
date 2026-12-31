import { useState } from 'react';
import type { UserProfile } from '../types/marketplace';
import { getInitials } from '../utils/format';

interface AvatarProps {
  name: string;
  src?: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-xl',
};

export function Avatar({ name, src, color = '#15803D', size = 'md', className = '' }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)}
        className={`shrink-0 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/15 ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-1 ring-black/5 dark:ring-white/10 ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}

export function AvatarStack({
  users,
  max = 4,
}: {
  users: UserProfile[];
  max?: number;
}) {
  const visible = users.slice(0, max);
  const extra = users.length - visible.length;
  return (
    <div className="flex items-center -space-x-2">
      {visible.map((u) => (
        <Avatar
          key={u.id}
          name={u.name}
          src={u.avatarUrl}
          color={u.avatarColor}
          size="xs"
          className="ring-2 ring-[var(--bg-surface)]"
        />
      ))}
      {extra > 0 && (
        <span className="inline-flex h-6 items-center justify-center rounded-full bg-[var(--bg-pill-cta)] px-2 text-[10px] font-semibold text-[var(--fg-pill-cta)] ring-2 ring-[var(--bg-surface)] tabular-nums">
          +{extra}
        </span>
      )}
    </div>
  );
}
