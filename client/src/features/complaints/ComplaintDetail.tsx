import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  FileText,
  MapPin,
  RotateCcw,
  Save,
  Send,
  Tag,
  User,
} from 'lucide-react'
import {
  Badge,
  Button,
  Dialog,
  ErrorState,
  FormField,
  Input,
  Select,
  Textarea,
} from '../../components'
import { useComplaint, useUpdateComplaint, useMarkAsDuplicate } from './hooks'
import type { ComplaintStatus, ComplaintSeverity } from './types'

const STATUS_VARIANT: Record<ComplaintStatus, BadgeVariant> = {
  PENDING: 'submitted',
  ACKNOWLEDGED: 'submitted',
  ASSIGNED: 'in-progress',
  IN_PROGRESS: 'in-progress',
  RESOLVED: 'resolved',
  CLOSED: 'resolved',
  REJECTED: 'rejected',
}

const SEVERITY_VARIANT: Record<ComplaintSeverity, BadgeVariant> = {
  LOW: 'neutral',
  MEDIUM: 'neutral',
  HIGH: 'warning',
  CRITICAL: 'destructive',
}

type BadgeVariant = Parameters<typeof Badge>[0]['variant']

const STATUS_LABEL: Record<ComplaintStatus, string> = {
  PENDING: 'Pending',
  ACKNOWLEDGED: 'Acknowledged',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
  CLOSED: 'Closed',
}

const SEVERITY_LABEL: Record<ComplaintSeverity, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
}

const formatDate = (value?: string | null): string => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

export const ComplaintDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { data: complaint, isLoading, error } = useComplaint(id || '')
  const updateMutation = useUpdateComplaint()
  const duplicateMutation = useMarkAsDuplicate()

  const [isEditing, setIsEditing] = useState(false)
  const [status, setStatus] = useState<ComplaintStatus>('PENDING')
  const [severity, setSeverity] = useState<ComplaintSeverity>('MEDIUM')
  const [resolutionNotes, setResolutionNotes] = useState('')
  const [duplicateId, setDuplicateId] = useState('')
  const [showDuplicateModal, setShowDuplicateModal] = useState(false)
  const [actionError, setActionError] = useState('')

  React.useEffect(() => {
    if (complaint) {
      setStatus(complaint.status)
      setSeverity(complaint.severity)
      setResolutionNotes(complaint.resolutionNotes || '')
    }
  }, [complaint])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    setActionError('')
    try {
      await updateMutation.mutateAsync({
        id,
        input: {
          status,
          severity,
          resolutionNotes: resolutionNotes.trim() || undefined,
        },
      })
      setIsEditing(false)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update complaint')
    }
  }

  const handleMarkDuplicate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || !duplicateId.trim()) return
    setActionError('')
    try {
      await duplicateMutation.mutateAsync({
        id,
        originalComplaintId: duplicateId.trim(),
      })
      setShowDuplicateModal(false)
      setDuplicateId('')
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to mark as duplicate')
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-cd-surface py-16 text-sm font-medium text-cd-text-muted">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-cd-sage border-t-transparent" aria-hidden="true" />
          Loading complaint details…
        </div>
      </div>
    )
  }

  if (error || !complaint) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState
          title="Complaint could not be loaded"
          message={error?.message || 'The complaint you are looking for does not exist or is no longer available.'}
          action={<Button variant="secondary" onClick={() => window.location.href = '/complaints'}>Back to Complaints</Button>}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/complaints"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-cd-text-muted transition-colors hover:text-cd-deep-green dark:hover:text-cd-lime"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Complaints
        </Link>
        <Button
          variant="secondary"
          onClick={() => setIsEditing((prev) => !prev)}
        >
          {isEditing ? <Save className="h-4 w-4" aria-hidden="true" /> : <FileText className="h-4 w-4" aria-hidden="true" />}
          {isEditing ? 'Cancel Edit' : 'Admin Actions'}
        </Button>
      </div>

      {actionError && (
        <ErrorState
          title="Action not completed"
          message={actionError}
          action={<Button variant="secondary" size="sm" onClick={() => setActionError('')}>Dismiss</Button>}
        />
      )}

      <div className="overflow-hidden rounded-3xl border border-border bg-cd-surface shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border p-5 sm:p-6 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant={STATUS_VARIANT[complaint.status]}>
                <span className="font-mono text-[11px]">{complaint.status}</span>
              </Badge>
              <Badge variant={SEVERITY_VARIANT[complaint.severity]}>
                {SEVERITY_LABEL[complaint.severity]} Severity
              </Badge>
              {complaint.duplicateOf && <Badge variant="warning">Marked as Duplicate</Badge>}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">
              Complaint #{complaint.id}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-cd-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4" aria-hidden="true" />
                {complaint.citizenName || 'Anonymous'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Send className="h-4 w-4" aria-hidden="true" />
                Submitted {formatDate(complaint.createdAt)}
              </span>
            </div>
          </div>
          <div className="shrink-0 rounded-2xl border border-border bg-cd-bg-secondary px-4 py-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-cd-text-muted">Current state</p>
            <p className="mt-1 font-medium text-cd-text">
              {complaint.resolvedAt ? `Resolved ${formatDate(complaint.resolvedAt)}` : `Status: ${STATUS_LABEL[complaint.status]}`}
            </p>
          </div>
        </div>

        {/* Edit Form for Admin */}
        {isEditing && (
          <form
            onSubmit={handleUpdate}
            className="space-y-4 border-b border-border bg-cd-bg-secondary p-5 sm:p-6"
          >
            <div>
              <h3 className="text-sm font-semibold text-cd-text">Update Complaint Status &amp; Resolution</h3>
              <p className="mt-0.5 text-xs text-cd-text-muted">
                Changing the workflow status or recording resolution notes does not alter the evidence screening status of uploaded files.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Status" htmlFor="cd-status">
                <Select
                  id="cd-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                >
                  {(Object.keys(STATUS_LABEL) as ComplaintStatus[]).map((key) => (
                    <option key={key} value={key}>
                      {STATUS_LABEL[key]}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Severity" htmlFor="cd-severity">
                <Select
                  id="cd-severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
                >
                  {(Object.keys(SEVERITY_LABEL) as ComplaintSeverity[]).map((key) => (
                    <option key={key} value={key}>
                      {SEVERITY_LABEL[key]}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
            <FormField label="Resolution Notes" htmlFor="cd-notes" hint="Internal notes visible to the responsible department.">
              <Textarea
                id="cd-notes"
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Add resolution details..."
              />
            </FormField>
            <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowDuplicateModal(true)}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Mark as Duplicate of Another Complaint
              </Button>
              <Button type="submit" variant="primary" loading={updateMutation.isPending}>
                <Save className="h-4 w-4" aria-hidden="true" />
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        )}

        {/* Duplicate Modal */}
        <Dialog
          open={showDuplicateModal}
          onOpenChange={setShowDuplicateModal}
          title="Mark as Duplicate"
          description="Point this complaint at the original report it duplicates."
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowDuplicateModal(false)}>
                Cancel
              </Button>
              <Button
                variant="warning"
                onClick={handleMarkDuplicate}
                loading={duplicateMutation.isPending}
                disabled={!duplicateId.trim()}
              >
                Confirm Duplicate
              </Button>
            </>
          }
        >
          <FormField label="Original Complaint ID" htmlFor="cd-duplicate" hint="Enter the complaint ID that already covers this issue.">
            <Input
              id="cd-duplicate"
              type="text"
              value={duplicateId}
              onChange={(e) => setDuplicateId(e.target.value)}
              placeholder="Enter Original Complaint ID"
            />
          </FormField>
        </Dialog>

        {/* Details Grid */}
        <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cd-text-muted">
                <FileText className="h-4 w-4" aria-hidden="true" />
                Description
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-cd-text">{complaint.description}</p>
            </div>

            {complaint.location && (
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cd-text-muted">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  Location
                </h3>
                <p className="mt-1.5 text-sm text-cd-text">
                  {complaint.location.address || 'Coordinates provided'} (
                  {complaint.location.coordinates[1]}, {complaint.location.coordinates[0]})
                </p>
              </div>
            )}

            {complaint.duplicateOf && (
              <div className="rounded-2xl border border-badge-warn-bg bg-badge-warn-bg/60 p-4">
                <p className="text-xs font-semibold text-badge-warn-fg">Marked as Duplicate</p>
                <p className="mt-0.5 text-xs text-badge-warn-fg/90">
                  Original Complaint ID: {complaint.duplicateOf}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-cd-bg-secondary p-4">
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cd-text-muted">
                <Tag className="h-4 w-4" aria-hidden="true" />
                Department
              </h3>
              <p className="mt-1 text-sm font-medium text-cd-text">
                {typeof complaint.department === 'string'
                  ? complaint.department
                  : complaint.department?.name
                    ? `${complaint.department.name}${complaint.department.code ? ` (${complaint.department.code})` : ''}`
                    : complaint.department?._id || complaint.department?.id || 'N/A'}
              </p>
            </div>
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cd-text-muted">
                <Tag className="h-4 w-4" aria-hidden="true" />
                Category
              </h3>
              <p className="mt-1 text-sm font-medium text-cd-text">
                {typeof complaint.category === 'string'
                  ? complaint.category
                  : complaint.category?.name || complaint.category?._id || complaint.category?.id || 'N/A'}
              </p>
            </div>
            {complaint.resolutionNotes && (
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cd-text-muted">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Resolution Notes
                </h3>
                <p className="mt-1 whitespace-pre-wrap text-sm text-cd-text">{complaint.resolutionNotes}</p>
                <p className="mt-1 text-xs text-cd-text-muted">
                  Resolved at: {formatDate(complaint.resolvedAt)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Evidence URLs */}
        {complaint.evidenceUrls && complaint.evidenceUrls.length > 0 && (
          <div className="border-t border-border p-5 sm:p-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-cd-text-muted">
              Evidence Images
            </h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {complaint.evidenceUrls.map((url, idx) => (
                <a
                  key={`${url}-${idx}`}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="group block overflow-hidden rounded-xl border border-border bg-cd-bg-secondary hover:border-cd-sage"
                >
                  <img
                    src={url}
                    alt={`Evidence ${idx + 1}`}
                    className="h-32 w-full object-cover transition-opacity group-hover:opacity-90"
                  />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ComplaintDetail