import { Request, Response, NextFunction } from 'express'
import { AuthenticatedRequest } from '../auth/auth.types'
import { surveyService } from './surveys.service'
import { AppError } from '../../middleware/error.middleware'
import {
  createSurveySchema,
  updateSurveySchema,
  respondSurveySchema,
  surveyIdParamSchema,
  surveyFiltersSchema,
} from './surveys.validation'

export class SurveyController {
  private parse(id: string, schema: typeof surveyIdParamSchema): string | null {
    const parsed = schema.safeParse({ id })
    if (!parsed.success) return null
    return parsed.data.id
  }

  async createSurvey(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = createSurveySchema.safeParse(req.body)
      if (!parsed.success) {
        next(new AppError(parsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const createdBy = req.user?._id?.toString()
      if (!createdBy) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const survey = await surveyService.createSurvey(parsed.data, createdBy)
      res.status(201).json({ success: true, data: survey })
    } catch (error) {
      next(error)
    }
  }

  async listSurveys(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = surveyFiltersSchema.safeParse(req.query)
      if (!filters.success) {
        next(new AppError(filters.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const result = await surveyService.listSurveys(filters.data ?? {})
      res.status(200).json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  }

  async getSurveyById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = this.parse(req.params.id, surveyIdParamSchema)
      if (!id) {
        next(new AppError('Invalid survey ID', 400))
        return
      }
      const survey = await surveyService.getSurveyById(id)
      if (!survey) {
        next(new AppError('Survey not found', 404))
        return
      }
      res.status(200).json({ success: true, data: survey })
    } catch (error) {
      next(error)
    }
  }

  async updateSurvey(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = this.parse(req.params.id, surveyIdParamSchema)
      if (!id) {
        next(new AppError('Invalid survey ID', 400))
        return
      }
      const bodyParsed = updateSurveySchema.safeParse(req.body)
      if (!bodyParsed.success) {
        next(new AppError(bodyParsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const survey = await surveyService.updateSurvey(id, bodyParsed.data)
      if (!survey) {
        next(new AppError('Survey not found', 404))
        return
      }
      res.status(200).json({ success: true, data: survey })
    } catch (error) {
      next(error)
    }
  }

  async respond(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = this.parse(req.params.id, surveyIdParamSchema)
      if (!id) {
        next(new AppError('Invalid survey ID', 400))
        return
      }
      const bodyParsed = respondSurveySchema.safeParse(req.body)
      if (!bodyParsed.success) {
        next(new AppError(bodyParsed.error.errors.map((e) => e.message).join(', '), 400))
        return
      }
      const respondentId = req.user?._id?.toString()
      if (!respondentId) {
        next(new AppError('Unauthorized', 401))
        return
      }
      const response = await surveyService.respond(id, respondentId, bodyParsed.data)
      res.status(201).json({ success: true, data: response })
    } catch (error) {
      next(error)
    }
  }

  async getResponses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = this.parse(req.params.id, surveyIdParamSchema)
      if (!id) {
        next(new AppError('Invalid survey ID', 400))
        return
      }
      const responses = await surveyService.getResponses(id)
      res.status(200).json({ success: true, data: responses })
    } catch (error) {
      next(error)
    }
  }

  async getResults(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = this.parse(req.params.id, surveyIdParamSchema)
      if (!id) {
        next(new AppError('Invalid survey ID', 400))
        return
      }
      const results = await surveyService.getResults(id)
      res.status(200).json({ success: true, data: results })
    } catch (error) {
      next(error)
    }
  }
}

export const surveyController = new SurveyController()