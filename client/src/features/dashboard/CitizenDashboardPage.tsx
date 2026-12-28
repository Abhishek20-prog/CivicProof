import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  FileText,
  Clock,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  Plus,
  Search,
  List,
  Image as ImageIcon,
  Zap,
  Leaf,
  BarChart3,
  AlertCircle,
} from 'lucide-react'
import { useAuthStore } from '../../stores/auth'
import { useComplaints } from '../complaints/hooks'
import type { Complaint, ComplaintStatus } from '../complaints/types'

function getGreetingName(email?: string | null, displayName?: string | null): string {
  if (displayName && displayName.trim()) {
    return displayName.trim()
  }
  if (!email) return 'Citizen'
  const local = email.split('@')[0] || 'Citizen'
  const firstPart = local.split(/[._-]+/).filter(Boolean)[0] || 'Citizen'
  return firstPart.charAt(0).toUpperCase() + firstPart.slice(1)
}

function getStatusPill(status: ComplaintStatus): { label: string; className: string } {
  switch (status) {
    case 'IN_PROGRESS':
    case 'ASSIGNED':
      return {
        label: 'In Progress',
        className:
          'bg-[#FCE8B2] text-[#8A5A00] dark:bg-[#4A3B18] dark:text-[#F5CF76]',
      }
    case 'RESOLVED':
    case 'CLOSED':
      return {
        label: 'Resolved',
        className:
          'bg-[#DCEFD6] text-[#1D5E3A] dark:bg-[#1E3B2B] dark:text-[#8EE0A8]',
      }
    case 'PENDING':
    case 'ACKNOWLEDGED':
      return {
        label: 'Awaiting Verification',
        className:
          'bg-[#DCEBFB] text-[#1E568E] dark:bg-[#1E334A] dark:text-[#8BC3F8]',
      }
    case 'REJECTED':
      return {
        label: 'Rejected',
        className:
          'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
      }
    default:
      return {
        label: status,
        className: 'bg-cd-soft-sage text-cd-text',
      }
  }
}

interface MonthBucket {
  label: string
  year: number
  month: number
  total: number
  inProgress: number
  resolved: number
  awaiting: number
}

function buildMonthlyBuckets(complaints: Complaint[], monthCount: number): MonthBucket[] {
  const now = new Date()
  const buckets: MonthBucket[] = []
  for (let i = monthCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({
      label: d.toLocaleString('en-US', { month: 'short' }),
      year: d.getFullYear(),
      month: d.getMonth(),
      total: 0,
      inProgress: 0,
      resolved: 0,
      awaiting: 0,
    })
  }

  for (const c of complaints) {
    if (!c.createdAt) continue
    const created = new Date(c.createdAt)
    if (Number.isNaN(created.getTime())) continue
    const bucket = buckets.find(
      (b) => b.year === created.getFullYear() && b.month === created.getMonth(),
    )
    if (!bucket) continue
    bucket.total += 1
    if (c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED') {
      bucket.inProgress += 1
    } else if (c.status === 'RESOLVED' || c.status === 'CLOSED') {
      bucket.resolved += 1
    } else if (c.status === 'PENDING' || c.status === 'ACKNOWLEDGED') {
      bucket.awaiting += 1
    }
  }

  return buckets
}

function calcTrendPct(current: number, previous: number): number | null {
  if (previous <= 0) return null
  return Math.round(((current - previous) / previous) * 100)
}

function Sparkline({
  values,
  strokeColor,
}: {
  values: number[]
  strokeColor: string
}) {
  const width = 84
  const height = 34
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const range = Math.max(max - min, 1)

  const points = values.map((v, i) => {
    const x = values.length === 1 ? width / 2 : (i / (values.length - 1)) * width
    const y = height - 4 - ((v - min) / range) * (height - 8)
    return { x, y }
  })

  const d = points
    .map((p, idx) => (idx === 0 ? `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`))
    .join(' ')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-14 sm:w-16 h-8 shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <path
        d={d}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function toSmoothLinePath(pts: { x: number; y: number }[], maxY: number): string {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(i + 2, pts.length - 1)]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = Math.min(maxY, Math.max(0, p1.y + (p2.y - p0.y) / 6))
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = Math.min(maxY, Math.max(0, p2.y - (p3.y - p1.y) / 6))

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

function ComplaintsAreaChart({ buckets }: { buckets: MonthBucket[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const width = 640
  const height = 250
  const padLeft = 36
  const padRight = 20
  const padTop = 18
  const padBottom = 30

  const innerW = width - padLeft - padRight
  const innerH = height - padTop - padBottom
  const baseY = padTop + innerH

  const maxVal = Math.max(
    4,
    ...buckets.map((b) => Math.max(b.total, b.resolved)),
  )
  const step = Math.max(1, Math.ceil(maxVal / 4))
  const yMax = step * 4
  const yTicks = [0, step, step * 2, step * 3, yMax]

  const getCoords = (vals: number[]) =>
    vals.map((v, idx) => {
      const x =
        buckets.length <= 1
          ? padLeft + innerW / 2
          : padLeft + (idx / (buckets.length - 1)) * innerW
      const y = padTop + innerH - (v / Math.max(yMax, 1)) * innerH
      return { x, y, v }
    })

  const totalPts = getCoords(buckets.map((b) => b.total))
  const resolvedPts = getCoords(buckets.map((b) => b.resolved))

  const totalLine = toSmoothLinePath(totalPts, baseY)
  const resolvedLine = toSmoothLinePath(resolvedPts, baseY)

  const toAreaPath = (linePath: string, pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return ''
    return `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY.toFixed(1)} L ${pts[0].x.toFixed(1)} ${baseY.toFixed(1)} Z`
  }

  const hoveredBucket = hoveredIdx !== null ? buckets[hoveredIdx] : null
  const hoveredPt = hoveredIdx !== null ? totalPts[hoveredIdx] : null

  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[440px] h-[250px] select-none"
        role="img"
        aria-label="Complaints overview over the selected months"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id="cpTotalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#143D2B" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#143D2B" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="cpResolvedGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8DBB3F" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#8DBB3F" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines & Y labels */}
        {yTicks.map((tick) => {
          const y = padTop + innerH - (tick / Math.max(yMax, 1)) * innerH
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-cd-text-muted text-[11px]"
              >
                {tick}
              </text>
            </g>
          )
        })}

        {/* Vertical hover guide */}
        {hoveredPt && (
          <line
            x1={hoveredPt.x}
            y1={padTop}
            x2={hoveredPt.x}
            y2={baseY}
            stroke="#143D2B"
            strokeOpacity="0.22"
            strokeDasharray="3 3"
          />
        )}

        {/* Area fills */}
        <path d={toAreaPath(totalLine, totalPts)} fill="url(#cpTotalGrad)" />
        <path d={toAreaPath(resolvedLine, resolvedPts)} fill="url(#cpResolvedGrad)" />

        {/* Smooth Lines */}
        <path
          d={totalLine}
          fill="none"
          stroke="#143D2B"
          className="dark:stroke-[#B9D780]"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={resolvedLine}
          fill="none"
          stroke="#8DBB3F"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points, X labels, and hover hit targets */}
        {totalPts.map((pt, idx) => {
          const isHovered = hoveredIdx === idx
          const colWidth = buckets.length > 1 ? innerW / (buckets.length - 1) : innerW
          return (
            <g key={buckets[idx].label + idx}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 5.2 : 3.8}
                className="fill-[#143D2B] dark:fill-[#B9D780] stroke-cd-surface transition-all"
                strokeWidth="1.5"
              />
              <circle
                cx={resolvedPts[idx].x}
                cy={resolvedPts[idx].y}
                r={isHovered ? 4.8 : 3.5}
                fill="#8DBB3F"
                className="stroke-cd-surface transition-all"
                strokeWidth="1.5"
              />
              <text
                x={pt.x}
                y={height - 8}
                textAnchor="middle"
                className={`text-[11px] font-medium ${
                  isHovered ? 'fill-cd-text font-bold' : 'fill-cd-text-muted'
                }`}
              >
                {buckets[idx].label}
              </text>
              <rect
                x={Math.max(padLeft, pt.x - colWidth / 2)}
                y={padTop}
                width={colWidth}
                height={innerH + padBottom}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
              />
            </g>
          )
        })}
      </svg>

      {/* Hover Tooltip */}
      {hoveredBucket && hoveredPt && (
        <div
          className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-xl border border-[#E3E6D8] dark:border-cd-border bg-cd-surface px-3 py-2 text-xs shadow-md"
          style={{
            left: `${Math.min(88, Math.max(12, (hoveredPt.x / width) * 100))}%`,
          }}
        >
          <p className="font-bold text-cd-text mb-1">
            {hoveredBucket.label} {hoveredBucket.year}
          </p>
          <div className="flex items-center gap-2 text-cd-text-muted">
            <span className="w-2 h-2 rounded-full bg-[#143D2B] dark:bg-[#B9D780]" />
            <span>Total:</span>
            <span className="font-bold text-cd-text tabular-nums">{hoveredBucket.total}</span>
          </div>
          <div className="flex items-center gap-2 text-cd-text-muted">
            <span className="w-2 h-2 rounded-full bg-[#8DBB3F]" />
            <span>Resolved:</span>
            <span className="font-bold text-cd-text tabular-nums">{hoveredBucket.resolved}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export const CitizenDashboardPage: React.FC = () => {
  const { t } = useTranslation()
  const { user } = useAuthStore()
  const [monthsRange, setMonthsRange] = useState<3 | 6 | 12>(6)

  const { data, isLoading, error } = useComplaints({
    citizenId: user?.id,
    page: 1,
    limit: 100,
  })

  const greetingName = getGreetingName(user?.email, user?.profile?.displayName)
  const complaints = data?.complaints ?? []

  const counts = useMemo(() => {
    const total = data?.total ?? complaints.length
    const inProgress = complaints.filter(
      (c) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED',
    ).length
    const resolved = complaints.filter(
      (c) => c.status === 'RESOLVED' || c.status === 'CLOSED',
    ).length
    const awaiting = complaints.filter(
      (c) => c.status === 'PENDING' || c.status === 'ACKNOWLEDGED',
    ).length
    return { total, inProgress, resolved, awaiting }
  }, [complaints, data?.total])

  const buckets = useMemo(
    () => buildMonthlyBuckets(complaints, monthsRange),
    [complaints, monthsRange],
  )

  const prevBucket = buckets.length >= 2 ? buckets[buckets.length - 2] : null
  const currBucket = buckets.length >= 1 ? buckets[buckets.length - 1] : null

  const totalTrend =
    prevBucket && currBucket ? calcTrendPct(currBucket.total, prevBucket.total) : null
  const progressTrend =
    prevBucket && currBucket
      ? calcTrendPct(currBucket.inProgress, prevBucket.inProgress)
      : null
  const resolvedTrend =
    prevBucket && currBucket ? calcTrendPct(currBucket.resolved, prevBucket.resolved) : null
  const awaitingTrend =
    prevBucket && currBucket ? calcTrendPct(currBucket.awaiting, prevBucket.awaiting) : null

  const recentComplaints = useMemo(() => complaints.slice(0, 3), [complaints])

  return (
    <div className="space-y-6 pb-4">
      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#F6F5EC] via-[#F7EFE0] to-[#F3D8BE] dark:from-[#141C17] dark:via-[#1D2A21] dark:to-[#28362B] px-5 sm:px-8 pt-7 pb-8 min-h-[210px] sm:min-h-[235px] flex items-center">
        {/* India Gate right-side visual (whole monument bottom-aligned, hidden on small screens) */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute right-0 top-2 bottom-0 w-[44%] lg:w-[46%] pointer-events-none select-none overflow-hidden"
        >
          <img
            src="/images/hero-india-gate.png"
            alt=""
            className="w-full h-full object-contain object-bottom opacity-95 dark:opacity-60"
          />
          {/* Left blend + bottom edge fade into page background */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F6F5EC] via-[#F6F5EC]/35 to-transparent dark:from-[#141C17] dark:via-[#141C17]/55" />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F6F5EC] dark:from-[#141C17] to-transparent" />
        </div>

        <div className="relative z-10 max-w-xl space-y-3">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
            {t('dashboard.welcomeBack', { name: greetingName })} <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-sm sm:text-base text-cd-text-muted font-medium">
            {t('dashboard.togetherForBetter')}
          </p>

          <Link
            to="/complaints/new"
            className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#E8EEDF] dark:bg-[#233228] text-cd-text text-xs sm:text-sm font-semibold shadow-[0_2px_8px_rgba(20,61,43,0.05)] hover:bg-[#DFEAD2] dark:hover:bg-[#2B3D31] transition group"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#143D2B] dark:bg-[#23573E] text-white shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
            <span>{t('dashboard.yourVoiceMatters')}</span>
            <ArrowRight className="w-4 h-4 text-cd-text-muted group-hover:translate-x-0.5 transition-transform shrink-0" />
          </Link>
        </div>
      </section>

      {/* Four Stat Cards */}
      <section aria-label="Complaint summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: t('dashboard.totalComplaints'),
            value: counts.total,
            trend: totalTrend,
            icon: FileText,
            iconBg: 'bg-[#143D2B] text-white',
            sparkColor: '#8DBB3F',
            values: buckets.map((b) => b.total),
          },
          {
            label: t('dashboard.inProgress'),
            value: counts.inProgress,
            trend: progressTrend,
            icon: Clock,
            iconBg: 'bg-[#E5A93C] text-white',
            sparkColor: '#E5A93C',
            values: buckets.map((b) => b.inProgress),
          },
          {
            label: t('dashboard.resolved'),
            value: counts.resolved,
            trend: resolvedTrend,
            icon: CheckCircle2,
            iconBg: 'bg-[#1E5E3E] text-white',
            sparkColor: '#2E7D4F',
            values: buckets.map((b) => b.resolved),
          },
          {
            label: t('dashboard.awaitingVerification'),
            value: counts.awaiting,
            trend: awaitingTrend,
            icon: ShieldAlert,
            iconBg: 'bg-[#D25A34] text-white',
            sparkColor: '#4A5D79',
            values: buckets.map((b) => b.awaiting),
          },
        ].map((stat) => {
          const Icon = stat.icon
          const hasSparkData = !isLoading && complaints.length > 0 && stat.values.some((v) => v > 0)
          return (
            <div
              key={stat.label}
              className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shrink-0 shadow-sm ${stat.iconBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                    {isLoading ? '—' : stat.value}
                  </div>
                  <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                    {stat.label}
                  </div>
                  {stat.trend !== null && (
                    <div
                      className={`mt-0.5 text-[11px] font-bold ${
                        stat.trend >= 0
                          ? 'text-[#2E7D4F] dark:text-[#8EE0A8]'
                          : 'text-[#D25A34] dark:text-[#E69A68]'
                      }`}
                    >
                      {stat.trend >= 0 ? `↑ +${stat.trend}%` : `↓ ${stat.trend}%`}
                    </div>
                  )}
                </div>
              </div>
              {hasSparkData && (
                <Sparkline values={stat.values} strokeColor={stat.sparkColor} />
              )}
            </div>
          )
        })}
      </section>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Chart + Recent Complaints */}
        <div className="lg:col-span-8 space-y-5">
          {/* Complaints Overview Chart (always visible) */}
          <section className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#143D2B] dark:text-cd-lime" />
                <h2 className="text-base font-bold text-cd-text">{t('dashboard.complaintsOverview')}</h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 text-xs font-semibold text-cd-text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#143D2B] dark:bg-[#B9D780]" />
                    {t('dashboard.total')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8DBB3F]" />
                    {t('dashboard.resolved')}
                  </span>
                </div>

                <select
                  aria-label="Chart time range"
                  value={monthsRange}
                  onChange={(e) => setMonthsRange(Number(e.target.value) as 3 | 6 | 12)}
                  className="h-8 px-3 rounded-full bg-cd-bg-secondary border border-[#E3E6D8] dark:border-cd-border text-xs font-semibold text-cd-text focus:outline-none focus:ring-2 focus:ring-cd-lime"
                >
                  <option value={3}>{t('dashboard.last3Months')}</option>
                  <option value={6}>{t('dashboard.last6Months')}</option>
                  <option value={12}>{t('dashboard.last12Months')}</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="h-[250px] flex items-center justify-center text-sm text-cd-text-muted">
                {t('dashboard.loadingChart')}
              </div>
            ) : (
              <div className="space-y-2">
                <ComplaintsAreaChart buckets={buckets} />
                {complaints.length === 0 && (
                  <p className="text-xs text-cd-text-muted text-center">
                    {t('dashboard.noHistory')}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Recent Complaints */}
          <section className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-cd-deep-green dark:text-cd-lime" />
                <h2 className="text-base font-bold text-cd-text">{t('dashboard.recentComplaints')}</h2>
              </div>
              <Link
                to="/complaints"
                className="inline-flex items-center gap-1 text-xs font-bold text-cd-deep-green dark:text-cd-lime hover:underline"
              >
                <span>{t('dashboard.viewAll')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isLoading && (
              <div className="py-8 text-center text-sm text-cd-text-muted">
                {t('dashboard.loadingRecent')}
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{t('dashboard.couldNotLoad')}</span>
              </div>
            )}

            {!isLoading && !error && recentComplaints.length === 0 && (
              <div className="rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/60 p-6 text-center space-y-3">
                <p className="text-sm font-semibold text-cd-text">
                  {t('dashboard.noComplaintsYet')}
                </p>
                <p className="text-xs text-cd-text-muted max-w-md mx-auto">
                  {t('dashboard.reportIssues')}
                </p>
                <Link
                  to="/complaints/new"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#143D2B] text-white text-xs font-bold hover:bg-[#1B523A] transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('dashboard.fileNewComplaint')}</span>
                </Link>
              </div>
            )}

            {!isLoading && !error && recentComplaints.length > 0 && (
              <div className="divide-y divide-cd-border">
                {recentComplaints.map((c) => {
                  const pill = getStatusPill(c.status)
                  const thumb = c.evidenceUrls?.[0]
                  return (
                    <Link
                      key={c.id}
                      to={`/complaints/${c.id}`}
                      className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 hover:bg-cd-bg-secondary/40 -mx-2 px-2 rounded-xl transition"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt=""
                            className="w-16 h-11 rounded-lg object-cover shrink-0 border border-cd-border"
                          />
                        ) : (
                          <div className="w-16 h-11 rounded-lg bg-cd-bg-secondary border border-cd-border flex items-center justify-center shrink-0 text-cd-primary-sage">
                            <FileText className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-cd-text truncate">
                            {c.description}
                          </p>
                          <p className="text-xs text-cd-text-muted truncate">
                            #{c.id.slice(0, 8)} •{' '}
                            {c.createdAt
                              ? t('dashboard.filedOn', {
                                  date: new Date(c.createdAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  }),
                                })
                              : t('dashboard.recentlyFiled')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold ${pill.className}`}
                        >
                          {pill.label}
                        </span>
                        <ChevronRight className="w-4 h-4 text-cd-text-muted" />
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Quick Actions + Dark Green Transparency Card */}
        <div className="lg:col-span-4 space-y-5">
          {/* Quick Actions */}
          <section className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-3.5">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#E5A93C]" />
              <h2 className="text-base font-bold text-cd-text">{t('dashboard.quickActions')}</h2>
            </div>

            <div className="space-y-2.5">
              <Link
                to="/complaints/new"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#143D2B] text-white font-bold text-sm shadow-sm hover:bg-[#1B523A] hover:-translate-y-0.5 transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4" />
                  <span>{t('dashboard.fileNewComplaint')}</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/complaints"
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-[#E3E6D8] dark:border-cd-border text-sm font-semibold text-cd-text hover:bg-[#E8EEDF] dark:hover:bg-cd-soft-sage transition"
              >
                <Search className="w-4 h-4 text-cd-text-muted" />
                <span>{t('dashboard.trackComplaint')}</span>
              </Link>

              <Link
                to="/complaints"
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-[#E3E6D8] dark:border-cd-border text-sm font-semibold text-cd-text hover:bg-[#E8EEDF] dark:hover:bg-cd-soft-sage transition"
              >
                <List className="w-4 h-4 text-cd-text-muted" />
                <span>{t('dashboard.viewAllComplaints')}</span>
              </Link>

              <Link
                to="/evidence/new"
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-[#E3E6D8] dark:border-cd-border text-sm font-semibold text-cd-text hover:bg-[#E8EEDF] dark:hover:bg-cd-soft-sage transition"
              >
                <ImageIcon className="w-4 h-4 text-cd-text-muted" />
                <span>{t('dashboard.uploadEvidence')}</span>
              </Link>
            </div>
          </section>

          {/* Dark Green Accountability Card */}
          <section className="relative rounded-2xl bg-[#143D2B] text-white p-5 sm:p-6 shadow-md overflow-hidden min-h-[196px] flex flex-col justify-between">
            <div className="relative z-10 pr-24 sm:pr-28 space-y-4">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <Leaf className="w-4 h-4 text-[#8DBB3F]" />
              </div>
              <h3 className="text-lg font-bold leading-snug text-white">
                {t('dashboard.transparentCity')}
              </h3>
              <Link
                to="/complaints"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F6F5EC] text-[#143D2B] text-xs font-bold shadow-sm hover:bg-white transition"
              >
                <span>{t('dashboard.learnMore')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <img
              src="/images/city-skyline.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute right-0 bottom-0 w-32 sm:w-36 h-auto object-contain opacity-90"
            />
          </section>
        </div>
      </div>
    </div>
  )
}

export default CitizenDashboardPage
