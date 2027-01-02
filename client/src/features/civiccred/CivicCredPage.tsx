import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2, RefreshCw, Trophy } from 'lucide-react'
import { Button, ErrorState, Select } from '../../components'
import { useAuthStore } from '../../stores/auth'
import { useMyCivicCred, useMyTransactions, useLeaderboard, useBadges, useLevels } from './hooks'
import { LevelProgress } from './components/LevelProgress'
import { BadgeGallery } from './components/BadgeGallery'
import type { LeaderboardScope } from './types'

export const CivicCredPage: React.FC = () => {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [scope, setScope] = useState<LeaderboardScope>('lifetime')

  const summaryQuery = useMyCivicCred()
  const transactionsQuery = useMyTransactions({ page: 1, limit: 20 })
  const levelsQuery = useLevels()
  const badgesQuery = useBadges()
  const leaderboardQuery = useLeaderboard(scope, undefined, 10)

  const isLoading = summaryQuery.isLoading || levelsQuery.isLoading || badgesQuery.isLoading

  const summary = summaryQuery.data
  const levels = levelsQuery.data ?? []
  const badges = badgesQuery.data ?? []
  const transactions = transactionsQuery.data?.transactions ?? []

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F6F5EC] via-[#F7EFE0] to-[#F3D8BE] dark:from-[#141C17] dark:via-[#1D2A21] dark:to-[#28362B] px-5 sm:px-8 pt-7 pb-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8EEDF] dark:bg-[#233228] px-3 py-1 text-xs font-bold text-[#143D2B] dark:text-[#B9D780]">
              <Trophy className="h-3.5 w-3.5" />
              {t('civiccred.title', 'CivicCred')}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              {t('civiccred.title', 'CivicCred')}
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              {t('civiccred.subtitle', 'Your civic contribution score, badges and leaderboards.')}
            </p>
          </div>
          <div className="shrink-0">
            <Button variant="secondary" onClick={() => summaryQuery.refetch()}>
              <RefreshCw className="h-4 w-4" />
              {t('civiccred.refresh', 'Refresh')}
            </Button>
          </div>
        </div>
      </section>

      {summaryQuery.isError && (
        <ErrorState
          title="Could not load CivicCred"
          message={summaryQuery.error?.message ?? 'Unknown error'}
          action={<Button variant="secondary" size="sm" onClick={() => summaryQuery.refetch()}>Retry</Button>}
        />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-cd-surface py-16 text-sm font-medium text-cd-text-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t('civiccred.loading', 'Loading your CivicCred...')}
        </div>
      ) : summary ? (
        <>
          <LevelProgress
            levels={levels}
            currentLevelIndex={summary.levelIndex}
            totalPoints={summary.totalPoints}
            
            monthlyPoints={summary.monthlyPoints}
          />

          <BadgeGallery badges={badges} earnedBadges={summary.earnedBadges} stats={summary.stats} />

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-border bg-cd-surface p-5 sm:p-6 shadow-sm">
              <h2 className="text-base sm:text-lg font-extrabold text-cd-text mb-3">
                {t('civiccred.history', 'Contribution history')}
              </h2>
              {transactionsQuery.isLoading ? (
                <div className="flex items-center gap-2 text-sm text-cd-text-muted py-4">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading...
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-sm text-cd-text-muted py-4">
                  {t('civiccred.noHistory', 'No contributions yet.')}
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {transactions.map((tx) => (
                    <li key={tx._id ?? tx.id ?? tx.activityKey} className="flex items-start justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-cd-text truncate">
                          {tx.activityType.replace(/_/g, ' ')}
                        </p>
                        <p className="text-xs text-cd-text-muted">
                          {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : '—'}
                        </p>
                      </div>
                      <span className={`text-sm font-bold ${tx.points >= 0 ? 'text-[#143D2B] dark:text-[#B9D780]' : 'text-red-600'}`}>
                        {tx.points >= 0 ? '+' : ''}{tx.points}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-cd-surface p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3 mb-3">
                <h2 className="text-base sm:text-lg font-extrabold text-cd-text">
                  {t('civiccred.leaderboard', 'Leaderboard')}
                </h2>
                <div className="flex items-center gap-2">
                  <Select
                    value={scope}
                    onChange={(e) => setScope(e.target.value as LeaderboardScope)}
                  >
                    <option value="lifetime">Lifetime</option>
                    <option value="monthly">Monthly</option>
                    <option value="locality">Locality</option>
                  </Select>
                </div>
              </div>

              {leaderboardQuery.isLoading ? (
                <div className="flex items-center gap-2 text-sm text-cd-text-muted py-4">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading...
                </div>
              ) : leaderboardQuery.isError ? (
                <ErrorState title="Could not load leaderboard" message={leaderboardQuery.error?.message ?? ''} />
              ) : (
                <ol className="space-y-2">
                  {(leaderboardQuery.data?.entries ?? []).map((entry, idx) => (
                    <li
                      key={`${entry.userId}-${idx}`}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 ${
                        entry.userId === user?.id ? 'bg-[#E8EEDF] dark:bg-[#233228]' : 'bg-cd-bg-secondary'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cd-surface text-xs font-bold text-cd-text">
                          {entry.rank ?? idx + 1}
                        </span>
                        <span className="truncate text-sm font-semibold text-cd-text">
                          {entry.displayName ?? entry.userId}
                        </span>
                      </span>
                      <span className="text-sm font-bold text-cd-text">
                        {entry.totalPoints.toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        </>
      ) : (
        <div className="rounded-2xl border border-border bg-cd-surface p-10 text-center text-sm text-cd-text-muted">
          {t('civiccred.noData', 'No CivicCred data yet.')}
        </div>
      )}
    </div>
  )
}

export default CivicCredPage
