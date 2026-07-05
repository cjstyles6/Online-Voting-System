import { ROUTES } from '@/constants/routes.js';
import { AdminSetupPage } from '@/pages/auth/AdminSetupPage.jsx';
import { AuthLayout } from '@/pages/auth/AuthLayout.jsx';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage.jsx';
import { LoginPage } from '@/pages/auth/LoginPage.jsx';
import { RegisterPage } from '@/pages/auth/RegisterPage.jsx';

export const authRoutes = {
  path: ROUTES.auth.root,
  element: <AuthLayout />,
  children: [
    {
      path: ROUTES.auth.loginPath,
      element: <LoginPage />,
    },
    {
      path: ROUTES.auth.registerPath,
      element: <RegisterPage />,
    },
    {
      path: ROUTES.auth.forgotPasswordPath,
      element: <ForgotPasswordPage />,
    },
    {
      path: 'admin-setup',
      element: <AdminSetupPage />,
    },
  ],
};
