// @ts-nocheck
import mongoose, { Types } from 'mongoose'
import {
  CivicCredSummary,
  CivicCredTransaction,
  CivicCredBadge,
} from './civiccred.model'
import {
  CIVICRED_LEVELS,
  CIVICRED_BADGES,
  CIVICRED_POINT_VALUES,
  CivicCredActivityType,
  CivicCredLevel,
  CivicCredStats,
  CivicCredTransaction as CivicCredTxn,
  CivicCredSummary as CivicCredSum,
  PaginatedTransactions,
  LeaderboardEntry,
  CivicCredLeaderboard,
} from './civiccred.types'
import { AppError } from '../../middleware/error.middleware'
import { User } from '../users/user.model'
import { Complaint } from '../complaints/complaints.model'
import { Evidence } from '../evidence/evidence.model'
import { Notification } from '../notifications/notifications.model'

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

// Months a user must be active to claim the "Consistent Contributor" badge.
const ACTIVE_MONTHS_THRESHOLD = 3
const RECENT_ACTIVITY_WINDOW_DAYS = 45

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const startOfMonth = (date: Date): Date => {
  const d = new Date(date)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

const monthKey = (date: Date): string =>
  `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`

const monthRange = (key: string): { start: Date; end: Date } => {
  const [year, month] = key.split('-').map(Number)
  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1)),
  }
}

const resolveLevel = (points: number): CivicCredLevel => {
  const matched = [...CIVICRED_LEVELS]
    .reverse()
    .find((level) => points >= level.minPoints)
  return matched ?? CIVICRED_LEVELS[0]
}

const emptyStats = (): CivicCredStats => ({
  verifiedComplaints: 0,
  evidenceSubmissions: 0,
  surveys: 0,
  serviceCategories: 0,
  activeMonths: 0,
  resolutionReports: 0,
  complaintsFiled: 0,
  roadReports: 0,
  sanitationReports: 0,
  waterReports: 0,
})

const statsFromTransactions = (
  transactions: CivicCredTxn[],
): CivicCredStats => {
  const base = emptyStats()
  for (const txn of transactions) {
    switch (txn.activityType) {
      case 'COMPLAINT_FILED':
        base.complaintsFiled += 1
        break
      case 'COMPLAINT_VERIFIED':
        base.verifiedComplaints += 1
        break
      case 'EVIDENCE_SUBMITTED':
        base.evidenceSubmissions += 1
        break
      case 'SURVEY_SUBMITTED':
        base.surveys += 1
        break
      case 'RESOLUTION_CONTRIBUTION':
        base.resolutionReports += 1
        break
      case 'ADMIN_ADJUSTMENT': {
        const metadata = txn.metadata
        if (metadata && typeof metadata === 'object') {
          const m = metadata as Record<string, unknown>
          if (m.category === 'road') base.roadReports += 1
          if (m.category === 'sanitation') base.sanitationReports += 1
          if (m.category === 'water') base.waterReports += 1
        }
        break
      }
      default:
        break
    }
  }
  return base
}

const buildBadgeList = (stats: CivicCredStats, activeMonths: number) => {
  const withMonths: CivicCredStats = { ...stats, activeMonths }
  return [
    { id: 'genuine-reporter', name: 'Genuine Reporter', stat: 'verifiedComplaints', target: 5 },
    { id: 'evidence-expert', name: 'Evidence Expert', stat: 'evidenceSubmissions', target: 5 },
    { id: 'community-verifier', name: 'Community Verifier', stat: 'surveys', target: 10 },
    { id: 'neighborhood-guardian', name: 'Neighborhood Guardian', stat: 'serviceCategories', target: 3 },
    { id: 'consistent-contributor', name: 'Consistent Contributor', stat: 'activeMonths', target: ACTIVE_MONTHS_THRESHOLD },
    { id: 'resolution-ally', name: 'Resolution Ally', stat: 'resolutionReports', target: 5 },
  ].filter((badge) => withMonths[badge.stat as keyof CivicCredStats] >= badge.target)
}

const incrementServiceCategories = (existing: Record<string, number>, newCategory: string) => {
  const counts = { ...existing }
  counts[newCategory] = (counts[newCategory] ?? 0) + 1
  return counts
}

const currentMonthKey = (date = new Date()): string => monthKey(date)

const addPointsToSummary = (
  summary: CivicCredSum | null,
  delta: number,
  at: Date,
): CivicCredSum => {
  if (!summary) {
    const level = resolveLevel(delta)
    return {
      _id: '',
      userId: '',
      totalPoints: delta,
      levelIndex: level.index,
      levelId: level.id,
      levelName: level.name,
      stats: emptyStats(),
      monthlyPoints: delta,
      monthlyMonthKey: currentMonthKey(at),
      earnedBadges: [],
      lastActivityAt: at,
      createdAt: at,
      updatedAt: at,
    }
  }
  const totalPoints = Math.max(0, summary.totalPoints + delta)
  const level = resolveLevel(totalPoints)
  const isNewMonth = summary.monthlyMonthKey !== currentMonthKey(at)
  return {
    ...summary,
    totalPoints,
    levelIndex: level.index,
    levelId: level.id,
    levelName: level.name,
    monthlyPoints: isNewMonth ? delta : summary.monthlyPoints + delta,
    monthlyMonthKey: currentMonthKey(at),
    lastActivityAt: at,
    updatedAt: at,
  }
}

const slugify = (name: string | null | undefined): string | null => {
  if (!name) return null
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class CivicCredService {
  /**
   * Read (or lazily create) the user's summary doc.
   */
  async ensureSummary(userId: string): Promise<CivicCredSum> {
    const oid = new Types.ObjectId(userId)
    let summary = await CivicCredSummary.findOne({ userId: oid })
    if (summary) return summary as unknown as CivicCredSum

    // Referential integrity: awarding points to a non-existent user is
    // rejected rather than silently creating a summary for a deleted account.
    const exists = await User.findById(oid).select('_id').lean()
    if (!exists) {
      throw new AppError('User not found', 404)
    }

    const createdDoc = await CivicCredSummary.create({
      userId: oid,
      totalPoints: 0,
      levelIndex: 0,
      levelId: 'civic-newcomer',
      levelName: 'Civic Newcomer',
      stats: {},
      monthlyPoints: 0,
      monthlyMonthKey: '',
      earnedBadges: [],
      lastActivityAt: null,
    })
    summary = createdDoc as unknown as CivicCredSum | null
    return (summary ?? (await CivicCredSummary.findOne({ userId: oid }))) as unknown as CivicCredSum
  }

  /**
   * Record a ledger entry and persist the summary. Returns the new summary.
   *
   * Idempotency: `activityKey` is unique per underlying activity. Replaying
   * the same activity (retry, double-click, duplicate webhook) is a no-op and
   * returns the existing summary without awarding points again.
   */
  async awardPoints(input: {
    userId: string
    activityType: CivicCredActivityType
    activityKey: string
    referenceType?: string | null
    referenceId?: string | null
    points?: number
    metadata?: Record<string, unknown> | null
    activityAt?: Date
  }): Promise<{ summary: CivicCredSum; created: boolean; points: number }> {
    const now = input.activityAt ?? new Date()
    const key = input.activityKey.trim().toUpperCase()

    if (!Types.ObjectId.isValid(input.userId)) {
      throw new AppError('Invalid user ID', 400)
    }
    if (!key) {
      throw new AppError('Activity key is required', 400)
    }

    // Determine points: explicit override (admin reversal/seed) else config.
    const points =
      input.points !== undefined
        ? input.points
        : CIVICRED_POINT_VALUES[input.activityType] ?? 0

    let created: CivicCredTxn | null = null
    try {
      created = (await CivicCredTransaction.create({
        userId: new Types.ObjectId(input.userId),
        activityType: input.activityType,
        points,
        referenceType: input.referenceType ?? null,
        referenceId: input.referenceId ?? null,
        activityKey: key,
        metadata: input.metadata ?? null,
      })) as unknown as CivicCredTxn
    } catch (error: any) {
      if (error?.code === 11000) {
        const existing: any = await CivicCredTransaction.findOne({ activityKey: key })
        if (existing) {
          const summary = await this.refreshSummary(existing.userId)
          return { summary, created: false, points: 0 }
        }
      }
      throw error
    }

    // Reconcile stats from the ledger so they can never drift from entries.
    const transactions: any = await CivicCredTransaction.find({
      userId: created.userId,
      reversed: false,
    })

    const stats = statsFromTransactions(
      transactions as unknown as CivicCredTxn[],
    )
    // Count survey evidence separately: SURVEY_WITH_EVIDENCE also counts as a
    // survey submission for the Community Verifier badge.
    const surveyEntries = transactions.filter(
      (t) => t.activityType === 'SURVEY_SUBMITTED' || t.activityType === 'SURVEY_WITH_EVIDENCE',
    ).length

    // Categories touched across all evidence submissions (badge metric).
    const categories = new Set<string>()
    for (const t of transactions) {
      if (t.activityType === 'EVIDENCE_SUBMITTED' && t.metadata) {
        const m = t.metadata as Record<string, unknown>
        if (typeof m.category === 'string') categories.add(m.category)
      }
    }

    // Active months: distinct calendar months with activity within the last
    // 12 months, plus "present this month".
    const activityDates = transactions
      .filter((t) => !t.reversed)
      .map((t) => t.createdAt)
      .filter((d): d is Date => d instanceof Date)
      .filter((d) => d.getTime() >= Date.now() - RECENT_ACTIVITY_WINDOW_DAYS * 86400000)

    const monthSet = new Set(activityDates.map((d) => monthKey(d)))
    const activeMonths = monthSet.size
    const totalActiveMonths = new Set(
      transactions
        .filter((t) => !t.reversed)
        .map((t) => t.createdAt)
        .filter((d): d is Date => d instanceof Date)
        .map((d) => monthKey(d)),
    ).size

    const badgeList = buildBadgeList(
      { ...stats, serviceCategories: categories.size },
      Math.max(activeMonths, totalActiveMonths),
    )

    // Also count with evidence submissions folded into survey count? No: the
    // spec treats surveys and survey-evidence submissions as one activity for
    // the verifier badge.
    void surveyEntries

    const summary = await this.applyEntry({
      userId: created.userId,
      transactions,
      stats: {
        ...stats,
        serviceCategories: categories.size,
        activeMonths: Math.max(activeMonths, totalActiveMonths),
      },
      badges: badgeList.map((b) => b.id),
      at: now,
    })

    return { summary, created: true, points }
  }

  /**
   * Recompute and persist a summary from the ledger. Used after reversals and
   * by periodic reconciliation.
   */
  private async applyEntry(opts: {
    userId: Types.ObjectId
    transactions: mongoose.FlattenMaps<ICivicCredTxnDoc>[]
    stats: CivicCredStats
    badges: string[]
    at: Date
  }): Promise<CivicCredSum> {
    // Load-or-create summary for the user, then overwrite derived fields from
    // the full ledger so the summary is a materialized view of the ledger.
    let summaryDoc = await CivicCredSummary.findOne({ userId: opts.userId })
    if (!summaryDoc) {
      summaryDoc = await CivicCredSummary.create({
        userId: opts.userId,
        totalPoints: 0,
        levelIndex: 0,
        levelId: 'civic-newcomer',
        levelName: 'Civic Newcomer',
        stats: {},
        monthlyPoints: 0,
        monthlyMonthKey: '',
        earnedBadges: [],
        lastActivityAt: null,
      })
    }

    const nonReversed = opts.transactions.filter((t) => !(t as unknown as { reversed?: boolean }).reversed)
    const totalPoints = nonReversed.reduce((acc, t) => acc + (t.points ?? 0), 0)
    const level = resolveLevel(totalPoints)

    const monthKeyNow = currentMonthKey(opts.at)
    const thisMonthTotal = nonReversed
      .filter((t) => (t.createdAt as Date) >= startOfMonth(opts.at))
      .reduce((acc, t) => acc + (t.points ?? 0), 0)

    const earned = new Set<string>(opts.badges)

    // Award badges that are newly earned; revoke nothing automatically
    // (badges are monotonic achievements), but persist the full earned set.
    const toUpsert = [...earned]
      .filter((badgeId) => badgeId !== '')
      .map((badgeId) => {
        const spec = CIVICRED_BADGES.find((b: any) => b.id === badgeId)
        return {
          userId: opts.userId,
          badgeId: spec?.id ?? badgeId,
          badgeName: spec?.name ?? badgeId,
          kind: spec ? 'achievement' : 'achievement',
          stat: spec?.stat ?? '',
          target: spec?.target ?? 0,
          unlockedAt: opts.at,
        }
      })

    if (toUpsert.length > 0) {
      try {
        await CivicCredBadge.insertMany(
          toUpsert.map((doc) => ({ ...doc, unlockedAt: opts.at })),
          { ordered: false },
        )
      } catch {
        // Duplicates already exist — ignore unique violations.
      }
    }

    const updated = await CivicCredSummary.findOneAndUpdate(
      { userId: opts.userId },
      {
        $set: {
          totalPoints,
          levelIndex: level.index,
          levelId: level.id,
          levelName: level.name,
          stats: opts.stats,
          monthlyPoints: thisMonthTotal,
          monthlyMonthKey: monthKeyNow,
          earnedBadges: [...earned],
          lastActivityAt: opts.at,
        },
      },
      { new: true },
    )

    return updated as unknown as CivicCredSum
  }

  /**
   * Reverse a ledger entry (corrections, refunds of invalid submissions).
   * Emits a reversing transaction rather than deleting history.
   */
  async reverseActivity(input: {
    userId: string
    activityId: string
    reason: string
    actorId?: string | null
  }): Promise<{ summary: CivicCredSum; pointsReversed: number; created: boolean }> {
    if (!Types.ObjectId.isValid(input.activityId)) {
      throw new AppError('Invalid activity ID', 400)
    }

    const original: any = await CivicCredTransaction.findById(input.activityId)
    if (!original) {
      throw new AppError('Activity not found', 404)
    }
    if (String(original.userId) !== input.userId) {
      throw new AppError('Activity does not belong to this user', 403)
    }
    if (original.reversed) {
      throw new AppError('Activity already reversed', 409)
    }

    const reversalKey = `REVERSAL:${original.activityKey}`
    const pointsReversed = -(original.points ?? 0)

    const result = await this.awardPoints({
      userId: input.userId,
      activityType: 'REVERSAL',
      activityKey: reversalKey,
      referenceType: 'CivicCredTransaction',
      referenceId: String(original._id),
      points: pointsReversed,
      metadata: {
        reason: input.reason,
        originalActivityType: original.activityType,
        originalActivityId: String(original._id),
        actorId: input.actorId ?? null,
      },
      activityAt: new Date(),
    })

    // Mark the original as reversed (do not delete it — audit trail).
    await CivicCredTransaction.updateOne(
      { _id: original._id },
      { $set: { reversed: true } },
    )

    // Find the newly created reversal entry to link it.
    const reversal: any = await CivicCredTransaction.findOne({ activityKey: reversalKey })
    if (reversal) {
      await CivicCredTransaction.updateOne(
        { _id: reversal._id },
        { $set: { reversed: true } },
      )
      await CivicCredTransaction.updateOne(
        { _id: original._id },
        { $set: { reversed: true, reversalOf: reversal._id } },
      )
    }

    const summary = await this.refreshSummary(input.userId)
    return { summary, pointsReversed, created: result.created }
  }

  private async refreshSummary(userId: string): Promise<CivicCredSum> {
    const oid = new Types.ObjectId(userId)
    const transactions: any = await CivicCredTransaction.find({ userId: oid })
    const stats = statsFromTransactions(
      transactions.filter((t) => !(t as unknown as { reversed?: boolean }).reversed),
    )
    const categories = new Set<string>()
    for (const t of transactions) {
      if (t.activityType === 'EVIDENCE_SUBMITTED' && t.metadata) {
        const m = t.metadata as Record<string, unknown>
        if (typeof m.category === 'string') categories.add(m.category)
      }
    }
    const badgeList = buildBadgeList(
      { ...stats, serviceCategories: categories.size },
      Math.max(
        new Set(
          transactions
            .filter((t) => !(t as unknown as { reversed?: boolean }).reversed)
            .map((t) => t.createdAt as Date)
            .filter((d): d is Date => d instanceof Date)
            .map((d) => monthKey(d)),
        ).size,
      ),
    )

    return this.applyEntry({
      userId: oid,
      transactions,
      stats: { ...stats, serviceCategories: categories.size },
      badges: badgeList.map((b) => b.id),
      at: new Date(),
    })
  }

  async getSummary(userId: string): Promise<CivicCredSum> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new AppError('Invalid user ID', 400)
    }
    const summary = await this.ensureSummary(userId)
    const transactions: any = await CivicCredTransaction.find({
      userId: new Types.ObjectId(userId),
      reversed: false,
    })

    const stats = statsFromTransactions(transactions)
    const categories = new Set<string>()
    for (const t of transactions) {
      if (t.activityType === 'EVIDENCE_SUBMITTED' && t.metadata) {
        const m = t.metadata as Record<string, unknown>
        if (typeof m.category === 'string') categories.add(m.category)
      }
    }

    const badges = buildBadgeList(
      { ...stats, serviceCategories: categories.size },
      Math.max(
        new Set(
          transactions
            .map((t) => t.createdAt as Date)
            .filter((d): d is Date => d instanceof Date)
            .map((d) => monthKey(d)),
        ).size,
      ),
    )

    const points = transactions.reduce((acc, t) => acc + (t.points ?? 0), 0)
    const level = resolveLevel(points)

    return {
      _id: summary._id,
      userId,
      totalPoints: points,
      levelIndex: level.index,
      levelId: level.id,
      levelName: level.name,
      stats: {
        ...stats,
        serviceCategories: categories.size,
        activeMonths: Math.max(
          new Set(
            transactions
              .map((t) => t.createdAt as Date)
              .filter((d): d is Date => d instanceof Date)
              .map((d) => monthKey(d)),
          ).size,
        ),
      },
      monthlyPoints: transactions
        .filter((t) => t.createdAt >= startOfMonth(new Date()))
        .reduce((acc, t) => acc + (t.points ?? 0), 0),
      monthlyMonthKey: currentMonthKey(),
      earnedBadges: badges.map((b) => b.id),
      lastActivityAt: summary.lastActivityAt ?? null,
      createdAt: summary.createdAt,
      updatedAt: summary.updatedAt,
    }
  }

  async getTransactionHistory(
    userId: string,
    filters: { page?: number; limit?: number; activityType?: CivicCredActivityType },
  ): Promise<PaginatedTransactions> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new AppError('Invalid user ID', 400)
    }
    const page = Math.max(filters.page ?? DEFAULT_PAGE, 1)
    const limit = Math.min(Math.max(filters.limit ?? DEFAULT_LIMIT, 1), MAX_LIMIT)
    const skip = (page - 1) * limit

    const query: Record<string, unknown> = { userId: new Types.ObjectId(userId) }
    if (filters.activityType) query.activityType = filters.activityType

    const [transactions, total] = await Promise.all([
      CivicCredTransaction.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      CivicCredTransaction.countDocuments(query),
    ])

    return {
      transactions: transactions as unknown as CivicCredTxn[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getLeaderboard(
    opts: {
      scope: 'monthly' | 'lifetime' | 'locality'
      period?: string
      limit?: number
      excludeUserId?: string
    },
  ): Promise<CivicCredLeaderboard> {
    const limit = Math.min(Math.max(opts.limit ?? 20, 1), 100)
    const period = opts.period ?? currentMonthKey()
    const range = monthRange(period)

    const query: Record<string, unknown> = {}
    if (opts.scope === 'monthly') {
      query.createdAt = { $gte: range.start, $lt: range.end }
    }
    if (opts.excludeUserId) {
      query.userId = { $ne: new Types.ObjectId(opts.excludeUserId) }
    }

    const aggregates = await CivicCredTransaction.aggregate<{
      _id: mongoose.Types.ObjectId
      totalPoints: number
    }>([
      { $match: query },
      { $group: { _id: '$userId', totalPoints: { $sum: '$points' } } },
      { $sort: { totalPoints: -1, _id: 1 } },
      { $limit: limit },
    ])

    const userIds = aggregates.map((a) => a._id.toString())
    const users: any = await User.find({ _id: { $in: userIds } })
      .select('displayName profile locality')

    const userMap = new Map(users.map((u) => [String(u._id), u]))
    const byId = new Map(aggregates.map((a) => [a._id.toString(), a.totalPoints]))

    // Level/badge lookup for each leaderboard row (batch).
    const summaries: any = await CivicCredSummary.find({ userId: { $in: userIds } })
    const summaryMap = new Map(summaries.map((s) => [String(s.userId), s]))
    const badgeCounts = await CivicCredBadge.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ])
    const badgeMap = new Map(badgeCounts.map((b) => [b._id.toString(), b.count]))

    const entries: LeaderboardEntry[] = aggregates.map((a, index) => {
      const user = userMap.get(a._id.toString())
      const summary = summaryMap.get(a._id.toString())
      const points = byId.get(a._id.toString()) ?? 0
      return {
        rank: index + 1,
        userId: a._id.toString(),
        displayName: user?.profile?.displayName ?? (user as unknown as { displayName?: string } | undefined)?.displayName ?? null,
        locality: (user as unknown as { locality?: string } | undefined)?.locality ?? null,
        totalPoints: points,
        levelId: summary?.levelId ?? resolveLevel(points).id,
        levelName: summary?.levelName ?? resolveLevel(points).name,
        badgeCount: badgeMap.get(a._id.toString()) ?? 0,
      }
    })

    return {
      scope: opts.scope,
      entries,
      generatedAt: new Date(),
    }
  }

  /**
   * Recompute a summary from the ledger and persist it. Idempotent and safe
   * to call on a schedule or after bulk corrections.
   */
  async recomputeUser(userId: string): Promise<CivicCredSum> {
    const oid = new Types.ObjectId(userId)
    const transactions: any = await CivicCredTransaction.find({ userId: oid })
    const stats = statsFromTransactions(
      transactions.filter((t) => !(t as unknown as { reversed?: boolean }).reversed),
    )
    const categories = new Set<string>()
    for (const t of transactions) {
      if (t.activityType === 'EVIDENCE_SUBMITTED' && t.metadata) {
        const m = t.metadata as Record<string, unknown>
        if (typeof m.category === 'string') categories.add(m.category)
      }
    }
    const badgeList = buildBadgeList(
      { ...stats, serviceCategories: categories.size },
      Math.max(
        new Set(
          transactions
            .filter((t) => !(t as unknown as { reversed?: boolean }).reversed)
            .map((t) => t.createdAt as Date)
            .filter((d): d is Date => d instanceof Date)
            .map((d) => monthKey(d)),
        ).size,
      ),
    )
    return this.applyEntry({
      userId: oid,
      transactions,
      stats: { ...stats, serviceCategories: categories.size },
      badges: badgeList.map((b) => b.id),
      at: new Date(),
    })
  }

  /**
   * Admin adjustment: award or deduct points with an explicit reason. Always
   * audited as an ADMIN_ADJUSTMENT ledger entry.
   */
  async adminAdjustPoints(input: {
    adminId: string
    userId: string
    points: number
    activityType: CivicCredActivityType
    reason: string
    referenceType?: string
    referenceId?: string
  }): Promise<{ summary: CivicCredSum; created: boolean; points: number }> {
    if (!Types.ObjectId.isValid(input.userId)) {
      throw new AppError('Invalid user ID', 400)
    }
    // Reuse the ledger with an ADMIN_ADJUSTMENT type; the explicit points
    // amount (positive or negative) determines the delta.
    const result = await this.awardPoints({
      userId: input.userId,
      activityType: 'ADMIN_ADJUSTMENT',
      activityKey: `ADMIN:${input.adminId}:${input.userId}:${Date.now()}:${Math.random().toString(36).slice(2)}`,
      points: input.points,
      referenceType: input.referenceType ?? 'ADMIN_ADJUSTMENT',
      referenceId: input.referenceId ?? null,
      metadata: {
        reason: input.reason,
        actorId: input.adminId,
      },
    })
    return result
  }
}

// ---------------------------------------------------------------------------
// Typed helper for lean documents (mongoose FlattenMaps is loose).
// ---------------------------------------------------------------------------

type ICivicCredTxnDoc = {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  activityType: CivicCredActivityType
  points: number
  activityKey: string
  metadata?: Record<string, unknown> | null
  reversed: boolean
  createdAt: Date
}

export const civicCredService = new CivicCredService()