import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type ResolvedTheme = 'light' | 'dark';
export type ThemeOverride = 'light' | 'dark' | null;

const STORAGE_KEY = 'oshunno-theme';

interface ThemeContextValue {
  theme: ResolvedTheme;
  override: ThemeOverride;
  toggleTheme: () => void;
  setThemeOverride: (value: ThemeOverride) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredOverride(): ThemeOverride {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyThemeToDOM(override: ThemeOverride, resolved: ResolvedTheme) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', override ?? 'light dark');
  }
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.dataset.theme = resolved;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [override, setOverrideState] = useState<ThemeOverride>(() => readStoredOverride());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  const theme: ResolvedTheme = override ?? systemTheme;

  useEffect(() => {
    applyThemeToDOM(override, theme);
  }, [override, theme]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
        setOverrideState(next);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setThemeOverride = useCallback((value: ThemeOverride) => {
    setOverrideState(value);
    try {
      if (value === null) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, value);
      }
    } catch {
      // Storage blocked; theme still applies in memory.
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const currentResolved = override ?? systemTheme;
    const target: ResolvedTheme = currentResolved === 'dark' ? 'light' : 'dark';
    // Revert to system default when target matches current OS preference
    if (target === systemTheme) {
      setThemeOverride(null);
    } else {
      setThemeOverride(target);
    }
  }, [override, systemTheme, setThemeOverride]);

  const value = useMemo(
    () => ({ theme, override, toggleTheme, setThemeOverride }),
    [theme, override, toggleTheme, setThemeOverride]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

