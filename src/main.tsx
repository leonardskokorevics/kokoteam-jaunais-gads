import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext';
import { UiProvider, Spinner } from './lib/ui';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import './styles/global.css';

const About = lazy(() => import('./pages/About'));
const Year2026 = lazy(() => import('./pages/Year2026'));
const Year2027 = lazy(() => import('./pages/Year2027'));
const TinPouring = lazy(() => import('./pages/TinPouring'));
const Wishes = lazy(() => import('./pages/Wishes'));
const Profile = lazy(() => import('./pages/Profile'));

const wrap = (el: React.ReactNode) => <Suspense fallback={<div className="container section"><Spinner /></div>}>{el}</Suspense>;

function NotFound() {
  return (
    <div className="container section center">
      <h1 className="h2">Šī lapa ir pazudusi sniegā ❄️</h1>
      <a className="btn btn-gold" href="#/">Uz sākumu →</a>
    </div>
  );
}

const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'par-koko', element: wrap(<About />) },
      { path: 'aizejosais-gads', element: wrap(<Year2026 />) },
      { path: 'nakamais-gads', element: wrap(<Year2027 />) },
      { path: 'laimes-liesana', element: wrap(<TinPouring />) },
      { path: 'velejumu-siena', element: wrap(<Wishes />) },
      { path: 'profils', element: wrap(<Profile />) },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UiProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </UiProvider>
  </StrictMode>,
);
