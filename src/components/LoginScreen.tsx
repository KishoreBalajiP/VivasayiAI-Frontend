import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  CloudSun,
  FileCheck2,
  Fingerprint,
  Languages,
  Loader2,
  Lock,
  Map,
  MapPinOff,
  MessageSquareText,
  Mic,
  ShieldCheck,
  Sprout,
  UserCheck,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { preconnectAuthHosts, warmUpApi } from '../utils/preconnect';
import { Alert } from './ui';
import { GoogleIcon } from './landing/brand';
import { PublicHeader } from './landing/PublicHeader';
import { PublicFooter } from './landing/PublicFooter';
import { ProductShowcase } from './landing/ProductShowcase';

// PUBLIC SITE — header, hero with the sign-in card, product sections, FAQ and footer.
//
// Farm-first (plan B6): the landing page explains that weather and advice follow the farm
// district from the farm profile. It never shows the device's free-text place name or an
// "Outside Tamil Nadu" verdict, and it never asks for location permission. Weather itself
// requires the backend Bearer token, so nothing here calls the API.
//
// Copy only describes what the product does — no invented user counts, ratings or awards.

const HERO_POINTS = ['lpHeroPoint1', 'lpHeroPoint2', 'lpHeroPoint3'] as const;

const HIGHLIGHTS = [
  { icon: Languages, title: 'lpHighlightLang', body: 'lpHighlightLangBody' },
  { icon: Mic, title: 'lpHighlightVoice', body: 'lpHighlightVoiceBody' },
  { icon: Sprout, title: 'lpHighlightFarm', body: 'lpHighlightFarmBody' },
  { icon: UserCheck, title: 'lpHighlightReview', body: 'lpHighlightReviewBody' },
] as const;

const FEATURES = [
  { icon: MessageSquareText, title: 'lpFeatChatTitle', body: 'lpFeatChatBody' },
  // Farm-first weather card keeps the established landingFarmFirst* copy.
  { icon: CloudSun, title: 'landingFarmFirstTitle', body: 'lpFeatWeatherBody' },
  { icon: Camera, title: 'lpFeatDiagnosisTitle', body: 'lpFeatDiagnosisBody' },
  { icon: Map, title: 'lpFeatParcelsTitle', body: 'lpFeatParcelsBody' },
  { icon: FileCheck2, title: 'lpFeatClaimsTitle', body: 'lpFeatClaimsBody' },
  { icon: UserRound, title: 'lpFeatProfileTitle', body: 'lpFeatProfileBody' },
] as const;

const STEPS = [
  { title: 'lpStep1Title', body: 'lpStep1Body' },
  { title: 'lpStep2Title', body: 'lpStep2Body' },
  { title: 'lpStep3Title', body: 'lpStep3Body' },
] as const;

const CLAIM_POINTS = ['lpClaimsPoint1', 'lpClaimsPoint2', 'lpClaimsPoint3', 'lpClaimsPoint4'] as const;

const TRUST = [
  { icon: Fingerprint, title: 'lpTrustAuthTitle', body: 'lpTrustAuthBody' },
  { icon: Lock, title: 'lpTrustDataTitle', body: 'lpTrustDataBody' },
  { icon: MapPinOff, title: 'lpTrustLocationTitle', body: 'lpTrustLocationBody' },
] as const;

const FAQ = [
  { q: 'lpFaq1Q', a: 'lpFaq1A' },
  { q: 'lpFaq2Q', a: 'lpFaq2A' },
  { q: 'lpFaq3Q', a: 'lpFaq3A' },
  { q: 'lpFaq4Q', a: 'lpFaq4A' },
] as const;

const SectionHeading = ({ eyebrow, title, body, center = false }: { eyebrow?: string; title: string; body?: string; center?: boolean }) => (
  <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
    {eyebrow && <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">{eyebrow}</p>}
    <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
    {body && <p className="mt-4 text-lg leading-relaxed text-ink-muted">{body}</p>}
  </div>
);

const Section = ({ id, className = '', children }: { id?: string; className?: string; children: ReactNode }) => (
  <section id={id} className={`scroll-mt-20 py-20 sm:py-24 ${className}`}>
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
  </section>
);

export const LoginScreen = () => {
  const { t } = useTranslation();
  const { login, isAuthenticating, authError } = useAuth();

  // Warm the connections the sign-in redirect chain will use.
  useEffect(() => {
    preconnectAuthHosts();
    warmUpApi();
  }, []);

  const signIn = () => void login();

  return (
    <div id="top" className="min-h-dvh bg-white text-ink">
      <PublicHeader onSignIn={signIn} />

      <main id="main">
        {/* ── HERO ─────────────────────────────────────────────────────────────────────── */}
        <section data-surface="dark" className="relative overflow-hidden bg-brand-950 pb-20 pt-28 text-white sm:pb-24 sm:pt-32 lg:pb-28">
          {/* Decorative backdrop: soft glow + fine grid */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-brand-600/25 blur-3xl" />
            <div
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
                backgroundSize: '48px 48px',
                maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
                WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
              }}
            />
          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr),26rem] lg:gap-16 lg:px-8">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200 ring-1 ring-inset ring-white/15 sm:text-sm">
                <Sprout aria-hidden="true" className="h-4 w-4" />
                {t('lpHeroEyebrow')}
              </p>
              <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                {t('lpHeroTitle')}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-brand-100">{t('lpHeroBody')}</p>
              <ul className="mt-8 space-y-3">
                {HERO_POINTS.map((key) => (
                  <li key={key} className="flex items-start gap-3 text-brand-50">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/30">
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-brand-200" />
                    </span>
                    {t(key)}
                  </li>
                ))}
              </ul>
              <a
                href="#features"
                className="mt-10 hidden items-center gap-2 rounded-control text-sm font-semibold text-brand-200 transition-colors hover:text-white lg:inline-flex"
              >
                {t('lpExplore')}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>

            {/* SIGN-IN CARD */}
            <div data-surface="light" className="w-full rounded-2xl bg-white p-6 text-ink shadow-2xl ring-1 ring-black/5 sm:p-8">
              <h2 className="text-2xl font-bold tracking-tight">{t('lpSignInCardTitle')}</h2>
              <p className="mt-2 text-sm text-ink-muted">{t('lpSignInCardBody')}</p>

              {authError && (
                <Alert tone="danger" className="mt-5">
                  {t(authError)}
                </Alert>
              )}

              <button
                type="button"
                onClick={signIn}
                disabled={isAuthenticating}
                aria-busy={isAuthenticating || undefined}
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-control border border-surface-border bg-white px-5 py-3 text-base font-semibold text-ink shadow-sm transition hover:border-gray-300 hover:bg-surface-muted hover:shadow disabled:cursor-wait disabled:opacity-70"
              >
                {isAuthenticating ? (
                  <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin text-brand-700" />
                ) : (
                  <GoogleIcon />
                )}
                {isAuthenticating ? t('lpRedirecting') : t('loginWithGoogle')}
              </button>

              <p className="mt-4 text-center text-xs text-ink-subtle">{t('lpSignInPrivacy')}</p>

              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-surface-border pt-5 text-center text-2xs font-medium text-ink-muted">
                <span className="flex flex-col items-center gap-1.5">
                  <ShieldCheck aria-hidden="true" className="h-4 w-4 text-brand-700" />
                  {t('lpTrustEncrypted')}
                </span>
                <span className="flex flex-col items-center gap-1.5">
                  <Lock aria-hidden="true" className="h-4 w-4 text-brand-700" />
                  {t('lpTrustPrivate')}
                </span>
                <span className="flex flex-col items-center gap-1.5">
                  <Languages aria-hidden="true" className="h-4 w-4 text-brand-700" />
                  {t('lpTrustBilingual')}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── HIGHLIGHTS STRIP ─────────────────────────────────────────────────────────── */}
        <div className="border-b border-surface-border bg-surface-muted">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
            {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex items-start gap-3">
                <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                <div>
                  <p className="text-sm font-semibold text-ink">{t(title)}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">{t(body)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── PRODUCT TOUR (illustrative mock screens) ────────────────────────────────── */}
        <ProductShowcase />

        {/* ── FEATURES ─────────────────────────────────────────────────────────────────── */}
        <Section id="features" className="bg-surface-muted">
          <SectionHeading eyebrow={t('lpFeaturesEyebrow')} title={t('lpFeaturesTitle')} body={t('lpFeaturesBody')} center />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="group rounded-card border border-surface-border bg-white p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-control bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{t(title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t(body)}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── HOW IT WORKS ─────────────────────────────────────────────────────────────── */}
        <Section id="how-it-works">
          <SectionHeading eyebrow={t('lpHowEyebrow')} title={t('lpHowTitle')} center />
          <div className="relative mt-14">
          <div aria-hidden="true" className="absolute left-[16.66%] right-[16.66%] top-6 hidden h-px bg-brand-200 md:block" />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map(({ title, body }, index) => (
              <li key={title} className="relative text-center">
                <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-700 text-lg font-bold text-white shadow-md ring-8 ring-white">
                  {index + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{t(title)}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-muted">{t(body)}</p>
              </li>
            ))}
          </ol>
          </div>
        </Section>

        {/* ── CLAIMS ───────────────────────────────────────────────────────────────────── */}
        <Section id="claims">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <SectionHeading eyebrow={t('lpClaimsEyebrow')} title={t('lpClaimsTitle')} body={t('lpClaimsBody')} />
              <ul className="mt-8 space-y-4">
                {CLAIM_POINTS.map((key) => (
                  <li key={key} className="flex items-start gap-3">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
                    <span className="text-ink">{t(key)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Illustrative tracker (static sample, labelled as such) */}
            <figure className="relative">
              <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-100 to-brand-50" />
              <div className="rounded-card border border-surface-border bg-white p-6 shadow-xl sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-ink">{t('lpMockClaimTitle')}</p>
                  <span className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning-fg ring-1 ring-inset ring-warning-border">
                    {t('lpMockInProgress')}
                  </span>
                </div>
                <ol className="mt-6 space-y-0">
                  {(['lpMockStepSubmitted', 'lpMockStepEvidence', 'lpMockStepVerification', 'lpMockStepReview'] as const).map(
                    (key, index, all) => {
                      const state = index < 2 ? 'done' : index === 2 ? 'current' : 'upcoming';
                      return (
                        <li key={key} className="relative flex gap-4 pb-6 last:pb-0">
                          {index < all.length - 1 && (
                            <span
                              aria-hidden="true"
                              className={`absolute left-[0.6875rem] top-7 h-[calc(100%-1.5rem)] w-0.5 ${state === 'done' ? 'bg-brand-600' : 'bg-surface-border'}`}
                            />
                          )}
                          <span
                            className={
                              state === 'done'
                                ? 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white'
                                : state === 'current'
                                  ? 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-brand-600 bg-white'
                                  : 'h-6 w-6 shrink-0 rounded-full border-2 border-surface-border bg-white'
                            }
                          >
                            {state === 'done' && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                            {state === 'current' && <span className="h-2 w-2 rounded-full bg-brand-600" />}
                          </span>
                          <span className={state === 'upcoming' ? 'text-sm text-ink-subtle' : 'text-sm font-medium text-ink'}>
                            {t(key)}
                          </span>
                        </li>
                      );
                    }
                  )}
                </ol>
              </div>
              <figcaption className="mt-3 text-center text-xs text-ink-subtle">{t('lpMockSample')}</figcaption>
            </figure>
          </div>
        </Section>

        {/* ── TRUST ────────────────────────────────────────────────────────────────────── */}
        <Section id="trust" className="bg-surface-muted">
          <SectionHeading eyebrow={t('lpTrustEyebrow')} title={t('lpTrustTitle')} center />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {TRUST.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-card bg-white p-6 shadow-card ring-1 ring-surface-border">
                <Icon aria-hidden="true" className="h-6 w-6 text-brand-700" />
                <h3 className="mt-4 font-semibold text-ink">{t(title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t(body)}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── FAQ ──────────────────────────────────────────────────────────────────────── */}
        <Section id="faq">
          <div className="mx-auto max-w-3xl">
            <SectionHeading title={t('lpFaqTitle')} center />
            <div className="mt-12 divide-y divide-surface-border border-y border-surface-border">
              {FAQ.map(({ q, a }) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-control text-left font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    {t(q)}
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-ink-muted transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-10 text-sm leading-relaxed text-ink-muted">{t(a)}</p>
                </details>
              ))}
            </div>
          </div>
        </Section>

        {/* ── CLOSING CTA ──────────────────────────────────────────────────────────────── */}
        <section data-surface="dark" className="bg-brand-800">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{t('lpCtaTitle')}</h2>
              <p className="mt-2 text-brand-100">{t('lpCtaBody')}</p>
            </div>
            <button
              type="button"
              onClick={signIn}
              disabled={isAuthenticating}
              className="inline-flex min-h-12 shrink-0 items-center gap-3 rounded-control bg-white px-6 text-base font-semibold text-ink shadow-sm transition hover:bg-brand-50 disabled:opacity-70"
            >
              <GoogleIcon />
              {t('lpCtaButton')}
            </button>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
