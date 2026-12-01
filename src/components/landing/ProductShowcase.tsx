import { useId, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Camera,
  Check,
  CloudRain,
  CloudSun,
  Droplets,
  FileText,
  MapPin,
  MessageSquareText,
  Mic,
  Plus,
  Send,
  Sprout,
  Sun,
  Wind,
} from 'lucide-react';
import { cn } from '../ui';

// PRODUCT TOUR — mocked screens of the signed-in app, drawn in HTML/CSS rather than shipped as
// screenshots: they stay sharp at any size, switch language with the page, and cost no image
// bytes. They show SAMPLE data only and are captioned as illustrative. Decorative to assistive
// tech (aria-hidden) apart from the tab controls; the section text carries the meaning.

type Tab = 'chat' | 'weather' | 'claims';

const TABS: { id: Tab; labelKey: string; icon: typeof MessageSquareText }[] = [
  { id: 'chat', labelKey: 'lpShowTabChat', icon: MessageSquareText },
  { id: 'weather', labelKey: 'lpShowTabWeather', icon: CloudSun },
  { id: 'claims', labelKey: 'lpShowTabClaims', icon: FileText },
];

/** Browser window chrome around a mock screen. */
const BrowserFrame = ({ children }: { children: ReactNode }) => (
  <div className="overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/10">
    <div className="flex items-center gap-2 border-b border-surface-border bg-surface-sunken px-4 py-2.5">
      <span className="h-3 w-3 rounded-full bg-red-400" />
      <span className="h-3 w-3 rounded-full bg-amber-400" />
      <span className="h-3 w-3 rounded-full bg-emerald-400" />
      <span className="mx-auto hidden w-1/2 truncate rounded-md bg-white px-3 py-1 text-center text-2xs text-ink-subtle ring-1 ring-surface-border sm:block">
        {window.location.host}
      </span>
    </div>
    {children}
  </div>
);

/** The app's dark header, miniaturised. */
const MockAppHeader = ({ active }: { active: Tab }) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-3 bg-gradient-to-r from-brand-950 to-brand-900 px-4 py-2.5 text-white">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700">
        <Sprout className="h-4 w-4" />
      </span>
      <span className="hidden text-sm font-bold sm:inline">
        Vivasayi <span className="text-brand-300">AI</span>
      </span>
      <span className="ml-1 hidden items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-2xs text-brand-50 sm:inline-flex">
        <MapPin className="h-3 w-3" />
        {t('headerFarmDistrict', { district: 'Thanjavur' })}
      </span>
      <span className="ml-auto flex rounded-full bg-brand-800 p-0.5 text-2xs font-semibold">
        {(['chat', 'claims'] as const).map((id) => (
          <span key={id} className={cn('rounded-full px-2.5 py-1', active === id || (id === 'chat' && active === 'weather') ? 'bg-white text-brand-900' : 'text-brand-100')}>
            {t(id === 'chat' ? 'navChat' : 'navClaims')}
          </span>
        ))}
      </span>
      <span className="h-7 w-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-center text-xs font-bold leading-7">M</span>
    </div>
  );
};

const ChatScreen = () => {
  const { t } = useTranslation();
  return (
    <div className="flex h-[26rem] sm:h-[30rem]">
      <aside className="hidden w-52 shrink-0 flex-col border-r border-surface-border bg-surface-muted p-3 md:flex">
        <span className="flex items-center justify-center gap-1.5 rounded-lg bg-brand-700 py-2 text-xs font-semibold text-white">
          <Plus className="h-3.5 w-3.5" />
          {t('newChat')}
        </span>
        <p className="mt-4 px-1 text-2xs font-semibold uppercase tracking-wide text-ink-subtle">{t('lpMockRecent')}</p>
        {(['lpMockChat1', 'lpMockChat2', 'lpMockChat3'] as const).map((key, i) => (
          <span key={key} className={cn('mt-1 truncate rounded-lg px-2.5 py-2 text-xs', i === 0 ? 'bg-white font-medium text-ink shadow-sm ring-1 ring-surface-border' : 'text-ink-muted')}>
            {t(key)}
          </span>
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-white">
        <div className="flex-1 space-y-4 overflow-hidden p-4 sm:p-5">
          {/* farmer's message with a photo */}
          <div className="ml-auto flex max-w-[85%] flex-col items-end gap-2">
            <div className="flex h-20 w-28 items-end overflow-hidden rounded-xl bg-gradient-to-br from-lime-600 via-green-700 to-emerald-800 p-1.5 shadow-sm">
              <span className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-700/90" />
                <span className="h-1.5 w-1.5 rounded-full bg-amber-800/90" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-700/80" />
              </span>
            </div>
            <p className="rounded-2xl rounded-tr-sm bg-brand-700 px-3.5 py-2.5 text-sm text-white">{t('lpMockUserMsg')}</p>
          </div>

          {/* assistant reply */}
          <div className="flex max-w-[92%] gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              <Sprout className="h-4 w-4" />
            </span>
            <div className="min-w-0 space-y-2.5">
              <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3">
                <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wide text-brand-800">
                  <Camera className="h-3.5 w-3.5" />
                  {t('lpMockDiagTitle')}
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">{t('lpMockDiagResult')}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="h-1.5 w-24 overflow-hidden rounded-full bg-brand-100">
                    <span className="block h-full w-3/5 rounded-full bg-brand-600" />
                  </span>
                  <span className="text-2xs text-ink-muted">{t('lpMockDiagConfidence')}</span>
                </div>
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-surface-sunken px-3.5 py-3 text-sm text-ink">
                <p>{t('lpMockAiIntro')}</p>
                <ul className="mt-2 space-y-1.5">
                  {(['lpMockAiStep1', 'lpMockAiStep2', 'lpMockAiStep3'] as const).map((key) => (
                    <li key={key} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                      <span>{t(key)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* composer */}
        <div className="border-t border-surface-border p-3">
          <div className="flex items-center gap-2 rounded-xl border border-surface-border bg-surface-muted px-3 py-2">
            <Camera className="h-4 w-4 text-ink-subtle" />
            <span className="flex-1 truncate text-sm text-ink-subtle">{t('typeMessage')}</span>
            <Mic className="h-4 w-4 text-ink-subtle" />
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-700 text-white">
              <Send className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const WeatherScreen = () => {
  const { t, i18n } = useTranslation();
  const weekday = new Intl.DateTimeFormat(i18n.language === 'ta' ? 'ta-IN' : 'en-IN', { weekday: 'short' });
  // A fixed sample week (Mon 2 Jun 2025 onward) so the mock never pretends to be today's forecast.
  const days = [
    { icon: Sun, hi: 34, lo: 26 },
    { icon: CloudSun, hi: 33, lo: 26 },
    { icon: CloudSun, hi: 32, lo: 25 },
    { icon: CloudRain, hi: 29, lo: 24, rain: true },
    { icon: CloudSun, hi: 31, lo: 25 },
  ].map((d, i) => ({ ...d, label: weekday.format(new Date(2025, 5, 2 + i)) }));

  return (
    <div className="h-[26rem] space-y-4 overflow-hidden bg-surface-muted p-4 sm:h-[30rem] sm:p-6">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr),minmax(0,1fr)]">
        <div className="rounded-xl bg-gradient-to-br from-sky-500 to-sky-700 p-5 text-white shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-medium text-sky-100">
            <MapPin className="h-3.5 w-3.5" />
            Thanjavur
          </p>
          <div className="mt-3 flex items-center gap-4">
            <CloudSun className="h-14 w-14 text-white" />
            <div>
              <p className="text-4xl font-bold">31°</p>
              <p className="text-sm text-sky-100">{t('lpMockWeatherNow')}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Droplets, label: 'lpMockHumidity', value: '72%' },
            { icon: CloudRain, label: 'lpMockRainChance', value: '20%' },
            { icon: Wind, label: 'lpMockWind', value: '14 km/h' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col justify-between rounded-xl bg-white p-3 shadow-sm ring-1 ring-surface-border">
              <Icon className="h-4 w-4 text-sky-600" />
              <p className="mt-3 text-lg font-semibold text-ink">{value}</p>
              <p className="truncate text-2xs text-ink-muted">{t(label)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-surface-border">
        <p className="text-xs font-semibold text-ink">{t('lpMockForecast')}</p>
        <div className="mt-3 grid grid-cols-5 gap-2 text-center">
          {days.map(({ icon: Icon, hi, lo, rain, label }) => (
            <div key={label} className={cn('rounded-lg py-2.5', rain ? 'bg-sky-50 ring-1 ring-sky-200' : '')}>
              <p className="text-2xs font-medium text-ink-muted">{label}</p>
              <Icon className={cn('mx-auto my-2 h-6 w-6', rain ? 'text-sky-600' : 'text-amber-500')} />
              <p className="text-xs font-semibold text-ink">
                {hi}° <span className="font-normal text-ink-subtle">{lo}°</span>
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4">
        <Sprout className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
        <p className="text-sm text-brand-900">{t('lpMockWeatherAdvice')}</p>
      </div>
    </div>
  );
};

const ClaimsScreen = () => {
  const { t, i18n } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short' });
  const steps = ['lpMockStepSubmitted', 'lpMockStepEvidence', 'lpMockStepVerification', 'lpMockStepReview'] as const;

  return (
    <div className="grid h-[26rem] gap-4 overflow-hidden bg-surface-muted p-4 sm:h-[30rem] sm:p-6 md:grid-cols-[minmax(0,1fr),minmax(0,1.15fr)]">
      <div className="space-y-3">
        <p className="text-sm font-bold text-ink">{t('lpMockClaimsTitle')}</p>
        {[
          { title: 'lpMockClaimFlood', status: 'lpMockInProgress', tone: 'warning', d: new Date(2025, 10, 12), active: true },
          { title: 'lpMockClaimPest', status: 'lpMockClaimApproved', tone: 'success', d: new Date(2025, 7, 3) },
        ].map((c) => (
          <div key={c.title} className={cn('rounded-xl bg-white p-4 shadow-sm ring-1', c.active ? 'ring-2 ring-brand-500' : 'ring-surface-border')}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-ink">{t(c.title)}</p>
              <span
                className={cn(
                  'shrink-0 rounded-full px-2 py-0.5 text-2xs font-semibold ring-1 ring-inset',
                  c.tone === 'warning' ? 'bg-warning-bg text-warning-fg ring-warning-border' : 'bg-success-bg text-success-fg ring-success-border'
                )}
              >
                {t(c.status)}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{t('lpMockFiled', { date: date.format(c.d) })}</p>
          </div>
        ))}
        {/* mapped parcel thumbnail */}
        <div className="relative hidden h-28 overflow-hidden rounded-xl bg-gradient-to-br from-lime-200 via-green-200 to-emerald-300 ring-1 ring-surface-border md:block">
          <svg viewBox="0 0 200 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            <path d="M0 70 Q60 55 120 75 T200 60" stroke="#93c5fd" strokeWidth="6" fill="none" />
            <polygon points="55,20 135,15 150,62 70,72" fill="rgba(4,120,87,0.25)" stroke="#047857" strokeWidth="2" />
            <polygon points="90,30 130,28 138,55 100,60" fill="rgba(220,38,38,0.25)" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="4 3" />
          </svg>
        </div>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-surface-border">
        <p className="text-sm font-semibold text-ink">{t('lpMockClaimFlood')}</p>
        <ol className="mt-5">
          {steps.map((key, index) => {
            const state = index < 2 ? 'done' : index === 2 ? 'current' : 'upcoming';
            return (
              <li key={key} className="relative flex gap-3 pb-6 last:pb-0">
                {index < steps.length - 1 && (
                  <span className={cn('absolute left-[0.6875rem] top-7 h-[calc(100%-1.5rem)] w-0.5', state === 'done' ? 'bg-brand-600' : 'bg-surface-border')} />
                )}
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                    state === 'done' && 'bg-brand-600 text-white',
                    state === 'current' && 'border-2 border-brand-600 bg-white',
                    state === 'upcoming' && 'border-2 border-surface-border bg-white'
                  )}
                >
                  {state === 'done' && <Check className="h-3.5 w-3.5" />}
                  {state === 'current' && <span className="h-2 w-2 animate-pulse rounded-full bg-brand-600" />}
                </span>
                <span className={cn('text-sm', state === 'upcoming' ? 'text-ink-subtle' : 'font-medium text-ink')}>{t(key)}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

export const ProductShowcase = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('chat');
  const baseId = useId();

  return (
    <section id="tour" className="scroll-mt-20 overflow-hidden bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">{t('lpShowEyebrow')}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{t('lpShowTitle')}</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('lpShowBody')}</p>
        </div>

        <div role="tablist" aria-label={t('lpShowEyebrow')} className="mx-auto mt-10 flex w-fit rounded-full bg-surface-sunken p-1 ring-1 ring-inset ring-surface-border">
          {TABS.map(({ id, labelKey, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`${baseId}-panel`}
              onClick={() => setTab(id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                tab === id ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              )}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">{t(labelKey)}</span>
              <span className="sr-only sm:hidden">{t(labelKey)}</span>
            </button>
          ))}
        </div>

        <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${tab}`} className="relative mx-auto mt-10 max-w-5xl">
          <div aria-hidden="true" className="absolute -inset-x-10 -bottom-10 top-10 -z-10 rounded-[3rem] bg-gradient-to-b from-brand-100/70 to-transparent blur-2xl" />
          <div aria-hidden="true">
            <BrowserFrame>
              <MockAppHeader active={tab} />
              {tab === 'chat' && <ChatScreen />}
              {tab === 'weather' && <WeatherScreen />}
              {tab === 'claims' && <ClaimsScreen />}
            </BrowserFrame>
          </div>
          <p className="mt-4 text-center text-xs text-ink-subtle">{t('lpShowCaption')}</p>
        </div>
      </div>
    </section>
  );
};
