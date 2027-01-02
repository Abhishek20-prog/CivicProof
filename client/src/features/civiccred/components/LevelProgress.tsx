import React from 'react'
import { Trophy, ArrowUp, ArrowDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { CivicCredLevel } from '../types'

const LEVEL_BADGES: Record<string, string> = {
  'civic-newcomer': '/assets/civiccred/badges/levels/01-civic-newcomer.png',
  'civic-observer': '/assets/civiccred/badges/levels/02-civic-observer.png',
  'civic-contributor': '/assets/civiccred/badges/levels/03-civic-contributor.png',
  'active-citizen': '/assets/civiccred/badges/levels/04-active-citizen.png',
  'civic-guardian': '/assets/civiccred/badges/levels/05-civic-guardian.png',
  'civic-champion': '/assets/civiccred/badges/levels/06-civic-champion.png',
  'civic-legend': '/assets/civiccred/badges/levels/07-civic-legend.png',
}

export interface LevelProgressProps {
  levels: CivicCredLevel[]
  currentLevelIndex: number
  totalPoints: number
  monthlyPoints?: number
}

export const LevelProgress: React.FC<LevelProgressProps> = ({
  levels,
  currentLevelIndex,
  totalPoints,
  monthlyPoints,
}) => {
  const { t } = useTranslation()

  const currentLevel = levels[currentLevelIndex]
  const nextLevel = levels[currentLevelIndex + 1]

  const progressToNext = nextLevel
    ? Math.min(100, Math.max(0, Math.round(((totalPoints - currentLevel.minPoints) / (nextLevel.minPoints - currentLevel.minPoints)) * 100)))
    : 100

  const progressOverall = levels.length > 0
    ? Math.min(100, ((totalPoints - levels[0].minPoints) / (levels[levels.length - 1].minPoints - levels[0].minPoints)) * 100)
    : 0

  return (
    <section className="rounded-2xl border border-border bg-cd-surface p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0">
            <img
              src={LEVEL_BADGES[currentLevel?.id] ?? LEVEL_BADGES['civic-newcomer']}
              alt={`${t('civiccred.level', 'Level')} ${currentLevel?.name ?? 'Civic Newcomer'}`}
              className="h-20 w-20 object-contain drop-shadow-sm"
            />
            {nextLevel && (
              <span className="absolute -bottom-1 -right-1 inline-flex items-center justify-center h-7 w-7 rounded-full bg-cd-orange text-white text-[11px] font-extrabold shadow-lg ring-2 ring-cd-surface">
                {progressToNext}%
              </span>
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Trophy className="h-4 w-4 text-cd-orange" />
              <span className="text-xs font-bold uppercase tracking-wide text-cd-text-muted">
                {t('civiccred.level', 'Level')}
              </span>
              <span className="text-sm font-bold text-cd-text">
                {currentLevel?.name ?? t('civiccred.levelName', 'Civic Newcomer')}
              </span>
            </div>
            <p className="text-2xl font-extrabold text-cd-text leading-none">
              {totalPoints.toLocaleString()}
              <span className="ml-1 text-sm font-semibold text-cd-text-muted">
                {t('civiccred.points', 'points')}
              </span>
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="text-cd-text-muted">
                {t('civiccred.overallProgress', 'Overall progression')}
              </span>
              <span className="text-cd-text">{Math.round(progressOverall)}%</span>
            </div>
            <div className="h-2 rounded-full bg-cd-bg-secondary overflow-hidden" role="progressbar" aria-valuenow={Math.round(progressOverall)} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#143D2B] to-[#6B8E4E] transition-all duration-500"
                style={{ width: `${Math.max(0, Math.min(100, progressOverall))}%` }}
              />
            </div>
          </div>

          {nextLevel ? (
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-cd-text-muted font-medium">
                <ArrowUp className="h-3.5 w-3.5 text-cd-primary-sage" />
                {t('civiccred.pointsToNext', 'Points to next level')}
                <span className="font-bold text-cd-text">
                  {(nextLevel.minPoints - totalPoints).toLocaleString()}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-cd-text-muted font-medium">
                <ArrowDown className="h-3.5 w-3.5 text-cd-text-muted" />
                {t('civiccred.currentLevel', 'Current level')}
                <span className="font-bold text-cd-text">
                  {currentLevel?.name ?? '—'}
                </span>
              </span>
            </div>
          ) : (
            <div className="rounded-lg bg-[#E8EEDF] dark:bg-[#233228] px-3 py-2 text-xs font-semibold text-[#143D2B] dark:text-[#B9D780]">
              {t('civiccred.maxLevel', 'Civic Legend — maximum level reached.')}
            </div>
          )}
        </div>
      </div>

      {typeof monthlyPoints === 'number' && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-cd-bg-secondary px-3.5 py-2.5 text-xs">
          <span className="font-medium text-cd-text-muted">
            {t('civiccred.thisMonth', 'Points this month')}
          </span>
          <span className="font-bold text-cd-text">{monthlyPoints.toLocaleString()}</span>
        </div>
      )}
    </section>
  )
}

export default LevelProgress
