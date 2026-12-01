import { Sprout } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import type { Language } from '../../types';
import { cn } from '../ui';

// Small building blocks shared by the public header, landing page, footer and sign-in splash.

/** The Vivasayi AI logo mark plus (optionally) the word mark. */
export const BrandMark = ({ tone = 'light', showName = true }: { tone?: 'light' | 'dark'; showName?: boolean }) => (
  <span className="flex items-center gap-2.5">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-sm ring-1 ring-inset ring-white/20">
      <Sprout aria-hidden="true" className="h-5 w-5 text-white" />
    </span>
    {showName && (
      <span className={cn('text-lg font-bold tracking-tight', tone === 'dark' ? 'text-white' : 'text-ink')}>
        Vivasayi <span className={tone === 'dark' ? 'text-brand-300' : 'text-brand-700'}>AI</span>
      </span>
    )}
  </span>
);

/** Google's multicolour "G" (decorative). */
export const GoogleIcon = ({ className = 'h-5 w-5' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'ta', label: 'தமிழ்' },
  { code: 'en', label: 'English' },
];

/** Two-option language toggle usable before sign-in (the choice is kept in localStorage). */
export const LanguageSwitch = ({ tone = 'light' }: { tone?: 'light' | 'dark' }) => {
  const { t } = useTranslation();
  const { language, setLanguage } = useAuth();
  return (
    <div
      role="group"
      aria-label={t('changeLanguage')}
      className={cn(
        'inline-flex items-center rounded-full p-0.5 text-sm',
        tone === 'dark' ? 'bg-white/10 ring-1 ring-inset ring-white/15' : 'bg-surface-sunken ring-1 ring-inset ring-surface-border'
      )}
    >
      {LANGUAGES.map((lang) => {
        const active = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            lang={lang.code}
            aria-pressed={active}
            onClick={() => setLanguage(lang.code)}
            className={cn(
              'rounded-full px-3 py-1 font-medium transition-colors',
              active
                ? tone === 'dark'
                  ? 'bg-white text-brand-900 shadow-sm'
                  : 'bg-white text-ink shadow-sm'
                : tone === 'dark'
                  ? 'text-brand-100 hover:text-white'
                  : 'text-ink-muted hover:text-ink'
            )}
          >
            {lang.label}
          </button>
        );
      })}
    </div>
  );
};
