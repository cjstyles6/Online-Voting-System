import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes.js';
import { authRoutes } from './routes/auth.routes.jsx';
import { protectedRoutes } from './routes/protected.routes.jsx';
import { publicRoutes } from './routes/public.routes.jsx';

export const router = createBrowserRouter([
  publicRoutes,
  authRoutes,
  protectedRoutes,
  {
    path: '*',
    element: <Navigate to={ROUTES.dashboard.root} replace />,
  },
]);
