export type RieScoreComponent =
  | 'evidenceCompleteness'
  | 'resolutionConfirmation'
  | 'citizenSatisfaction'

export type ResolutionIntegrityStatus =
  | 'PENDING'
  | 'INTEGRITY_VERIFIED'
  | 'INTEGRITY_UNVERIFIED'
  | 'REJECTED'

export interface RieEvidenceCompletenessInput {
  evidenceCount: number
  hasLocation: boolean
  hasDescription: boolean
}

export interface ResolutionConfirmationInput {
  authorityConfirmed: boolean
  citizenConfirmed: boolean
}

export interface CitizenSatisfactionSurveyInput {
  hasSurvey: boolean
  satisfied: boolean
  rating?: number | null
}

export interface RieScoreResult {
  score: number
  components: Record<RieScoreComponent, number>
  thresholdMet: boolean
  integrityStatus: ResolutionIntegrityStatus
}

export interface ResolutionIntegrityRecord {
  _id?: string
  complaintId: string
  score: number
  components: Record<RieScoreComponent, number>
  threshold: number
  integrityStatus: ResolutionIntegrityStatus
  verifiedAt?: Date | null
  verifiedBy?: string | null
  evidenceCompleteness: number
  resolutionConfirmation: number
  citizenSatisfaction: number
  createdAt?: Date
  updatedAt?: Date
}
