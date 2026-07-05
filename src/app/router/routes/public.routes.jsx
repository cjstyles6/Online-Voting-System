import { PublicLayout } from '@/layouts/PublicLayout.jsx';
import { ROUTES } from '@/constants/routes.js';
import { ElectionGuidePage } from '@/pages/guide/ElectionGuidePage.jsx';
import { LandingPage } from '@/pages/landing/LandingPage.jsx';
import { ComingSoonPage } from '@/pages/placeholders/ComingSoonPage.jsx';

export const publicRoutes = {
  element: <PublicLayout />,
  children: [
    {
      path: ROUTES.home,
      element: <LandingPage />,
    },
    {
      path: ROUTES.guide,
      element: <ElectionGuidePage />,
    },
    {
      path: ROUTES.selectRoleDemo,
      element: (
        <ComingSoonPage
          eyebrow="Role redirect demo"
          title="Login redirect target is ready."
          description="After real dashboards are implemented, this route will be replaced with role-based navigation for admins, voters, and candidates."
        />
      ),
    },
    {
      path: ROUTES.unauthorized,
      element: (
        <ComingSoonPage
          eyebrow="Unauthorized"
          title="You do not have access to this area."
          description="Role-based access pages will become active after authentication and user roles are implemented."
        />
      ),
    },
  ],
};
