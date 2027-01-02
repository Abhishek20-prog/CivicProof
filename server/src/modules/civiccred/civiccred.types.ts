import mongoose from 'mongoose'

export type CivicCredActivityType =
  | 'COMPLAINT_FILED'
  | 'COMPLAINT_VERIFIED'
  | 'EVIDENCE_SUBMITTED'
  | 'EVIDENCE_VERIFIED'
  | 'SURVEY_SUBMITTED'
  | 'SURVEY_WITH_EVIDENCE'
  | 'FOLLOW_UP'
  | 'RECURRING_ISSUE'
  | 'RESOLUTION_CONTRIBUTION'
  | 'REVERSAL'
  | 'ADMIN_ADJUSTMENT'

export interface CivicCredLevel {
  id: string
  name: string
  minPoints: number
  index: number
}

export const CIVICRED_LEVELS: CivicCredLevel[] = [
  { id: 'civic-newcomer', name: 'Civic Newcomer', minPoints: 0, index: 0 },
  { id: 'civic-observer', name: 'Civic Observer', minPoints: 25, index: 1 },
  { id: 'civic-contributor', name: 'Civic Contributor', minPoints: 75, index: 2 },
  { id: 'active-citizen', name: 'Active Citizen', minPoints: 175, index: 3 },
  { id: 'civic-guardian', name: 'Civic Guardian', minPoints: 350, index: 4 },
  { id: 'civic-champion', name: 'Civic Champion', minPoints: 700, index: 5 },
  { id: 'civic-legend', name: 'Civic Legend', minPoints: 1200, index: 6 },
]

export const CIVICRED_POINT_VALUES: Record<CivicCredActivityType, number> = {
  COMPLAINT_FILED: 8,
  COMPLAINT_VERIFIED: 0,
  EVIDENCE_SUBMITTED: 4,
  EVIDENCE_VERIFIED: 0,
  SURVEY_SUBMITTED: 2,
  SURVEY_WITH_EVIDENCE: 3,
  FOLLOW_UP: 3,
  RECURRING_ISSUE: 6,
  RESOLUTION_CONTRIBUTION: 6,
  REVERSAL: 0,
  ADMIN_ADJUSTMENT: 0,
}

export interface CivicCredStats {
  verifiedComplaints: number
  evidenceSubmissions: number
  surveys: number
  serviceCategories: number
  activeMonths: number
  resolutionReports: number
  complaintsFiled: number
  roadReports: number
  sanitationReports: number
  waterReports: number
}

export const CIVICRED_BADGES = [
  { id: 'genuine-reporter', name: 'Genuine Reporter', stat: 'verifiedComplaints', target: 5, kind: 'achievement' as const },
  { id: 'evidence-expert', name: 'Evidence Expert', stat: 'evidenceSubmissions', target: 5, kind: 'achievement' as const },
  { id: 'community-verifier', name: 'Community Verifier', stat: 'surveys', target: 10, kind: 'achievement' as const },
  { id: 'neighborhood-guardian', name: 'Neighborhood Guardian', stat: 'serviceCategories', target: 3, kind: 'achievement' as const },
  { id: 'consistent-contributor', name: 'Consistent Contributor', stat: 'activeMonths', target: 3, kind: 'achievement' as const },
  { id: 'resolution-ally', name: 'Resolution Ally', stat: 'resolutionReports', target: 5, kind: 'achievement' as const },
]

export interface ICivicCredTransaction extends mongoose.Document {
  userId: mongoose.Types.ObjectId
  activityType: CivicCredActivityType
  points: number
  referenceType: string | null
  referenceId: string | null
  activityKey: string
  metadata?: Record<string, unknown> | null
  reversed: boolean
  reversalOf?: mongoose.Types.ObjectId | null
  createdAt?: Date
  updatedAt?: Date
}

export interface CivicCredTransaction {
  _id?: string
  userId: string
  activityType: CivicCredActivityType
  points: number
  referenceType?: string | null
  referenceId?: string | null
  activityKey: string
  metadata?: Record<string, unknown> | null
  reversed: boolean
  reversalOf?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export interface CivicCredSummary {
  _id?: string
  userId: string
  totalPoints: number
  levelIndex: number
  levelId: string
  levelName: string
  stats: CivicCredStats
  monthlyPoints: number
  monthlyMonthKey: string
  earnedBadges: string[]
  lastActivityAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export interface CivicCredFilters {
  page?: number
  limit?: number
}

export interface PaginatedTransactions {
  transactions: CivicCredTransaction[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface LeaderboardEntry {
  rank: number
  userId: string
  displayName: string | null
  locality: string | null
  totalPoints: number
  levelId: string
  levelName: string
  badgeCount: number
}

export interface CivicCredLeaderboard {
  scope: 'monthly' | 'lifetime' | 'locality'
  entries: LeaderboardEntry[]
  generatedAt: Date
}