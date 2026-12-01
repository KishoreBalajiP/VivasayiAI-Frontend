import { useTranslation } from 'react-i18next';
import { BrandMark, LanguageSwitch } from './brand';
import { PUBLIC_NAV } from './publicNav';

export const PublicFooter = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer data-surface="dark" className="bg-brand-950 text-brand-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[minmax(0,2fr),1fr,1fr,1fr]">
          <div className="max-w-sm">
            <BrandMark tone="dark" />
            <p className="mt-4 text-sm leading-relaxed text-brand-200">{t('lpFooterTagline')}</p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">{t('lpFooterProduct')}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PUBLIC_NAV.slice(0, 3).map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="rounded text-brand-200 transition-colors hover:text-white">
                    {t(item.labelKey)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">{t('lpFooterResources')}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#faq" className="rounded text-brand-200 transition-colors hover:text-white">
                  {t('lpNavFaq')}
                </a>
              </li>
              <li>
                <a href="#trust" className="rounded text-brand-200 transition-colors hover:text-white">
                  {t('lpTrustEyebrow')}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">{t('lpFooterLanguage')}</h2>
            <div className="mt-4">
              <LanguageSwitch tone="dark" />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-brand-300 sm:flex-row sm:items-center sm:justify-between">
          <p>{t('lpFooterRights', { year })}</p>
          <p>{t('lpFooterMadeFor')}</p>
        </div>
      </div>
    </footer>
  );
};
