import { createBrowserRouter, Navigate } from 'react-router';
import RootLayout from '@/components/layout/RootLayout';
import AuthLayout from '@/modules/auth/layouts/AuthLayout';
import AppShell from '@/components/layout/AppShell';
import { PublicOnly, RequireSession } from '@/app/router/guards';
import { loadPage } from '@/app/router/loadPage';
import { ErrorPage } from '@/app/router/ErrorPage';
import NotFoundPage from '@/app/router/NotFoundPage';

// The code of each page is downloaded on its own, so that opening the application does not need all.
const pages = {
  forgotPassword: () => import('@/modules/auth/pages/ForgotPasswordPage'),
  logIn: () => import('@/modules/auth/pages/LogInPage'),
  oauthRedirect: () => import('@/modules/auth/pages/OAuthRedirectPage'),
  resetPassword: () => import('@/modules/auth/pages/ResetPasswordPage'),
  signUp: () => import('@/modules/auth/pages/SignUpPage'),
  dashboard: () => import('@/modules/dashboard/pages/DashboardPage'),
  profile: () => import('@/modules/auth/profile/pages/ProfilePage'),
  projectCreate: () => import('@/modules/project/setup/pages/ProjectCreatePage'),
  researchGroupDetail: () => import('@/modules/researchgroup/pages/ResearchGroupDetailPage'),
  researchGroups: () => import('@/modules/researchgroup/pages/ResearchGroupsPage'),
  projects: () => import('@/modules/project/core/pages/ProjectsPage'),
  projectDetail: () => import('@/modules/project/core/pages/ProjectDetailPage'),
  projectAnnotation: () => import('@/modules/project/annotation/pages/ProjectAnnotationPage'),
};

/** Downloads the rest of the pages in advance, so that opening them later does not have to wait. */
export function preloadPages(): void {
  for (const importPage of Object.values(pages)) {
    // If one fails, it is downloaded again when it is opened.
    importPage().catch(() => undefined);
  }
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    // Nothing to show while the code of the first page arrives.
    HydrateFallback: () => null,
    children: [
      {
        index: true,
        element: <Navigate replace to="/auth/login" />,
      },
      {
        path: 'auth',
        element: (
          <PublicOnly>
            <AuthLayout />
          </PublicOnly>
        ),
        children: [
          {
            path: 'login',
            lazy: () => loadPage(pages.logIn),
          },
          {
            path: 'signup',
            lazy: () => loadPage(pages.signUp),
          },
          {
            path: 'forgot-password',
            lazy: () => loadPage(pages.forgotPassword),
          },
          {
            path: 'reset-password',
            lazy: () => loadPage(pages.resetPassword),
          },
        ],
      },
      {
        path: 'oauth2/redirect',
        lazy: () => loadPage(pages.oauthRedirect),
      },
      {
        path: 'home',
        element: (
          <RequireSession>
            <AppShell />
          </RequireSession>
        ),
        children: [
          {
            // On its own route, so that the menu is still there when a page fails.
            errorElement: <ErrorPage embedded />,
            children: [
              {
                index: true,
                lazy: () => loadPage(pages.dashboard),
              },
              {
                path: 'research-groups',
                lazy: () => loadPage(pages.researchGroups),
              },
              {
                path: 'research-groups/:id',
                lazy: () => loadPage(pages.researchGroupDetail),
              },
              {
                path: 'projects',
                lazy: () => loadPage(pages.projects),
              },
              {
                path: 'projects/create',
                lazy: () => loadPage(pages.projectCreate),
              },
              {
                path: 'projects/:projectId',
                lazy: () => loadPage(pages.projectDetail),
              },
              {
                path: 'projects/:projectId/annotate',
                lazy: () => loadPage(pages.projectAnnotation),
              },
              {
                path: 'profile',
                lazy: () => loadPage(pages.profile),
              },
              {
                path: '*',
                element: <NotFoundPage embedded />,
              },
            ],
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
