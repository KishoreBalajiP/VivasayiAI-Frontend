import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../ui';
import { BrandMark, LanguageSwitch } from './brand';
import { PUBLIC_NAV } from './publicNav';

// Sticky public header. Transparent over the dark hero, turns into a white bar once scrolled.
export const PublicHeader = ({ onSignIn }: { onSignIn: () => void }) => {
  const { t } = useTranslation();
  const { isAuthenticating } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = scrolled || menuOpen;

  return (
    <header
      data-surface={solid ? 'light' : 'dark'}
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-200',
        solid ? 'border-b border-surface-border bg-white/95 shadow-sm backdrop-blur' : 'bg-transparent'
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-control focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        {t('lpSkipToContent')}
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <a href="#top" aria-label="Vivasayi AI" className="shrink-0 rounded-control">
          <BrandMark tone={solid ? 'light' : 'dark'} />
        </a>

        <nav aria-label={t('mainNavigation')} className="hidden flex-1 items-center gap-1 lg:flex">
          {PUBLIC_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-control px-3 py-2 text-sm font-medium transition-colors',
                solid ? 'text-ink-muted hover:bg-surface-sunken hover:text-ink' : 'text-brand-100 hover:bg-white/10 hover:text-white'
              )}
            >
              {t(item.labelKey)}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden sm:block">
            <LanguageSwitch tone={solid ? 'light' : 'dark'} />
          </div>
          <button
            type="button"
            onClick={onSignIn}
            disabled={isAuthenticating}
            className={cn(
              'hidden min-h-10 items-center rounded-control px-4 text-sm font-semibold transition-colors disabled:opacity-60 sm:inline-flex',
              solid ? 'bg-brand-700 text-white hover:bg-brand-800' : 'bg-white text-brand-900 hover:bg-brand-50'
            )}
          >
            {t('lpSignIn')}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            aria-label={menuOpen ? t('lpCloseMenu') : t('lpOpenMenu')}
            className={cn(
              'inline-flex h-10 w-10 items-center justify-center rounded-control lg:hidden',
              solid ? 'text-ink hover:bg-surface-sunken' : 'text-white hover:bg-white/10'
            )}
          >
            {menuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="public-mobile-menu" className="border-t border-surface-border bg-white px-4 pb-5 pt-2 lg:hidden">
          <nav aria-label={t('mainNavigation')} className="flex flex-col">
            {PUBLIC_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-control px-3 py-3 text-base font-medium text-ink hover:bg-surface-sunken"
              >
                {t(item.labelKey)}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-surface-border pt-4">
            <LanguageSwitch />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onSignIn();
              }}
              disabled={isAuthenticating}
              className="inline-flex min-h-11 items-center rounded-control bg-brand-700 px-5 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
            >
              {t('lpSignIn')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
