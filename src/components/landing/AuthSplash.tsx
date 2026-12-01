import { useTranslation } from 'react-i18next';
import { Loader2, ShieldCheck } from 'lucide-react';
import { BrandMark } from './brand';

// Full-screen state shown while the OAuth callback is exchanged (signingIn) or while the signed-in
// workspace bundle loads. Replaces the bare spinner so the wait reads as progress, not a hang.
export const AuthSplash = ({ signingIn = false }: { signingIn?: boolean }) => {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-brand-950 to-brand-900 px-6 text-center text-white"
    >
      <BrandMark tone="dark" />
      <div className="mt-10 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ring-1 ring-inset ring-white/15">
        <Loader2 aria-hidden="true" className="h-7 w-7 animate-spin text-brand-300" />
      </div>
      <p className="mt-6 text-lg font-semibold">{signingIn ? t('lpSplashSigningIn') : t('lpSplashLoading')}</p>
      {signingIn && <p className="mt-2 max-w-sm text-sm text-brand-200">{t('lpSplashSigningInBody')}</p>}
      <p className="mt-10 flex items-center gap-1.5 text-xs text-brand-300">
        <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
        {t('secureSignIn')}
      </p>
    </div>
  );
};
