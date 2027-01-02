import { createBrowserRouter } from 'react-router-dom'
import { AuthenticationGuard } from './AuthenticationGuard'
import { RoleGuard } from './RoleGuard'
import { PublicLayout } from '../layouts/PublicLayout'
import { CitizenLayout } from '../layouts/CitizenLayout'
import { WorkerLayout } from '../layouts/WorkerLayout'
import { AuthorityLayout } from '../layouts/AuthorityLayout'
import { UnauthorizedPage } from './UnauthorizedPage'
import { NotFoundPage } from './NotFoundPage'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { ComplaintList } from '../features/complaints/ComplaintList'
import { ComplaintForm } from '../features/complaints/ComplaintForm'
import { ComplaintDetail } from '../features/complaints/ComplaintDetail'
import { DepartmentList } from '../features/departments/DepartmentList'
import { DepartmentForm } from '../features/departments/DepartmentForm'
import { AuthorityList } from '../features/authority/AuthorityList'
import { AuthorityForm } from '../features/authority/AuthorityForm'
import { AssignmentList } from '../features/assignments/AssignmentList'
import { AssignmentForm } from '../features/assignments/AssignmentForm'
import { WorkOrderList } from '../features/work-orders/WorkOrderList'
import { WorkOrderForm } from '../features/work-orders/WorkOrderForm'
import { EvidenceList } from '../features/evidence/EvidenceList'
import { EvidenceForm } from '../features/evidence/EvidenceForm'
import { CitizenDashboardPage } from '../features/dashboard/CitizenDashboardPage'
import { NotificationsPage } from '../features/dashboard/NotificationsPage'
import { ProfilePage } from '../features/dashboard/ProfilePage'
import { SettingsPage } from '../features/dashboard/SettingsPage'
import { SupervisorDashboardPage } from '../features/dashboard/SupervisorDashboardPage'
import { AuthorityDashboardPage } from '../features/dashboard/AuthorityDashboardPage'
import { VerificationForm } from '../features/verification/VerificationForm'
import { VerificationStatusPage } from '../features/verification/VerificationStatusPage'
import { FeedbackPage } from '../features/feedback/FeedbackPage'
import { EscalationsPage } from '../features/escalations/EscalationsPage'
import { CivicCredPage } from '../features/civiccred/CivicCredPage'
import { SurveysPage } from '../features/surveys/SurveysPage'


import { LandingPage } from '../pages/LandingPage'

const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
    ],
  },
  {
    path: '/',
    element: <AuthenticationGuard />,
    children: [
      {
        path: '/',
        element: <CitizenLayout />,
        children: [
          {
            path: 'dashboard',
            element: <CitizenDashboardPage />,
          },
          {
            path: 'verification-status',
            element: <VerificationStatusPage />,
          },
          {
            path: 'verification/apply',
            element: <RoleGuard roles={['CITIZEN', 'FIELD_WORKER', 'SUPERVISOR', 'AUTHORITY', 'HIGHER_AUTHORITY']}>
              <VerificationForm requestedRole="SUPERVISOR" />
            </RoleGuard>,
          },
          {
            path: 'verification/apply/authority',
            element: <RoleGuard roles={['CITIZEN', 'FIELD_WORKER', 'SUPERVISOR', 'AUTHORITY', 'HIGHER_AUTHORITY']}>
              <VerificationForm requestedRole="AUTHORITY" />
            </RoleGuard>,
          },
          {
            path: 'complaints',
            element: <ComplaintList />,
          },
          {
            path: 'complaints/new',
            element: <ComplaintForm />,
          },
          {
            path: 'complaints/:id',
            element: <ComplaintDetail />,
          },
          {
            path: 'evidence',
            element: <EvidenceList />,
          },
          {
            path: 'evidence/new',
            element: <EvidenceForm />,
          },
          {
            path: 'evidence/:id',
            element: <EvidenceForm />,
          },
          {
            path: 'notifications',
            element: <NotificationsPage />,
          },
          {
            path: 'feedback',
            element: <FeedbackPage />,
          },
          {
            path: 'escalations',
            element: <EscalationsPage />,
          },
          {
            path: 'civiccred',
            element: <CivicCredPage />,
          },
          {
            path: 'surveys',
            element: <SurveysPage />,
          },
          {
            path: 'profile',
            element: <ProfilePage />,
          },
          {
            path: 'settings',
            element: <SettingsPage />,
          },
        ],
      },
      {
        path: '/',
        element: <WorkerLayout />,
        children: [
          {
            path: 'supervisor-dashboard',
            element: <RoleGuard roles={['SUPERVISOR']}>
              <SupervisorDashboardPage />
            </RoleGuard>,
          },
          {
            path: 'work-orders',
            element: <RoleGuard roles={['FIELD_WORKER', 'SUPERVISOR']}>
              <WorkOrderList />
            </RoleGuard>,
          },
          {
            path: 'work-orders/new',
            element: <RoleGuard roles={['FIELD_WORKER', 'SUPERVISOR']}>
              <WorkOrderForm />
            </RoleGuard>,
          },
          {
            path: 'work-orders/:id',
            element: <RoleGuard roles={['FIELD_WORKER', 'SUPERVISOR']}>
              <WorkOrderForm />
            </RoleGuard>,
          },
          {
            path: 'assignments',
            element: <RoleGuard roles={['FIELD_WORKER', 'SUPERVISOR']}>
              <AssignmentList />
            </RoleGuard>,
          },
          {
            path: 'assignments/new',
            element: <RoleGuard roles={['FIELD_WORKER', 'SUPERVISOR']}>
              <AssignmentForm />
            </RoleGuard>,
          },
          {
            path: 'assignments/:id',
            element: <RoleGuard roles={['FIELD_WORKER', 'SUPERVISOR']}>
              <AssignmentForm />
            </RoleGuard>,
          },
        ],
      },
      {
        path: '/',
        element: <AuthorityLayout />,
        children: [
          {
            path: 'authority-dashboard',
            element: <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
              <AuthorityDashboardPage />
            </RoleGuard>,
          },
          {
            path: 'authority',
            element: <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
              <AuthorityList />
            </RoleGuard>,
          },
          {
            path: 'authority/new',
            element: <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
              <AuthorityForm />
            </RoleGuard>,
          },
          {
            path: 'authority/:id',
            element: <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
              <AuthorityForm />
            </RoleGuard>,
          },
          {
            path: 'departments',
            element: <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
              <DepartmentList />
            </RoleGuard>,
          },
          {
            path: 'departments/new',
            element: <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
              <DepartmentForm />
            </RoleGuard>,
          },
          {
            path: 'departments/:id',
            element: <RoleGuard roles={['AUTHORITY', 'HIGHER_AUTHORITY']}>
              <DepartmentForm />
            </RoleGuard>,
          },
        ],
      },
      {
        path: '/unauthorized',
        element: <UnauthorizedPage />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

export default router
