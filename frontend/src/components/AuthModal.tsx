import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, LogIn, UserPlus } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Modal } from './Modal';

export function AuthModal() {
  const { isAuthModalOpen, authModalMode, closeAuthModal } = useMarketplace();

  return (
    <Modal
      open={isAuthModalOpen}
      onClose={closeAuthModal}
      title={authModalMode === 'register' ? 'Create your account' : 'Sign in to Oshunno'}
      maxWidthClass="max-w-md"
    >
      <AuthFormInner
        key={`${isAuthModalOpen ? 'open' : 'closed'}-${authModalMode}`}
        initialMode={authModalMode}
        onDone={closeAuthModal}
      />
    </Modal>
  );
}

function AuthFormInner({
  initialMode,
  onDone,
}: {
  initialMode: 'login' | 'register';
  onDone: () => void;
}) {
  const navigate = useNavigate();
  const { login, register } = useMarketplace();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [university, setUniversity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res =
      mode === 'login'
        ? await login(email, password)
        : await register({ name, email, password, university });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    onDone();
    navigate('/dashboard');
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
            mode === 'login'
              ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <LogIn className="h-3.5 w-3.5" /> Sign in
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
            mode === 'register'
              ? 'bg-[var(--bg-pill-cta)] text-[var(--fg-pill-cta)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <UserPlus className="h-3.5 w-3.5" /> Sign up
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'register' && (
          <div>
            <label htmlFor="auth-name" className="block text-xs font-semibold text-[var(--text-primary)]">
              Full name
            </label>
            <input
              id="auth-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-semibold text-[var(--text-primary)]">
            Email
          </label>
          <input
            id="auth-email"
            type={mode === 'login' ? 'text' : 'email'}
            inputMode="email"
            autoComplete="email"
            required
            autoFocus={mode === 'login'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={mode === 'login' ? 'you@example.com' : 'you@university.edu'}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="auth-password" className="block text-xs font-semibold text-[var(--text-primary)]">
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className={inputClass}
          />
        </div>

        {mode === 'register' && (
          <div>
            <label htmlFor="auth-uni" className="block text-xs font-semibold text-[var(--text-primary)]">
              University (optional)
            </label>
            <input
              id="auth-uni"
              type="text"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="e.g. Southeast University"
              className={inputClass}
            />
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--bg-pill-cta)] py-2.5 text-sm font-semibold text-[var(--fg-pill-cta)] transition hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
