import authRouter from './auth/auth.routes'
import usersRouter from './users/user.routes'
import departmentsRouter from './departments/departments.routes'
import complaintsRouter from './complaints/complaints.routes'
import authorityRouter from './authority/authority.routes'
import assignmentsRouter from './assignments/assignments.routes'
import workOrdersRouter from './work-orders/work-orders.routes'
import evidenceRouter from './evidence/evidence.routes'
import verificationRouter from './verification/verification.routes'
import notificationsRouter from './notifications/notifications.routes'
import rieRouter from './rie/rie.routes'
import feedbackRouter from './feedback/feedback.routes'
import escalationRouter from './escalations/escalations.routes'
import civicCredRouter from './civiccred/civiccred.routes'
import surveysRouter from './surveys/surveys.routes'
export const moduleRouters = [
  { path: '/auth', router: authRouter },
  { path: '/users', router: usersRouter },
  { path: '/departments', router: departmentsRouter },
  { path: '/complaints', router: complaintsRouter },
  { path: '/authority', router: authorityRouter },
  { path: '/assignments', router: assignmentsRouter },
  { path: '/work-orders', router: workOrdersRouter },
  { path: '/evidence', router: evidenceRouter },
  { path: '/verification', router: verificationRouter },
  { path: '/notifications', router: notificationsRouter },
  { path: '/rie', router: rieRouter },
  { path: '/feedback', router: feedbackRouter },
  { path: '/escalations', router: escalationRouter },
  { path: '/civiccred', router: civicCredRouter },
  { path: '/surveys', router: surveysRouter },
]

export {
  authRouter,
  usersRouter,
  departmentsRouter,
  complaintsRouter,
  authorityRouter,
  assignmentsRouter,
  workOrdersRouter,
  evidenceRouter,
  verificationRouter,
  notificationsRouter,
  rieRouter,
  feedbackRouter,
  escalationRouter,
  civicCredRouter,
  surveysRouter,
}
