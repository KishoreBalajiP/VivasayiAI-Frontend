import { lazy, Suspense, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { LoginScreen } from './components/LoginScreen';
import { AuthSplash } from './components/landing/AuthSplash';

// Code-splitting boundary. The signed-in workspace (chat, claims, admin review, maps…) is a large
// bundle; a visitor on the public page should not download it before they can even click
// "Sign in". The landing page renders from the small entry chunk and the workspace loads lazily —
// prefetched in idle time so it is usually ready by the time sign-in completes.
const loadApp = () => import('./App');
const App = lazy(loadApp);

const prefetchApp = () => {
  const run = () => void loadApp();
  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(run);
  } else {
    setTimeout(run, 1500);
  }
};

export default function Root() {
  const { user, isLoading } = useAuth();
  const isOAuthCallback = new URLSearchParams(window.location.search).has('code');

  useEffect(() => {
    // Returning from Google: fetch the workspace in parallel with the token exchange.
    if (isOAuthCallback) void loadApp();
    else prefetchApp();
  }, [isOAuthCallback]);

  if (isLoading) return <AuthSplash signingIn={isOAuthCallback} />;

  if (!user) {
    // `autoRequest={false}`: the public page never prompts for location permission.
    return (
      <LocationProvider autoRequest={false}>
        <LoginScreen />
      </LocationProvider>
    );
  }

  return (
    <Suspense fallback={<AuthSplash />}>
      <App />
    </Suspense>
  );
}
