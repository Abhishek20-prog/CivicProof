export interface CivicCredLevel {
  id: string
  name: string
  minPoints: number
  index: number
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
  lastActivityAt?: string | null
  createdAt?: string
  updatedAt?: string
}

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

export interface CivicCredTransaction {
  _id?: string
  id?: string
  userId: string
  activityType: CivicCredActivityType
  points: number
  referenceType?: string | null
  referenceId?: string | null
  activityKey: string
  metadata?: Record<string, unknown> | null
  reversed: boolean
  reversalOf?: string | null
  createdAt?: string
  updatedAt?: string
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

export type LeaderboardScope = 'monthly' | 'lifetime' | 'locality'

export interface CivicCredLeaderboard {
  scope: LeaderboardScope
  entries: LeaderboardEntry[]
  generatedAt: string
}

export interface CivicCredBadge {
  id: string
  name: string
  stat: string
  target: number
  kind: 'achievement' | 'level'
}
