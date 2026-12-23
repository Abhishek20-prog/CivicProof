import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  FileUp,
  Filter,
  FolderSearch,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Select,
  Badge,
  Dialog,
  useToast,
} from '../../components'
import { useEvidence, useDeleteEvidence } from './hooks'
import type { PrivacyScreeningStatus } from './types'

const PRIVACY_LABELS: Record<PrivacyScreeningStatus, string> = {
  PENDING: 'Pending screening',
  CLEAN: 'Screened clean',
  FLAGGED: 'Flagged for review',
  BLOCKED: 'Blocked',
}

const PRIVACY_VARIANTS: Record<
  PrivacyScreeningStatus,
  { variant: 'neutral' | 'info' | 'warning' | 'destructive'; note: string }
> = {
  PENDING: {
    variant: 'neutral',
    note: 'Awaiting privacy screening',
  },
  CLEAN: {
    variant: 'info',
    note: 'Screening approved',
  },
  FLAGGED: {
    variant: 'warning',
    note: 'Review required',
  },
  BLOCKED: {
    variant: 'destructive',
    note: 'Access restricted',
  },
}

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const formatDate = (value?: string): string => {
  if (!value) return 'Date not available'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date not available'
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export const EvidenceList: React.FC = () => {
  const [search, setSearch] = useState('')
  const [privacyStatus, setPrivacyStatus] = useState<PrivacyScreeningStatus | ''>('')
  const [page, setPage] = useState<number>(1)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; complaintId: string } | null>(null)
  const { pushToast } = useToast()

  const { data: evData, isLoading, error } = useEvidence({
    complaintId: search.trim() || undefined,
    privacyScreeningStatus: privacyStatus || undefined,
    page,
    limit: 10,
  })

  const deleteMutation = useDeleteEvidence()

  const hasActiveFilters = Boolean(search.trim() || privacyStatus)

  const clearFilters = () => {
    setSearch('')
    setPrivacyStatus('')
    setPage(1)
  }

  const summary = useMemo(() => {
    const items = evData?.evidence ?? []
    const pending = items.filter((e) => e.privacyScreeningStatus === 'PENDING').length
    const clean = items.filter((e) => e.privacyScreeningStatus === 'CLEAN').length
    const flagged = items.filter(
      (e) => e.privacyScreeningStatus === 'FLAGGED' || e.privacyScreeningStatus === 'BLOCKED',
    ).length
    return { total: evData?.total ?? items.length, pending, clean, flagged }
  }, [evData])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMutation.mutateAsync(deleteTarget.id)
      pushToast('Evidence deleted.', 'success')
      setDeleteTarget(null)
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to delete evidence', 'error')
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <LoadingState label="Loading evidence..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState
          title="Could not load evidence"
          message={error.message || 'The evidence list could not be loaded. Please try again.'}
          action={
            <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
              Retry
            </Button>
          }
        />
      </div>
    )
  }

  const items = evData?.evidence ?? []

  return (
    <div className="space-y-6 cp-fade-in-up">
      {/* Page header */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-cd-bg-secondary via-cd-bg to-cd-soft-sage/80 p-6 shadow-sm dark:from-cd-bg-secondary dark:via-cd-bg dark:to-cd-surface sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-cd-deep-green dark:text-cd-lime">
              Accountability record
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-cd-text sm:text-4xl">
              Evidence
            </h1>
            <p className="text-sm leading-relaxed text-cd-text-muted sm:text-base">
              Files attached to complaints, shown with their privacy-screening status so the
              public record stays accurate.
            </p>
            <div className="h-1 w-14 rounded-full bg-cd-lime" />
          </div>
          <div className="shrink-0">
            <Link
              to="/evidence/new"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-cd-lime px-5 py-3 text-sm font-bold text-[#203C2B] shadow-md transition-all hover:bg-cd-lime/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cd-sage focus-visible:ring-offset-2 focus-visible:ring-offset-cd-bg dark:text-[#171F19] sm:text-base"
            >
              <FileUp className="h-4 w-4 transition-transform group-hover:rotate-12" aria-hidden="true" />
              Upload Evidence
            </Link>
          </div>
        </div>
      </section>

      {/* Filters + summary */}
      <section className="space-y-4">
        <div className="rounded-2xl border border-border bg-cd-surface p-4 shadow-sm sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto] lg:items-end">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="evidence-complaint-search" className="text-sm font-medium text-cd-text">
                Search by Complaint ID
              </label>
              <div className="relative">
                <FolderSearch
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cd-text-muted"
                  aria-hidden="true"
                />
                <Input
                  id="evidence-complaint-search"
                  type="text"
                  value={search}
                  placeholder="e.g. CMP-0001"
                  className="pl-9"
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="evidence-privacy-filter" className="text-sm font-medium text-cd-text">
                Privacy Screening
              </label>
              <Select
                id="evidence-privacy-filter"
                value={privacyStatus}
                onChange={(e) => {
                  setPrivacyStatus(e.target.value as PrivacyScreeningStatus | '')
                  setPage(1)
                }}
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending screening</option>
                <option value="CLEAN">Screened clean</option>
                <option value="FLAGGED">Flagged for review</option>
                <option value="BLOCKED">Blocked</option>
              </Select>
            </div>

            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="lg:mb-0"
            >
              <Filter className="h-4 w-4" aria-hidden="true" />
              Clear filters
            </Button>

            <div className="flex items-end lg:justify-end">
              <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-bg-secondary px-3 py-2 text-sm">
                <ShieldCheck className="h-4 w-4 text-cd-deep-green dark:text-cd-lime" aria-hidden="true" />
                <span className="font-semibold text-cd-text">{summary.total}</span>
                <span className="text-cd-text-muted">files in view</span>
              </div>
            </div>
          </div>
        </div>

        {/* Screening summary strip */}
        {evData && items.length > 0 && (
          <div
            aria-label="Privacy screening summary"
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            <div className="rounded-2xl border border-border bg-cd-surface p-4 shadow-sm">
              <p className="text-xs font-semibold text-cd-text-muted">Total files</p>
              <p className="mt-1 text-2xl font-extrabold text-cd-text">{summary.total}</p>
            </div>
            <div className="rounded-2xl bg-cd-soft-sage p-4 shadow-sm">
              <p className="text-xs font-semibold text-cd-text-muted">Pending screening</p>
              <p className="mt-1 text-2xl font-extrabold text-cd-text">{summary.pending}</p>
            </div>
            <div className="rounded-2xl bg-cd-beige p-4 shadow-sm">
              <p className="text-xs font-semibold text-cd-text-muted">Screened clean</p>
              <p className="mt-1 text-2xl font-extrabold text-cd-text">{summary.clean}</p>
            </div>
            <div className="rounded-2xl bg-cd-elevated p-4 shadow-sm">
              <p className="text-xs font-semibold text-cd-text-muted">Flagged / blocked</p>
              <p className="mt-1 text-2xl font-extrabold text-cd-text">{summary.flagged}</p>
            </div>
          </div>
        )}
      </section>

      {/* Evidence list */}
      {items.length === 0 ? (
        <EmptyState
          icon={<FileUp className="h-6 w-6" aria-hidden="true" />}
          title={hasActiveFilters ? 'No evidence matches your filters' : 'No evidence uploaded yet'}
          description={
            hasActiveFilters
              ? 'Try a different complaint ID or privacy screening status.'
              : 'When a citizen or staff member uploads evidence for a complaint, it will appear here with its privacy-screening status.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Link to="/evidence/new">
                <Button variant="primary" size="sm">
                  Upload Evidence
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((evidence) => {
            const privacy = PRIVACY_VARIANTS[evidence.privacyScreeningStatus]
            return (
              <article
                key={evidence.id}
                className="group rounded-2xl border border-border bg-cd-surface p-4 shadow-sm transition-all hover:border-cd-sage/60 hover:shadow-md sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={privacy.variant}>{PRIVACY_LABELS[evidence.privacyScreeningStatus]}</Badge>
                      <span className="text-xs font-medium text-cd-text-muted">{privacy.note}</span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cd-bg-secondary text-cd-deep-green dark:bg-cd-elevated dark:text-cd-lime">
                        <FileUp className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <a
                          href={evidence.secureUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="block truncate text-sm font-semibold text-cd-text underline-offset-2 hover:text-cd-deep-green hover:underline dark:hover:text-cd-lime"
                        >
                          {evidence.originalName}
                        </a>
                        <p className="mt-0.5 text-xs text-cd-text-muted">
                          {evidence.mimeType} · {formatSize(evidence.fileSize)}
                        </p>
                      </div>
                    </div>

                    <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-wide text-cd-text-muted">
                          Complaint
                        </dt>
                        <dd className="font-medium text-cd-text">
                          <Link
                            to={`/complaints/${evidence.complaintId}`}
                            className="hover:underline"
                          >
                            {evidence.complaintId}
                          </Link>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-wide text-cd-text-muted">
                          Uploaded by
                        </dt>
                        <dd className="text-cd-text">{evidence.uploadedBy || 'Unknown'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-wide text-cd-text-muted">
                          Uploaded
                        </dt>
                        <dd className="flex items-center gap-1.5 text-cd-text">
                          <Calendar className="h-3.5 w-3.5 text-cd-text-muted" aria-hidden="true" />
                          {formatDate(evidence.createdAt)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-wide text-cd-text-muted">
                          File ID
                        </dt>
                        <dd className="truncate font-mono text-xs text-cd-text-muted">
                          {evidence.id}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 lg:flex-col lg:items-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setDeleteTarget({
                          id: evidence.id,
                          name: evidence.originalName,
                          complaintId: evidence.complaintId,
                        })
                      }
                      disabled={deleteMutation.isPending}
                      className="text-cd-text-muted hover:text-badge-danger-fg"
                      aria-label={`Delete ${evidence.originalName}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}

          {/* Pagination */}
          {evData && evData.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-cd-surface p-4 shadow-sm">
              <p className="text-sm text-cd-text-muted">
                Page {evData.page} of {evData.totalPages} · {evData.total} total
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setPage((p) => Math.min(p + 1, evData.totalPages))
                  }
                  disabled={page === evData.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delete confirmation */}
      <Dialog
      open={deleteTarget !== null}
      onOpenChange={(open) => {
        if (!open) setDeleteTarget(null)
      }}
      title="Delete evidence"
      description="This file will be removed from the record. This action cannot be undone."
      footer={
        <>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            loading={deleteMutation.isPending}
            onClick={handleDelete}
          >
            Delete
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">
        {deleteTarget ? `"${deleteTarget.name}" will be permanently deleted.` : ''}
      </p>
    </Dialog>
    </div>
  )
}

export default EvidenceList