import { useState, type FormEvent } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import type {
  AvailabilityStatus,
  ExperienceItem,
  PortfolioItem,
  SocialLink,
  UserProfile,
} from '../types/marketplace';
import { Avatar } from './Avatar';
import { Modal } from './Modal';

export function EditProfileModal({
  open,
  onClose,
  user,
}: {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Edit Profile" maxWidthClass="max-w-2xl">
      <EditProfileForm key={open ? `${user.id}-open` : `${user.id}-closed`} user={user} onClose={onClose} />
    </Modal>
  );
}

function EditProfileForm({ user, onClose }: { user: UserProfile; onClose: () => void }) {
  const { updateCurrentUserProfile } = useMarketplace();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? '');
  const [location, setLocation] = useState(user.location);
  const [university, setUniversity] = useState(user.university ?? '');
  const [department, setDepartment] = useState(user.department ?? '');
  const [yearOfStudy, setYearOfStudy] = useState(user.yearOfStudy ?? '');
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    user.availability ?? 'Available'
  );
  const [bio, setBio] = useState(user.bio);
  const [skills, setSkills] = useState<string[]>(user.skills);
  const [newSkill, setNewSkill] = useState('');
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(user.portfolio);
  const [pfTitle, setPfTitle] = useState('');
  const [pfUrl, setPfUrl] = useState('');
  const [pfCategory, setPfCategory] = useState('');
  const [pfDesc, setPfDesc] = useState('');
  const [experience, setExperience] = useState<ExperienceItem[]>(user.experience);
  const [expTitle, setExpTitle] = useState('');
  const [expOrg, setExpOrg] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expSummary, setExpSummary] = useState('');
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(user.socialLinks);
  const [socLabel, setSocLabel] = useState('');
  const [socUrl, setSocUrl] = useState('');

  const addSkill = () => {
    const clean = newSkill.trim();
    if (!clean || skills.includes(clean)) return;
    setSkills((prev) => [...prev, clean]);
    setNewSkill('');
  };

  const addPortfolio = () => {
    if (!pfTitle.trim() || !pfUrl.trim()) return;
    setPortfolio((prev) => [
      ...prev,
      {
        id: `pf-${Date.now()}`,
        title: pfTitle.trim(),
        url: pfUrl.trim().startsWith('http') ? pfUrl.trim() : `https://${pfUrl.trim()}`,
        category: pfCategory.trim() || 'Project',
        description: pfDesc.trim(),
      },
    ]);
    setPfTitle('');
    setPfUrl('');
    setPfCategory('');
    setPfDesc('');
  };

  const addExperience = () => {
    if (!expTitle.trim() || !expOrg.trim()) return;
    setExperience((prev) => [
      {
        id: `exp-${Date.now()}`,
        title: expTitle.trim(),
        organization: expOrg.trim(),
        period: expPeriod.trim() || '2026',
        summary: expSummary.trim(),
      },
      ...prev,
    ]);
    setExpTitle('');
    setExpOrg('');
    setExpPeriod('');
    setExpSummary('');
  };

  const addSocial = () => {
    if (!socLabel.trim() || !socUrl.trim()) return;
    setSocialLinks((prev) => [
      ...prev,
      {
        label: socLabel.trim(),
        url: socUrl.trim().startsWith('http') ? socUrl.trim() : `https://${socUrl.trim()}`,
      },
    ]);
    setSocLabel('');
    setSocUrl('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await updateCurrentUserProfile({
      name: name.trim() || user.name,
      email: email.trim() || user.email,
      avatarUrl: avatarUrl.trim() || undefined,
      location: location.trim(),
      university: university.trim(),
      department: department.trim(),
      yearOfStudy: yearOfStudy.trim(),
      availability,
      bio: bio.trim(),
      skills,
      portfolio,
      experience,
      socialLinks,
    });
    if (res.ok) onClose();
  };

  const inputClass =
    'mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Profile picture URL with live preview */}
      <div className="flex items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5">
        <Avatar name={name || user.name} src={avatarUrl.trim() || undefined} color={user.avatarColor} size="lg" />
        <div className="min-w-0 flex-1">
          <label htmlFor="ep-avatar" className="block text-xs font-semibold text-[var(--text-primary)]">
            Profile picture URL
          </label>
          <input
            id="ep-avatar"
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="mt-1.5 h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="ep-name" className="block text-xs font-semibold text-[var(--text-primary)]">
            Full name
          </label>
          <input id="ep-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="ep-email" className="block text-xs font-semibold text-[var(--text-primary)]">
            Email
          </label>
          <input id="ep-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="ep-uni" className="block text-xs font-semibold text-[var(--text-primary)]">
            University
          </label>
          <input id="ep-uni" type="text" value={university} onChange={(e) => setUniversity(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="ep-dept" className="block text-xs font-semibold text-[var(--text-primary)]">
            Department
          </label>
          <input id="ep-dept" type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="ep-year" className="block text-xs font-semibold text-[var(--text-primary)]">
            Year / Status
          </label>
          <input id="ep-year" type="text" value={yearOfStudy} onChange={(e) => setYearOfStudy(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="ep-avail" className="block text-xs font-semibold text-[var(--text-primary)]">
            Availability
          </label>
          <select
            id="ep-avail"
            value={availability}
            onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
            className={inputClass}
          >
            <option value="Available">Available</option>
            <option value="Limited">Limited</option>
            <option value="Busy">Busy</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ep-loc" className="block text-xs font-semibold text-[var(--text-primary)]">
            Location
          </label>
          <input id="ep-loc" type="text" value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="ep-bio" className="block text-xs font-semibold text-[var(--text-primary)]">
          Bio
        </label>
        <textarea id="ep-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className={inputClass} />
      </div>

      {/* Skills */}
      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <span className="block text-xs font-semibold text-[var(--text-primary)]">Skills</span>
        <div className="flex flex-wrap gap-1.5">
          {skills.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-medium"
            >
              {s}
              <button
                type="button"
                aria-label={`Remove ${s}`}
                onClick={() => setSkills((prev) => prev.filter((x) => x !== s))}
                className="text-[var(--text-muted)] hover:text-rose-500"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSkill();
              }
            }}
            placeholder="Add skill"
            className="h-9 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="button"
            onClick={addSkill}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Portfolio */}
      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <span className="block text-xs font-semibold text-[var(--text-primary)]">Portfolio</span>
        {portfolio.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs">
            <span className="truncate font-medium">{item.title}</span>
            <button
              type="button"
              onClick={() => setPortfolio((prev) => prev.filter((x) => x.id !== item.id))}
              aria-label={`Remove ${item.title}`}
              className="text-[var(--text-muted)] hover:text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input
            type="text"
            value={pfTitle}
            onChange={(e) => setPfTitle(e.target.value)}
            placeholder="Title"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
          />
          <input
            type="text"
            value={pfUrl}
            onChange={(e) => setPfUrl(e.target.value)}
            placeholder="URL"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
          />
          <input
            type="text"
            value={pfCategory}
            onChange={(e) => setPfCategory(e.target.value)}
            placeholder="Category"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
          />
          <input
            type="text"
            value={pfDesc}
            onChange={(e) => setPfDesc(e.target.value)}
            placeholder="Short note"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={addPortfolio}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium hover:bg-[var(--bg-surface-muted)]"
        >
          <Plus className="h-3 w-3" /> Add link
        </button>
      </div>

      {/* Experience */}
      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <span className="block text-xs font-semibold text-[var(--text-primary)]">Experience</span>
        {experience.map((exp) => (
          <div key={exp.id} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs">
            <span className="truncate font-medium">
              {exp.title} · {exp.organization}
            </span>
            <button
              type="button"
              onClick={() => setExperience((prev) => prev.filter((x) => x.id !== exp.id))}
              aria-label={`Remove ${exp.title}`}
              className="text-[var(--text-muted)] hover:text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            value={expTitle}
            onChange={(e) => setExpTitle(e.target.value)}
            placeholder="Role"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
          />
          <input
            type="text"
            value={expOrg}
            onChange={(e) => setExpOrg(e.target.value)}
            placeholder="Organization"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
          />
          <input
            type="text"
            value={expPeriod}
            onChange={(e) => setExpPeriod(e.target.value)}
            placeholder="Period"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <input
          type="text"
          value={expSummary}
          onChange={(e) => setExpSummary(e.target.value)}
          placeholder="Summary"
          className="h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="button"
          onClick={addExperience}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium hover:bg-[var(--bg-surface-muted)]"
        >
          <Plus className="h-3 w-3" /> Add experience
        </button>
      </div>

      {/* Social Links */}
      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <span className="block text-xs font-semibold text-[var(--text-primary)]">Social links</span>
        {socialLinks.map((link) => (
          <div key={link.url} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs">
            <span className="truncate font-medium">
              {link.label} · {link.url}
            </span>
            <button
              type="button"
              onClick={() => setSocialLinks((prev) => prev.filter((x) => x.url !== link.url))}
              aria-label={`Remove ${link.label}`}
              className="text-[var(--text-muted)] hover:text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            value={socLabel}
            onChange={(e) => setSocLabel(e.target.value)}
            placeholder="Label (e.g. GitHub)"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none"
          />
          <input
            type="text"
            value={socUrl}
            onChange={(e) => setSocUrl(e.target.value)}
            placeholder="URL"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs focus:border-[var(--accent)] focus:outline-none sm:col-span-2"
          />
        </div>
        <button
          type="button"
          onClick={addSocial}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium hover:bg-[var(--bg-surface-muted)]"
        >
          <Plus className="h-3 w-3" /> Add social link
        </button>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-pill-cta)] px-5 py-2 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90"
        >
          <Save className="h-4 w-4" /> Save
        </button>
      </div>
    </form>
  );
}

