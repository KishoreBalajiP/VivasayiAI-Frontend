import { config } from '../config';

// Warm up DNS + TLS to the hosts the sign-in flow is about to hit (Cognito, Google, our API), so
// the redirect chain after "Sign in" does not pay a cold connection on every hop. Idempotent.
const added = new Set<string>();

const originOf = (value: string): string | null => {
  if (!value) return null;
  try {
    return new URL(value.includes('://') ? value : `https://${value}`).origin;
  } catch {
    return null;
  }
};

export const preconnectAuthHosts = (): void => {
  if (typeof document === 'undefined') return;
  const origins = [
    originOf(config.cognito.domain),
    'https://accounts.google.com',
    originOf(config.apiUrl),
  ];
  for (const origin of origins) {
    if (!origin || added.has(origin) || origin === window.location.origin) continue;
    added.add(origin);
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  }
};
