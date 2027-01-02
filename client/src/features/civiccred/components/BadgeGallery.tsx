import React, { useState } from 'react'
import { ZoomIn, Lock, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { CivicCredBadge, CivicCredStats } from '../types'
import { Dialog } from '../../../components'

const ACHIEVEMENT_BADGES: Record<string, string> = {
  'genuine-reporter': '/assets/civiccred/badges/achievements/genuine-reporter.png',
  'evidence-expert': '/assets/civiccred/badges/achievements/evidence-expert.png',
  'community-verifier': '/assets/civiccred/badges/achievements/community-verifier.png',
  'neighborhood-guardian': '/assets/civiccred/badges/achievements/neighborhood-guardian.png',
  'consistent-contributor': '/assets/civiccred/badges/achievements/consistent-contributor.png',
  'resolution-ally': '/assets/civiccred/badges/achievements/resolution-ally.png',
}

const LEVEL_BADGES: Record<string, string> = {
  'civic-newcomer': '/assets/civiccred/badges/levels/01-civic-newcomer.png',
  'civic-observer': '/assets/civiccred/badges/levels/02-civic-observer.png',
  'civic-contributor': '/assets/civiccred/badges/levels/03-civic-contributor.png',
  'active-citizen': '/assets/civiccred/badges/levels/04-active-citizen.png',
  'civic-guardian': '/assets/civiccred/badges/levels/05-civic-guardian.png',
  'civic-champion': '/assets/civiccred/badges/levels/06-civic-champion.png',
  'civic-legend': '/assets/civiccred/badges/levels/07-civic-legend.png',
}

export interface BadgeGalleryProps {
  badges: CivicCredBadge[]
  earnedBadges: string[]
  stats?: Partial<CivicCredStats> | null
}

export const BadgeGallery: React.FC<BadgeGalleryProps> = ({ badges, earnedBadges, stats }) => {
  const { t } = useTranslation()
  const [selected, setSelected] = useState<CivicCredBadge | null>(null)

  const isEarned = (badgeId: string) => earnedBadges.includes(badgeId)

  const currentValue = (badge: CivicCredBadge) => {
    if (!stats) return 0
    const key = badge.stat
    return (stats as unknown as Record<string, number | undefined>)[key] ?? 0
  }

  return (
    <section className="rounded-2xl border border-border bg-cd-surface p-5 sm:p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-1">
        <h2 className="text-base sm:text-lg font-extrabold text-cd-text">
          {t('civiccred.badges', 'Badges')}
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cd-bg-secondary px-3 py-1 text-xs font-bold text-cd-text-muted">
          <Check className="h-3.5 w-3.5 text-cd-primary-sage" />
          {earnedBadges.length} / {badges.length}
        </span>
      </div>
      <p className="text-sm text-cd-text-muted mb-4">
        {t(
          'civiccred.badgesHint',
          'Earned badges unlock as you reach the targets. Click any badge to see details.',
        )}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {badges.map((badge) => {
          const earned = isEarned(badge.id)
          const value = currentValue(badge)
          const progress = badge.target > 0 ? Math.min(100, Math.round((value / badge.target) * 100)) : 100
          const src = badge.kind === 'level'
            ? LEVEL_BADGES[badge.id] ?? null
            : ACHIEVEMENT_BADGES[badge.id] ?? null

          return (
            <button
              key={badge.id}
              type="button"
              onClick={() => setSelected(badge)}
              className="group relative rounded-xl border border-border bg-cd-bg-secondary p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-lime"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="relative h-16 w-16 shrink-0">
                  {src ? (
                    <img
                      src={src}
                      alt={badge.name}
                      className={`h-16 w-16 object-contain transition ${earned ? 'opacity-100' : 'opacity-50 grayscale'}`}
                    />
                  ) : (
                    <div className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl ${earned ? 'bg-[#E8EEDF] dark:bg-[#233228]' : 'bg-cd-surface'}`}>
                      {earned ? <Check className="h-7 w-7 text-[#143D2B] dark:text-[#B9D780]" /> : <Lock className="h-6 w-6 text-cd-text-muted/60" />}
                    </div>
                  )}
                  {!earned && (
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-cd-text-muted text-white">
                      <Lock className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <ZoomIn className="h-4 w-4 shrink-0 text-cd-text-muted/70 group-hover:text-cd-text transition" />
              </div>
              <p className={`mt-2 truncate text-xs font-bold ${earned ? 'text-cd-text' : 'text-cd-text-muted'}`}>
                {badge.name}
              </p>
              <div className="mt-1.5 h-1.5 rounded-full bg-cd-surface overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${earned ? 'bg-[#143D2B] dark:bg-[#B9D780]' : 'bg-cd-text-muted/30'}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] font-medium text-cd-text-muted">
                {value} / {badge.target}
              </p>
            </button>
          )
        })}
      </div>

      <Dialog
        open={!!selected}
        onOpenChange={(open) => { if (!open) setSelected(null) }}
        title={selected?.name ?? ''}
      >
        {selected && (() => {
          const earned = isEarned(selected.id)
          const value = currentValue(selected)
          const src = selected.kind === 'level'
            ? LEVEL_BADGES[selected.id] ?? null
            : ACHIEVEMENT_BADGES[selected.id] ?? null
          return (
            <div className="flex flex-col items-center gap-3 py-2">
              {src ? (
                <img src={src} alt={selected.name} className={`h-32 w-32 object-contain ${earned ? 'opacity-100' : 'opacity-50 grayscale'}`} />
              ) : (
                <div className="flex h-32 w-32 items-center justify-center rounded-full bg-cd-bg-secondary text-3xl">
                  {earned ? <Check className="h-12 w-12 text-[#143D2B] dark:text-[#B9D780]" /> : <Lock className="h-10 w-10 text-cd-text-muted" />}
                </div>
              )}
              <p className="text-sm font-bold text-cd-text">{selected.name}</p>
              <p className="text-xs text-cd-text-muted text-center">
                {earned
                  ? t('civiccred.earned', 'Badge earned')
                  : `${value} / ${selected.target} — ${t('civiccred.locked', 'Locked. Keep contributing to unlock.')}`}
              </p>
              <p className="text-xs text-cd-text-muted text-center">
                {t('civiccred.stat', 'Progress')}:
                {' '}{value} / {selected.target}
              </p>
              <div className="h-2 w-full max-w-xs rounded-full bg-cd-bg-secondary overflow-hidden">
                <div
                  className={`h-full rounded-full ${earned ? 'bg-[#143D2B] dark:bg-[#B9D780]' : 'bg-cd-text-muted/30'}`}
                  style={{ width: `${selected.target > 0 ? Math.min(100, Math.round((value / selected.target) * 100)) : 100}%` }}
                />
              </div>
            </div>
          )
        })()}
      </Dialog>
    </section>
  )
}

export default BadgeGallery
