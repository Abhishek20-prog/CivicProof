import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Clock,
  FileText,
  LayoutGrid,
  MapPin,
  MessageSquareText,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react'
import { useComplaints, useDepartments, useCategories } from './hooks'
import type { Complaint, ComplaintSeverity, ComplaintStatus, PopulatedRef } from './types'

const getRefLabel = (ref: string | PopulatedRef | undefined, fallback = 'Unassigned'): string => {
  if (!ref) return fallback
  if (typeof ref === 'string') return ref
  if (ref.name && ref.code) return `${ref.name} (${ref.code})`
  return ref.name || ref.code || ref.slug || ref._id || ref.id || fallback
}

const getProgressStep = (status: ComplaintStatus): number => {
  switch (status) {
    case 'PENDING':
      return 1
    case 'ACKNOWLEDGED':
      return 2
    case 'ASSIGNED':
    case 'IN_PROGRESS':
      return 3
    case 'RESOLVED':
    case 'CLOSED':
      return 4
    case 'REJECTED':
      return 0
    default:
      return 1
  }
}

const getStatusBadgeStyle = (status: ComplaintStatus): string => {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-cd-lime text-[#203C2B] dark:text-[#171F19]'
    case 'IN_PROGRESS':
    case 'ASSIGNED':
      return 'bg-cd-orange text-[#171F19]'
    case 'REJECTED':
      return 'bg-red-500/15 text-red-700 dark:text-red-300'
    case 'ACKNOWLEDGED':
    case 'PENDING':
    default:
      return 'bg-cd-soft-sage text-[#203C2B] dark:bg-cd-elevated dark:text-cd-text'
  }
}

const getSeverityBadgeStyle = (severity: ComplaintSeverity): string => {
  switch (severity) {
    case 'CRITICAL':
    case 'HIGH':
      return 'bg-cd-orange/25 text-[#8A3B12] dark:bg-cd-orange/20 dark:text-cd-orange'
    case 'MEDIUM':
      return 'bg-cd-beige text-[#26382C] dark:bg-cd-elevated dark:text-cd-text'
    case 'LOW':
    default:
      return 'bg-cd-bg-secondary text-cd-text-muted dark:bg-cd-elevated dark:text-cd-text-muted'
  }
}

const formatLocation = (complaint: Complaint): string | null => {
  if (!complaint.location) return null
  if (complaint.location.address) return complaint.location.address
  const [lon, lat] = complaint.location.coordinates || []
  if (typeof lat === 'number' && typeof lon === 'number' && (lat !== 0 || lon !== 0)) {
    return `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`
  }
  return null
}

export const ComplaintList: React.FC = () => {
  const { t } = useTranslation()
  const [status, setStatus] = useState<ComplaintStatus | undefined>(undefined)
  const [severity, setSeverity] = useState<ComplaintSeverity | undefined>(undefined)
  const [department, setDepartment] = useState<string | undefined>(undefined)
  const [category, setCategory] = useState<string | undefined>(undefined)
  const [search, setSearch] = useState<string>('')
  const [page, setPage] = useState<number>(1)

  const { data: deptData } = useDepartments()
  const { data: catData } = useCategories()

  const { data, isLoading, error } = useComplaints({
    status,
    severity,
    department,
    category,
    search: search.trim() || undefined,
    page,
    limit: 10,
  })

  const hasActiveFilters = Boolean(
    search.trim() || status || severity || department || category,
  )

  const clearFilters = () => {
    setSearch('')
    setStatus(undefined)
    setSeverity(undefined)
    setDepartment(undefined)
    setCategory(undefined)
    setPage(1)
  }

  // Real counts computed strictly from backend-returned data
  const summaryCounts = useMemo(() => {
    const items = data?.complaints ?? []
    const inProgress = items.filter(
      (c) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED',
    ).length
    const awaitingVerification = items.filter(
      (c) => c.status === 'PENDING' || c.status === 'ACKNOWLEDGED',
    ).length
    const resolved = items.filter(
      (c) => c.status === 'RESOLVED' || c.status === 'CLOSED',
    ).length

    return {
      total: data?.total ?? items.length,
      inProgress,
      awaitingVerification,
      resolved,
    }
  }, [data])

  return (
    <div className="space-y-6 cp-fade-in-up">
      {/* Dashboard-Aligned Hero Header */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#F6F5EC] via-[#F7EFE0] to-[#F3D8BE] dark:from-[#141C17] dark:via-[#1D2A21] dark:to-[#28362B] px-5 sm:px-8 pt-7 pb-8 min-h-[195px] flex items-center">
        {/* India Gate right-side visual (hidden on small screens) */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute right-0 top-2 bottom-0 w-[40%] pointer-events-none select-none overflow-hidden"
        >
          <img
            src="/images/hero-india-gate.png"
            alt=""
            className="w-full h-full object-contain object-bottom opacity-90 dark:opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F6F5EC] via-[#F6F5EC]/40 to-transparent dark:from-[#141C17] dark:via-[#141C17]/60" />
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#F6F5EC] dark:from-[#141C17] to-transparent" />
        </div>

        <div className="relative z-10 w-full flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-xl">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              {t('nav.complaints', 'Complaints')}
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              {t('dashboard.yourVoiceMatters', 'Track the issues you&apos;ve reported and follow every step towards resolution.')}
            </p>
          </div>

          <div className="shrink-0 relative z-20">
            <Link
              to="/complaints/new"
              className="group inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#143D2B] hover:bg-[#1B523A] dark:bg-[#8DBB3F] dark:hover:bg-[#9CC94D] active:scale-[0.98] text-white dark:text-[#141C17] font-bold text-sm sm:text-base shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-lime"
            >
              <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
              <span>{t('dashboard.fileNewComplaint', 'File a New Complaint')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Four Dashboard-Style Stat Cards */}
      {!isLoading && !error && data && (
        <div
          aria-label="Complaint summary"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#143D2B] text-white flex items-center justify-center shrink-0 shadow-sm">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                {summaryCounts.total}
              </div>
              <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                {t('dashboard.totalComplaints', 'Total Complaints')}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#E5A93C] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                {summaryCounts.inProgress}
              </div>
              <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                {t('dashboard.inProgress', 'In Progress')}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#D25A34] text-white flex items-center justify-center shrink-0 shadow-sm">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                {summaryCounts.awaitingVerification}
              </div>
              <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                {t('dashboard.awaitingVerification', 'Awaiting Verification')}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-cd-surface border border-[#E3E6D8] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#1E5E3E] text-white flex items-center justify-center shrink-0 shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                  {summaryCounts.resolved}
                </div>
                <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                  Resolved
                </div>
              </div>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DCEFD6] text-[#1D5E3A] dark:bg-[#1E3B2B] dark:text-[#8EE0A8] text-[11px] font-bold">
              Verified
            </span>
          </div>
        </div>
      )}

      {/* Filters & Results Workspace */}
      <section className="space-y-5">
        {/* Custom-Styled Filters Bar */}
        <div
          aria-label="Complaint filters"
          className="bg-cd-surface border border-[#E3E6D8] dark:border-cd-border rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* Search */}
            <div>
              <label
                htmlFor="complaint-search"
                className="block text-xs font-bold text-cd-text mb-1.5"
              >
                Search
              </label>
              <div className="relative">
                <Search className="h-4 w-4 text-cd-sage absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="complaint-search"
                  type="text"
                  placeholder="Search description..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated text-cd-text placeholder:text-cd-text-muted text-sm font-medium border border-cd-border focus:outline-none focus:ring-2 focus:ring-cd-sage hover:border-cd-sage transition"
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label
                htmlFor="complaint-status"
                className="block text-xs font-bold text-cd-text mb-1.5"
              >
                Status
              </label>
              <div className="relative">
                <CircleDot className="h-4 w-4 text-cd-sage absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="complaint-status"
                  value={status || ''}
                  onChange={(e) => {
                    setStatus((e.target.value as ComplaintStatus) || undefined)
                    setPage(1)
                  }}
                  className="w-full h-11 pl-10 pr-9 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated text-cd-text text-sm font-medium border border-cd-border appearance-none focus:outline-none focus:ring-2 focus:ring-cd-sage hover:border-cd-sage transition cursor-pointer"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="ACKNOWLEDGED">Acknowledged</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="CLOSED">Closed</option>
                </select>
                <ChevronDown className="h-4 w-4 text-cd-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Severity */}
            <div>
              <label
                htmlFor="complaint-severity"
                className="block text-xs font-bold text-cd-text mb-1.5"
              >
                Severity
              </label>
              <div className="relative">
                <AlertTriangle className="h-4 w-4 text-cd-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="complaint-severity"
                  value={severity || ''}
                  onChange={(e) => {
                    setSeverity((e.target.value as ComplaintSeverity) || undefined)
                    setPage(1)
                  }}
                  className="w-full h-11 pl-10 pr-9 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated text-cd-text text-sm font-medium border border-cd-border appearance-none focus:outline-none focus:ring-2 focus:ring-cd-sage hover:border-cd-sage transition cursor-pointer"
                >
                  <option value="">All Severities</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
                <ChevronDown className="h-4 w-4 text-cd-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Department */}
            <div>
              <label
                htmlFor="complaint-department"
                className="block text-xs font-bold text-cd-text mb-1.5"
              >
                Department
              </label>
              <div className="relative">
                <Building2 className="h-4 w-4 text-cd-sage absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="complaint-department"
                  value={department || ''}
                  onChange={(e) => {
                    setDepartment(e.target.value || undefined)
                    setPage(1)
                  }}
                  className="w-full h-11 pl-10 pr-9 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated text-cd-text text-sm font-medium border border-cd-border appearance-none focus:outline-none focus:ring-2 focus:ring-cd-sage hover:border-cd-sage transition cursor-pointer"
                >
                  <option value="">All Departments</option>
                  {deptData?.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-4 w-4 text-cd-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="complaint-category"
                className="block text-xs font-bold text-cd-text mb-1.5"
              >
                Category
              </label>
              <div className="relative">
                <LayoutGrid className="h-4 w-4 text-cd-sage absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="complaint-category"
                  value={category || ''}
                  onChange={(e) => {
                    setCategory(e.target.value || undefined)
                    setPage(1)
                  }}
                  className="w-full h-11 pl-10 pr-9 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated text-cd-text text-sm font-medium border border-cd-border appearance-none focus:outline-none focus:ring-2 focus:ring-cd-sage hover:border-cd-sage transition cursor-pointer"
                >
                  <option value="">All Categories</option>
                  {catData?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-4 w-4 text-cd-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-cd-text-muted hover:text-cd-text transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear filters</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Content Area: Loading / Error / Empty / Civic Case Files */}
      {isLoading ? (
        <div className="bg-cd-surface rounded-2xl p-10 text-center shadow-sm space-y-3">
          <div className="mx-auto h-8 w-8 rounded-full border-2 border-cd-soft-sage border-t-cd-sidebar dark:border-t-cd-lime animate-spin" />
          <p className="text-sm font-medium text-cd-text-muted">Loading complaints...</p>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 text-red-700 dark:text-red-300 rounded-2xl p-5 text-sm font-medium">
          Error loading complaints: {error.message}
        </div>
      ) : !data || data.complaints.length === 0 ? (
        /* Pale Sage / Dark Primary Surface Empty State */
        <section
          aria-label="Empty complaints state"
          className="relative bg-cd-soft-sage/75 dark:bg-cd-surface rounded-3xl px-6 py-12 sm:py-14 text-center shadow-sm overflow-hidden"
        >
          {/* Decorative Corner Accents */}
          <div
            aria-hidden="true"
            className="absolute -top-12 -left-12 w-36 h-36 rounded-full bg-cd-lime/25 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 pointer-events-none select-none opacity-15 text-cd-sage"
          >
            <svg viewBox="0 0 800 90" fill="none" className="w-full h-full" preserveAspectRatio="xMidYMax slice">
              <path
                d="M0 90V70H60V48H84V28H96V48H120V70H180V34L204 18L228 34V70H270V52H310V70H490V44H515V24H540V44H565V70H630V38L655 20L680 38V70H740V54H800V90H0Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-md mx-auto space-y-5">
            {/* Custom Civic Clipboard & Magnifier Illustration */}
            <div className="mx-auto w-28 h-24 rounded-3xl bg-cd-surface flex items-center justify-center shadow-sm">
              <svg viewBox="0 0 120 96" fill="none" className="w-24 h-20">
                <rect x="24" y="14" width="54" height="68" rx="10" className="fill-cd-soft-sage dark:fill-cd-elevated" stroke="#718B65" strokeWidth="2.5" />
                <rect x="39" y="8" width="24" height="10" rx="4" fill="#86A995" />
                <circle cx="38" cy="36" r="4" fill="#C5DF78" />
                <rect x="47" y="34" width="20" height="4" rx="2" fill="#86A995" />
                <circle cx="38" cy="50" r="4" fill="#C5DF78" />
                <rect x="47" y="48" width="22" height="4" rx="2" fill="#86A995" />
                <circle cx="38" cy="64" r="4" fill="#E99565" />
                <rect x="47" y="62" width="16" height="4" rx="2" fill="#86A995" />
                <circle cx="80" cy="56" r="14" className="fill-cd-surface" stroke="#294A35" strokeWidth="3.5" />
                <line x1="90" y1="66" x2="102" y2="78" stroke="#294A35" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M96 20L103 14M101 27L109 25M91 15L94 8" stroke="#E99565" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-cd-text">
                No complaints found
              </h2>
              <p className="text-sm text-cd-text-muted leading-relaxed">
                There are no complaints matching your current filters. Try adjusting your search or submit a new report.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cd-surface hover:bg-cd-beige text-cd-text font-bold text-sm shadow-sm transition"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Clear filters</span>
              </button>
              <Link
                to="/complaints/new"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#143D2B] hover:bg-[#1B523A] text-white dark:bg-[#8DBB3F] dark:text-[#141C17] dark:hover:bg-[#9CC94D] font-bold text-sm shadow-sm transition"
              >
                <span>Submit complaint</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      ) : (
        /* Editorial Civic Case Files */
        <div className="space-y-4">
          {data.complaints.map((c) => {
            const step = getProgressStep(c.status)
            const locationText = formatLocation(c)
            const deptText = getRefLabel(c.department, 'General')
            const catText = getRefLabel(c.category, 'Civic Issue')
            const refCode = `#${c.id.slice(-6).toUpperCase()}`
            const previewImg = c.evidenceUrls?.[0]

            return (
              <article
                key={c.id}
                className="group bg-cd-surface rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 space-y-4"
              >
                {/* Upper Row: Reference, Status, Severity, Submission Date */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-cd-deep-green dark:text-cd-lime">
                      {refCode}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeStyle(c.status)}`}
                    >
                      {c.status.replace('_', ' ')}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${getSeverityBadgeStyle(c.severity)}`}
                    >
                      {c.severity}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-cd-text-muted">
                    <Calendar className="h-3.5 w-3.5" />
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                  </span>
                </div>

                {/* Editorial Body: Strong Title + Supporting Text + Optional Evidence Preview */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
                  <div className="flex-1 min-w-0 space-y-2">
                    <h2 className="text-base sm:text-lg font-bold text-cd-text line-clamp-2 group-hover:text-cd-deep-green dark:group-hover:text-cd-lime transition-colors">
                      {c.description}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-cd-text-muted">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-cd-text">
                        <Building2 className="h-3.5 w-3.5 text-cd-sage shrink-0" />
                        {deptText}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <LayoutGrid className="h-3.5 w-3.5 text-cd-sage shrink-0" />
                        {catText}
                      </span>
                      {locationText && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-cd-beige text-cd-text font-medium">
                          <MapPin className="h-3.5 w-3.5 text-cd-deep-green dark:text-cd-lime shrink-0" />
                          {locationText}
                        </span>
                      )}
                    </div>

                    {c.resolutionNotes && (
                      <p className="text-xs text-cd-text-muted flex items-start gap-1.5 pt-1">
                        <MessageSquareText className="h-3.5 w-3.5 text-cd-sage shrink-0 mt-0.5" />
                        <span className="line-clamp-1">Latest update: {c.resolutionNotes}</span>
                      </p>
                    )}

                    {c.duplicateOf && (
                      <p className="text-xs font-semibold text-cd-orange">
                        Linked as duplicate of #{String(c.duplicateOf).slice(-6).toUpperCase()}
                      </p>
                    )}
                  </div>

                  {previewImg && (
                    <img
                      src={previewImg}
                      alt="Complaint evidence preview"
                      className="w-full sm:w-28 h-24 sm:h-20 object-cover rounded-xl shrink-0 bg-cd-bg-secondary"
                    />
                  )}
                </div>

                {/* Bottom Row: Progress Indicator + View Details */}
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 max-w-md space-y-1.5">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 rounded-full transition-colors ${
                            step === 0
                              ? 'bg-red-400/40'
                              : idx <= step
                                ? step === 4
                                  ? 'bg-cd-lime'
                                  : idx === step && step === 3
                                    ? 'bg-cd-orange'
                                    : 'bg-cd-sage'
                                : 'bg-cd-bg-secondary dark:bg-cd-elevated'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-[11px] font-medium text-cd-text-muted">
                      <span>Submitted</span>
                      <span className="inline-flex items-center gap-1">
                        {step === 4 && <CheckCircle2 className="h-3 w-3 text-cd-sage" />}
                        {c.status === 'REJECTED'
                          ? 'Closed / Rejected'
                          : step === 4
                            ? 'Verified & Resolved'
                            : step === 3
                              ? 'Work in Progress'
                              : 'Under Review'}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/complaints/${c.id}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated hover:bg-cd-lime text-cd-text hover:text-[#203C2B] dark:hover:text-[#171F19] font-bold text-xs sm:text-sm transition-colors shrink-0"
                  >
                    <span>View Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            )
          })}

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="bg-cd-surface rounded-2xl p-4 shadow-sm flex flex-wrap justify-between items-center gap-3">
              <span className="text-xs sm:text-sm font-medium text-cd-text-muted">
                Page {data.page} of {data.totalPages} ({data.total} total)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="px-3.5 py-1.5 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated hover:bg-cd-soft-sage text-cd-text text-xs sm:text-sm font-semibold disabled:opacity-45 transition"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(p + 1, data.totalPages))}
                  disabled={page === data.totalPages}
                  className="px-3.5 py-1.5 rounded-xl bg-cd-bg-secondary dark:bg-cd-elevated hover:bg-cd-soft-sage text-cd-text text-xs sm:text-sm font-semibold disabled:opacity-45 transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ComplaintList
