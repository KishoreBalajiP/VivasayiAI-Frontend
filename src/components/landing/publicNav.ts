// In-page anchors shared by the public header and footer. The app router only reads "#/…" hashes,
// so these never change the app route.
export const PUBLIC_NAV = [
  { href: '#features', labelKey: 'lpNavFeatures' },
  { href: '#how-it-works', labelKey: 'lpNavHowItWorks' },
  { href: '#claims', labelKey: 'lpNavClaims' },
  { href: '#faq', labelKey: 'lpNavFaq' },
] as const;
