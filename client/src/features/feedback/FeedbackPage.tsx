import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { MessageSquare, Plus, Send, Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { Button, Dialog, ErrorState, FormField, Select, Textarea } from '../../components'
import { useComplaints } from '../complaints/hooks'
import { useAuthStore } from '../../stores/auth'
import {
  useFeedbackList,
  useFeedbackByComplaint,
  useCreateFeedback,
  useReviewFeedback,
} from './hooks'
import type { Feedback, FeedbackType, FeedbackStatus } from './types'

const STATUS_COLOR: Record<FeedbackStatus, string> = {
  OPEN: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  UNDER_REVIEW: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  RESOLVED: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  REJECTED: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
}

export const FeedbackPage: React.FC = () => {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [params] = useSearchParams()
  const complaintFilter = params.get('complaintId') || undefined

  const [showForm, setShowForm] = useState(false)
  const [complaintId, setComplaintId] = useState(complaintFilter || '')
  const [type, setType] = useState<FeedbackType>('CHALLENGE')
  const [reason, setReason] = useState('')
  const [description, setDescription] = useState('')
  const [formError, setFormError] = useState('')
  const [reviewingId, setReviewingId] = useState<string | null>(null)
  const [resolutionNotes, setResolutionNotes] = useState('')

  const { data: complaintsData } = useComplaints({ limit: 100 })
  const complaints = complaintsData?.complaints ?? []

  const listFilters = complaintFilter ? { complaintId: complaintFilter } : {}
  const { data: listData, isLoading, error } = useFeedbackList(listFilters)
  const { data: complaintFeedback } = useFeedbackByComplaint(complaintFilter || complaintId || '', {
    enabled: !!(complaintFilter || complaintId),
  })

  const createMut = useCreateFeedback()
  const reviewMut = useReviewFeedback()

  const feedbackItems: Feedback[] = complaintFilter
    ? (complaintFeedback ?? [])
    : (listData?.feedback ?? [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!complaintId) {
      setFormError('Complaint is required')
      return
    }
    try {
      await createMut.mutateAsync({
        complaintId,
        type,
        reason,
        description: description.trim() || undefined,
      })
      setShowForm(false)
      setReason('')
      setDescription('')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to submit feedback')
    }
  }

  const handleReview = async (id: string, status: 'RESOLVED' | 'REJECTED') => {
    try {
      await reviewMut.mutateAsync({ id, input: { status, resolutionNotes: resolutionNotes.trim() || null } })
      setReviewingId(null)
      setResolutionNotes('')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to review feedback')
    }
  }

  const isAuthority = user?.role === 'AUTHORITY' || user?.role === 'HIGHER_AUTHORITY'

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F6F5EC] via-[#F7EFE0] to-[#F3D8BE] dark:from-[#141C17] dark:via-[#1D2A21] dark:to-[#28362B] px-5 sm:px-8 pt-7 pb-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8EEDF] dark:bg-[#233228] px-3 py-1 text-xs font-bold text-[#143D2B] dark:text-[#B9D780]">
              <MessageSquare className="h-3.5 w-3.5" />
              {t('feedback.title', 'Feedback & Disputes')}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              {t('feedback.title', 'Feedback, Challenges & Disputes')}
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              {t('feedback.subtitle', 'File challenges, disputes or appeals against a complaint resolution.')}
            </p>
          </div>
          <div className="shrink-0">
            <Button variant="primary" onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4" />
              {t('feedback.fileNew', 'File Feedback')}
            </Button>
          </div>
        </div>
      </section>

      {formError && (
        <ErrorState title="Action failed" message={formError} action={<Button variant="secondary" size="sm" onClick={() => setFormError('')}>Dismiss</Button>} />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-cd-surface py-16 text-sm font-medium text-cd-text-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t('feedback.loading', 'Loading feedback...')}
        </div>
      ) : error ? (
        <ErrorState title="Could not load feedback" message={error.message} />
      ) : feedbackItems.length === 0 ? (
        <div className="rounded-2xl border border-border bg-cd-surface p-10 text-center text-sm text-cd-text-muted">
          {t('feedback.empty', 'No feedback filed yet.')}
        </div>
      ) : (
        <div className="space-y-3">
          {feedbackItems.map((f) => (
            <article key={f.id} className="rounded-2xl border border-border bg-cd-surface p-4 sm:p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_COLOR[f.status]}`}>
                      {f.status}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-cd-bg-secondary text-cd-text text-[11px] font-bold">
                      {f.type}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-cd-text">
                    {t('feedback.onComplaint', 'Complaint')}:{' '}
                    {typeof f.complaintId === 'string' ? f.complaintId : f.complaintId?._id || f.complaintId?.id}
                  </h3>
                  <p className="text-sm text-cd-text-muted leading-relaxed">{f.reason}</p>
                  {f.description && (
                    <p className="text-xs text-cd-text-muted/90 whitespace-pre-wrap">{f.description}</p>
                  )}
                  {f.resolutionNotes && (
                    <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                      <strong>Resolution:</strong> {f.resolutionNotes}
                    </p>
                  )}
                </div>
                {isAuthority && f.status === 'OPEN' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setReviewingId(f.id)}
                    >
                      Review
                    </Button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm} title={t('feedback.fileNew', 'File Feedback')}>
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Complaint" htmlFor="fb-complaint">
            <Select id="fb-complaint" value={complaintId} onChange={(e) => setComplaintId(e.target.value)} required>
              <option value="">Select a complaint</option>
              {complaints.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} — {c.description?.slice(0, 40)}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Type" htmlFor="fb-type">
            <Select id="fb-type" value={type} onChange={(e) => setType(e.target.value as FeedbackType)}>
              <option value="CHALLENGE">Challenge</option>
              <option value="DISPUTE">Dispute</option>
              <option value="APPEAL">Appeal</option>
            </Select>
          </FormField>
          <FormField label="Reason" htmlFor="fb-reason" hint="At least 10 characters.">
            <Textarea id="fb-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} required />
          </FormField>
          <FormField label="Description (optional)" htmlFor="fb-desc">
            <Textarea id="fb-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={createMut.isPending}>
              <Send className="h-4 w-4" />
              Submit
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Review dialog */}
      <Dialog open={!!reviewingId} onOpenChange={(o) => { if (!o) setReviewingId(null) }} title="Review Feedback">
        <div className="space-y-4">
          <FormField label="Resolution Notes" htmlFor="fb-res">
            <Textarea id="fb-res" rows={3} value={resolutionNotes} onChange={(e) => setResolutionNotes(e.target.value)} />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReviewingId(null)}>Cancel</Button>
            <Button variant="secondary" onClick={() => reviewingId && handleReview(reviewingId, 'REJECTED')} loading={reviewMut.isPending}>
              <XCircle className="h-4 w-4" /> Reject
            </Button>
            <Button variant="primary" onClick={() => reviewingId && handleReview(reviewingId, 'RESOLVED')} loading={reviewMut.isPending}>
              <CheckCircle2 className="h-4 w-4" /> Resolve
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}

export default FeedbackPage
