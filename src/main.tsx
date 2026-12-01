import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Root from './Root.tsx';
// Self-hosted fonts (no Google Fonts request): Inter for Latin, Noto Sans Tamil for Tamil.
// Only the Latin/Tamil subsets and the four weights the UI uses are bundled; font-display: swap.
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/noto-sans-tamil/tamil-400.css';
import '@fontsource/noto-sans-tamil/tamil-500.css';
import '@fontsource/noto-sans-tamil/tamil-600.css';
import '@fontsource/noto-sans-tamil/tamil-700.css';
import './index.css';
import i18n from './i18n';
import { AuthProvider } from './context/AuthContext';

// Keep the document's lang attribute in sync with the active UI language so screen readers
// announce text with the correct language (i18n already drives the UI strings).
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.language;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <Root />
    </AuthProvider>
  </StrictMode>
);