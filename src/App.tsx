import { Suspense, lazy } from 'react';
import { Layout } from './components/Layout';
import { RouterProvider, useRouter } from './lib/router';
import { ThemeProvider } from './lib/theme';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const CandidateDossierPage = lazy(() =>
  import('./pages/CandidateDossierPage').then((m) => ({ default: m.CandidateDossierPage }))
);
const ComparePage = lazy(() =>
  import('./pages/ComparePage').then((m) => ({ default: m.ComparePage }))
);
const CharterPage = lazy(() =>
  import('./pages/CharterPage').then((m) => ({ default: m.CharterPage }))
);
const EditorialDeskPage = lazy(() =>
  import('./pages/EditorialDeskPage').then((m) => ({ default: m.EditorialDeskPage }))
);
const HowToPage = lazy(() =>
  import('./pages/HowToPage').then((m) => ({ default: m.HowToPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
      Loading verified public records...
    </div>
  );
}

function RouteSwitch() {
  const { pathname } = useRouter();

  if (pathname === '/') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <HomePage />
      </Suspense>
    );
  }
  if (pathname.startsWith('/candidate/')) {
    const slug = pathname.replace('/candidate/', '').split('/')[0];
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <CandidateDossierPage slug={slug} />
      </Suspense>
    );
  }
  if (pathname === '/compare') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <ComparePage />
      </Suspense>
    );
  }
  if (pathname === '/charter') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <CharterPage />
      </Suspense>
    );
  }
  if (pathname === '/admin/desk') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <EditorialDeskPage />
      </Suspense>
    );
  }
  if (pathname === '/how-to' || pathname === '/guide') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <HowToPage />
      </Suspense>
    );
  }
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <HomePage />
    </Suspense>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <Layout>
          <RouteSwitch />
        </Layout>
      </RouterProvider>
    </ThemeProvider>
  );
}
