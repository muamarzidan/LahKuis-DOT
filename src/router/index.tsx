import { lazy, Suspense } from 'react';
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from 'react-router-dom';

import { useQuizStore } from '../store/quizStore';


// Lazy-loaded (code splitting)
const LoginPage = lazy(() => import('../pages/LoginPage'));
const QuizPage = lazy(() => import('../pages/QuizPage'));
const ResultPage = lazy(() => import('../pages/ResultPage'));

// Loading fallback
function PageLoader() {
  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-brand-purple border-t-transparent rounded-full animate-spin" />
        <p className="font-body text-gray-400 text-sm">Memuat...</p>
      </div>
    </div>
  );
}

//  Private Route Guard
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const user = useQuizStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

//  Result Route Guard
function ResultGuard({ children }: { children: React.ReactNode }) {
  const user = useQuizStore((state) => state.user);
  const session = useQuizStore((state) => state.session);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!session || (session.status !== 'completed' && session.status !== 'timeout')) {
    return <Navigate to="/quiz" replace />;
  }

  return <>{children}</>;
}

//  Main Router
const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    element: (
      <Suspense fallback={<PageLoader />}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: '/quiz',
    element: (
      <PrivateRoute>
        <Suspense fallback={<PageLoader />}>
          <QuizPage />
        </Suspense>
      </PrivateRoute>
    ),
  },
  {
    path: '/result',
    element: (
      <ResultGuard>
        <Suspense fallback={<PageLoader />}>
          <ResultPage />
        </Suspense>
      </ResultGuard>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
