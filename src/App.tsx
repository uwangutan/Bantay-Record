import { Layout } from './components/Layout';
import { RouterProvider, useRouter } from './lib/router';
import { ThemeProvider } from './lib/theme';
import { CandidateDossierPage } from './pages/CandidateDossierPage';
import { CharterPage } from './pages/CharterPage';
import { ComparePage } from './pages/ComparePage';
import { EditorialDeskPage } from './pages/EditorialDeskPage';
import { HomePage } from './pages/HomePage';

function RouteSwitch() {
  const { pathname } = useRouter();

  if (pathname === '/') {
    return <HomePage />;
  }
  if (pathname.startsWith('/candidate/')) {
    const slug = pathname.replace('/candidate/', '').split('/')[0];
    return <CandidateDossierPage slug={slug} />;
  }
  if (pathname === '/compare') {
    return <ComparePage />;
  }
  if (pathname === '/charter') {
    return <CharterPage />;
  }
  if (pathname === '/admin/desk') {
    return <EditorialDeskPage />;
  }
  return <HomePage />;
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
