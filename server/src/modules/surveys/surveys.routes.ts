import { Router } from 'express'
import { verifyFirebaseToken, requireRole } from '../auth/middleware/verify-token.middleware'
import { surveyController } from './surveys.controller'

const router = Router()

router.get('/', verifyFirebaseToken, surveyController.listSurveys)
router.get('/:id', verifyFirebaseToken, surveyController.getSurveyById)
router.get('/:id/responses', verifyFirebaseToken, surveyController.getResponses)
router.get('/:id/results', verifyFirebaseToken, surveyController.getResults)

router.post('/', verifyFirebaseToken, requireRole('AUTHORITY', 'HIGHER_AUTHORITY'), surveyController.createSurvey)
router.put('/:id', verifyFirebaseToken, requireRole('AUTHORITY', 'HIGHER_AUTHORITY'), surveyController.updateSurvey)
router.post('/:id/respond', verifyFirebaseToken, surveyController.respond)

export default router