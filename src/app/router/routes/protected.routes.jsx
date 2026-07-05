import { Navigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout.jsx';
import { ROLES } from '@/constants/roles.js';
import { ROUTES } from '@/constants/routes.js';
import { ProtectedRoute } from '@/routes/ProtectedRoute.jsx';
import { RoleBasedRoute } from '@/routes/RoleBasedRoute.jsx';
import { CandidateDashboardLayout } from '@/layouts/dashboard/CandidateDashboardLayout.jsx';
import { CandidateDashboardPage } from '@/pages/candidate/dashboard/CandidateDashboardPage.jsx';
import { CandidateProfilePage } from '@/pages/candidate/profile/CandidateProfilePage.jsx';
import { CandidateCampaignPage } from '@/pages/candidate/campaign/CandidateCampaignPage.jsx';
import { CandidateMessagesPage } from '@/pages/candidate/messages/CandidateMessagesPage.jsx';
import { CandidateSettingsPage } from '@/pages/candidate/settings/CandidateSettingsPage.jsx';
import { StudentDashboardLayout } from '@/layouts/dashboard/StudentDashboardLayout.jsx';
import { StudentDashboardPage } from '@/pages/student/dashboard/StudentDashboardPage.jsx';
import { CandidateApplicationPage } from '@/pages/student/candidates/CandidateApplicationPage.jsx';
import { CandidateDetailsPage } from '@/pages/student/candidates/CandidateDetailsPage.jsx';
import { CandidatesPage } from '@/pages/student/candidates/CandidatesPage.jsx';
import { ElectionDetailsPage } from '@/pages/student/elections/ElectionDetailsPage.jsx';
import { ElectionsPage } from '@/pages/student/elections/ElectionsPage.jsx';
import { VotingHomePage } from '@/pages/student/voting/VotingHomePage.jsx';
import { VotingFlowPage } from '@/pages/student/voting/VotingFlowPage.jsx';
import { VotingSuccessPage } from '@/pages/student/voting/VotingSuccessPage.jsx';
import { ResultsOverviewPage } from '@/pages/student/results/ResultsOverviewPage.jsx';
import { ResultDetailsPage } from '@/pages/student/results/ResultDetailsPage.jsx';
import { NotificationsPage } from '@/pages/student/notifications/NotificationsPage.jsx';
import { StudentProfilePage } from '@/pages/student/profile/StudentProfilePage.jsx';
import { StudentSettingsPage } from '@/pages/student/settings/StudentSettingsPage.jsx';
import { CandidateAnalyticsPage } from '@/pages/candidate/analytics/CandidateAnalyticsPage.jsx';
import { AdminResultsPage } from '@/pages/admin/results/AdminResultsPage.jsx';
import AdminResultDetailsPage from '@/pages/admin/results/AdminResultDetailsPage.jsx';
import { RoutePlaceholder } from '../RoutePlaceholder.jsx';
import { AdminLayout } from '@/layouts/admin/AdminLayout.jsx';
import AdminDashboardPage from '@/pages/admin/dashboard/AdminDashboardPage.jsx';
import AdminElectionsPage from '@/pages/admin/elections/AdminElectionsPage.jsx';
import CreateElectionPage from '@/pages/admin/elections/CreateElectionPage.jsx';
import AdminElectionDetailsPage from '@/pages/admin/elections/ElectionDetailsPage.jsx';
import EditElectionPage from '@/pages/admin/elections/EditElectionPage.jsx';
import PositionsManagementPage from '@/pages/admin/positions/PositionsManagementPage.jsx';
import CreatePositionPage from '@/pages/admin/positions/CreatePositionPage.jsx';
import PositionDetailsPage from '@/pages/admin/positions/PositionDetailsPage.jsx';
import EditPositionPage from '@/pages/admin/positions/EditPositionPage.jsx';
import CandidatesManagementPage from '@/pages/admin/candidates/CandidatesManagementPage.jsx';
import AdminCandidateDetailsPage from '@/pages/admin/candidates/CandidateDetailsPage.jsx';
import PendingApprovalsPage from '@/pages/admin/candidates/PendingApprovalsPage.jsx';
import UserManagementOverviewPage from '@/pages/admin/users/UserManagementOverviewPage.jsx';
import UsersDirectoryPage from '@/pages/admin/users/UsersDirectoryPage.jsx';
import AdminUserDetailsPage from '@/pages/admin/users/UserDetailsPage.jsx';
import AdminAuditLogsPage from '@/pages/admin/audit-logs/AdminAuditLogsPage.jsx';
import AdminSettingsPage from '@/pages/admin/settings/AdminSettingsPage.jsx';

export const protectedRoutes = {
  element: <ProtectedRoute />,
  children: [
    {
      element: <AppLayout />,
      children: [
        {
          path: ROUTES.dashboard.root,
          element: <RoutePlaceholder />,
        },
        {
          element: <RoleBasedRoute allowedRoles={[ROLES.admin]} />,
          children: [
            {
              path: ROUTES.admin.root,
              element: <AdminLayout />,
              children: [
                { index: true, element: <Navigate replace to={ROUTES.admin.dashboard} /> },
                { path: 'dashboard', element: <AdminDashboardPage /> },
                { path: 'elections', element: <AdminElectionsPage /> },
                { path: 'elections/create', element: <CreateElectionPage /> },
                { path: 'elections/:electionId/positions', element: <PositionsManagementPage /> },
                { path: 'elections/:electionId/positions/create', element: <CreatePositionPage /> },
                { path: 'elections/:electionId/positions/:positionId', element: <PositionDetailsPage /> },
                { path: 'elections/:electionId/positions/:positionId/edit', element: <EditPositionPage /> },
                { path: 'elections/:id', element: <AdminElectionDetailsPage /> },
                { path: 'elections/:id/edit', element: <EditElectionPage /> },
                { path: 'candidates', element: <CandidatesManagementPage /> },
                { path: 'candidates/pending', element: <PendingApprovalsPage /> },
                { path: 'candidates/approved', element: <CandidatesManagementPage statusScope="Approved" /> },
                { path: 'candidates/rejected', element: <CandidatesManagementPage statusScope="Rejected" /> },
                { path: 'candidates/:candidateId', element: <AdminCandidateDetailsPage /> },
                { path: 'users', element: <UserManagementOverviewPage /> },
                { path: 'users/students', element: <UsersDirectoryPage type="students" /> },
                { path: 'users/candidates', element: <UsersDirectoryPage type="candidates" /> },
                { path: 'users/admins', element: <UsersDirectoryPage type="admins" /> },
                { path: 'users/:userId', element: <AdminUserDetailsPage /> },
                { path: 'results', element: <AdminResultsPage /> },
                { path: 'results/:electionId', element: <AdminResultDetailsPage /> },
                { path: 'audit-logs', element: <AdminAuditLogsPage /> },
                { path: 'settings', element: <AdminSettingsPage /> },
              ]
            }
          ],
        },
        {
          element: <RoleBasedRoute allowedRoles={[ROLES.student]} />,
          children: [
            {
              path: ROUTES.student.root,
              element: <StudentDashboardLayout />,
              children: [
                { index: true, element: <Navigate replace to={ROUTES.student.dashboard} /> },
                { path: 'dashboard', element: <StudentDashboardPage /> },
                { path: 'elections', element: <ElectionsPage /> },
                { path: 'elections/:id', element: <ElectionDetailsPage /> },
                { path: 'candidates', element: <CandidatesPage /> },
                { path: 'candidates/:id', element: <CandidateDetailsPage /> },
                { path: 'apply-candidate', element: <CandidateApplicationPage /> },
                { path: 'vote', element: <VotingHomePage /> },
                { path: 'vote/success', element: <VotingSuccessPage /> },
                { path: 'vote/:electionId/:positionId', element: <VotingFlowPage /> },
                { path: 'vote/:electionId', element: <VotingFlowPage /> },
                { path: 'results', element: <ResultsOverviewPage /> },
                { path: 'results/:electionId', element: <ResultDetailsPage /> },
                { path: 'notifications', element: <NotificationsPage /> },
                { path: 'profile', element: <StudentProfilePage /> },
                { path: 'settings', element: <StudentSettingsPage /> },
              ],
            },
          ],
        },
        {
          element: <RoleBasedRoute allowedRoles={[ROLES.candidate]} />,
          children: [
            {
              path: ROUTES.candidate.root,
              element: <CandidateDashboardLayout />,
              children: [
                { index: true, element: <Navigate replace to={ROUTES.candidate.dashboard} /> },
                { path: 'dashboard', element: <CandidateDashboardPage /> },
                { path: 'profile', element: <CandidateProfilePage /> },
                { path: 'campaign', element: <CandidateCampaignPage /> },
                { path: 'analytics', element: <CandidateAnalyticsPage /> },
                { path: 'messages', element: <CandidateMessagesPage /> },
                { path: 'settings', element: <CandidateSettingsPage /> },
              ],
            },
          ],
        },
        {
          path: ROUTES.elections.root,
          element: <RoutePlaceholder />,
        },
        {
          path: ROUTES.positions.root,
          element: <RoutePlaceholder />,
        },
        {
          path: ROUTES.candidates.root,
          element: <RoutePlaceholder />,
        },
        {
          path: ROUTES.voting.root,
          element: <RoutePlaceholder />,
        },
      ],
    },
  ],
};
