import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ClipboardList, Plus, Send, Loader2, BarChart3 } from 'lucide-react'
import { Button, Dialog, ErrorState, FormField, Select, Textarea, Input } from '../../components'
import { useAuthStore } from '../../stores/auth'
import { useSurveyList, useSurvey, useCreateSurvey, useUpdateSurvey, useRespondSurvey, useSurveyResults } from './hooks'
import type { Survey, SurveyStatus } from './types'
import type { CreateSurveyInput, RespondSurveyInput } from './api'

const STATUS_COLOR: Record<SurveyStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  OPEN: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  CLOSED: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  EXPIRED: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
}

export const SurveysPage: React.FC = () => {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const isAuthority = user?.role === 'AUTHORITY' || user?.role === 'HIGHER_AUTHORITY'

  const [statusFilter, setStatusFilter] = useState<SurveyStatus | ''>('')
  const [showCreate, setShowCreate] = useState(false)
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [respondingId, setRespondingId] = useState<string | null>(null)
  const [responseVal, setResponseVal] = useState<RespondSurveyInput['response']>('SATISFIED')
  const [comment, setComment] = useState('')
  const [formError, setFormError] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [complaintId, setComplaintId] = useState('')
  const [locality, setLocality] = useState('Delhi NCR')
  const [minResponses, setMinResponses] = useState(1)

  const filters = statusFilter ? { status: statusFilter as SurveyStatus } : {}
  const { data: listData, isLoading, error } = useSurveyList(filters)
  const surveys: Survey[] = listData?.surveys ?? []

  const createMut = useCreateSurvey()
  const updateMut = useUpdateSurvey()
  const respondMut = useRespondSurvey()

  const viewingSurvey = useSurvey(viewingId || '', { enabled: !!viewingId })
  const viewingResults = useSurveyResults(viewingId || '', { enabled: !!viewingId })

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!title.trim() || !complaintId.trim()) {
      setFormError('Title and complaint ID are required')
      return
    }
    try {
      const input: CreateSurveyInput = {
        complaintId: complaintId.trim(),
        title: title.trim(),
        description: description.trim() || undefined,
        locality: locality.trim() || 'Delhi NCR',
        minResponses,
      }
      await createMut.mutateAsync(input)
      setShowCreate(false)
      setTitle('')
      setDescription('')
      setComplaintId('')
      setLocality('Delhi NCR')
      setMinResponses(1)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create survey')
    }
  }

  const handleOpen = async (id: string) => {
    try {
      await updateMut.mutateAsync({ id, input: { status: 'OPEN' } })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to open survey')
    }
  }

  const handleClose = async (id: string) => {
    try {
      await updateMut.mutateAsync({ id, input: { status: 'CLOSED' } })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to close survey')
    }
  }

  const handleRespond = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!respondingId) return
    setFormError('')
    try {
      const input: RespondSurveyInput = { response: responseVal, comment: comment.trim() || undefined }
      await respondMut.mutateAsync({ id: respondingId, input })
      setRespondingId(null)
      setComment('')
      setResponseVal('SATISFIED')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to submit response')
    }
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F6F5EC] via-[#F7EFE0] to-[#F3D8BE] dark:from-[#141C17] dark:via-[#1D2A21] dark:to-[#28362B] px-5 sm:px-8 pt-7 pb-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8EEDF] dark:bg-[#233228] px-3 py-1 text-xs font-bold text-[#143D2B] dark:text-[#B9D780]">
              <ClipboardList className="h-3.5 w-3.5" />
              {t('surveys.title', 'Surveys')}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              {t('surveys.title', 'Surveys')}
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              {t('surveys.subtitle', 'Collect feedback on complaint resolutions from involved parties.')}
            </p>
          </div>
          {isAuthority && (
            <div className="shrink-0">
              <Button variant="primary" onClick={() => setShowCreate(true)}>
                <Plus className="h-4 w-4" />
                New Survey
              </Button>
            </div>
          )}
        </div>
      </section>

      {formError && (
        <ErrorState title="Action failed" message={formError} action={<Button variant="secondary" size="sm" onClick={() => setFormError('')}>Dismiss</Button>} />
      )}

      <div className="flex items-center gap-3">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as SurveyStatus | '')}>
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="OPEN">Open</option>
          <option value="CLOSED">Closed</option>
          <option value="EXPIRED">Expired</option>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-border bg-cd-surface py-16 text-sm font-medium text-cd-text-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading surveys...
        </div>
      ) : error ? (
        <ErrorState title="Could not load surveys" message={error.message} />
      ) : surveys.length === 0 ? (
        <div className="rounded-2xl border border-border bg-cd-surface p-10 text-center text-sm text-cd-text-muted">
          No surveys yet.
        </div>
      ) : (
        <div className="space-y-3">
          {surveys.map((s) => (
            <article key={s._id || s.id} className="rounded-2xl border border-border bg-cd-surface p-4 sm:p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_COLOR[s.status]}`}>
                      {s.status}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-cd-bg-secondary text-cd-text text-[11px] font-bold">
                      {s.locality}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-cd-text">{s.title}</h3>
                  {s.description && <p className="text-sm text-cd-text-muted leading-relaxed">{s.description}</p>}
                  <p className="text-xs text-cd-text-muted/90">Complaint: {s.complaint} · min responses: {s.minResponses}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                  <Button variant="secondary" size="sm" onClick={() => setViewingId(s._id || s.id || '')}>
                    <BarChart3 className="h-4 w-4" /> Results
                  </Button>
                  {s.status === 'OPEN' && (
                    <Button variant="primary" size="sm" onClick={() => setRespondingId(s._id || s.id || '')}>
                      Respond
                    </Button>
                  )}
                  {isAuthority && s.status === 'DRAFT' && (
                    <Button variant="secondary" size="sm" onClick={() => handleOpen(s._id || s.id || '')}>
                      Open
                    </Button>
                  )}
                  {isAuthority && s.status === 'OPEN' && (
                    <Button variant="secondary" size="sm" onClick={() => handleClose(s._id || s.id || '')}>
                      Close
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={showCreate} onOpenChange={setShowCreate} title="New Survey">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Complaint ID" htmlFor="sv-complaint">
            <Input id="sv-complaint" value={complaintId} onChange={(e) => setComplaintId(e.target.value)} required />
          </FormField>
          <FormField label="Title" htmlFor="sv-title">
            <Input id="sv-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </FormField>
          <FormField label="Description (optional)" htmlFor="sv-desc">
            <Textarea id="sv-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
          <FormField label="Locality" htmlFor="sv-locality">
            <Input id="sv-locality" value={locality} onChange={(e) => setLocality(e.target.value)} />
          </FormField>
          <FormField label="Min Responses" htmlFor="sv-min">
            <Input id="sv-min" type="number" min={1} value={minResponses} onChange={(e) => setMinResponses(Number(e.target.value) || 1)} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={createMut.isPending}>
              <Send className="h-4 w-4" /> Create
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={!!respondingId} onOpenChange={(o) => { if (!o) setRespondingId(null) }} title="Respond to Survey">
        <form onSubmit={handleRespond} className="space-y-4">
          <FormField label="Your response" htmlFor="sv-response">
            <Select id="sv-response" value={responseVal} onChange={(e) => setResponseVal(e.target.value as RespondSurveyInput['response'])}>
              <option value="SATISFIED">Satisfied</option>
              <option value="PARTIALLY_SATISFIED">Partially Satisfied</option>
              <option value="NOT_SATISFIED">Not Satisfied</option>
            </Select>
          </FormField>
          <FormField label="Comment (optional)" htmlFor="sv-comment">
            <Textarea id="sv-comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setRespondingId(null)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={respondMut.isPending}>
              <Send className="h-4 w-4" /> Submit
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog open={!!viewingId} onOpenChange={(o) => { if (!o) setViewingId(null) }} title="Survey Results">
        <div className="space-y-3">
          {viewingResults.isLoading ? (
            <div className="flex items-center justify-center gap-3 py-8 text-sm text-cd-text-muted">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading...
            </div>
          ) : viewingResults.data ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Total responses</span><span className="font-bold">{viewingResults.data.totalResponses}</span></div>
              <div className="flex justify-between"><span>Min responses</span><span className="font-bold">{viewingResults.data.minResponses}</span></div>
              <div className="flex justify-between"><span>Valid</span><span className="font-bold">{viewingResults.data.isValid ? 'Yes' : 'No'}</span></div>
              <div className="flex justify-between"><span>Satisfied</span><span className="font-bold">{viewingResults.data.satisfied}</span></div>
              <div className="flex justify-between"><span>Partially satisfied</span><span className="font-bold">{viewingResults.data.partiallySatisfied}</span></div>
              <div className="flex justify-between"><span>Not satisfied</span><span className="font-bold">{viewingResults.data.notSatisfied}</span></div>
              <div className="flex justify-between"><span>Satisfaction score</span><span className="font-bold">{viewingResults.data.satisfactionScore}%</span></div>
            </div>
          ) : (
            <p className="text-sm text-cd-text-muted">No results.</p>
          )}
          {viewingSurvey.data && (
            <p className="text-xs text-cd-text-muted/80 pt-2">Status: {viewingSurvey.data.status}</p>
          )}
          <div className="flex justify-end pt-2">
            <Button variant="secondary" onClick={() => setViewingId(null)}>Close</Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}

export default SurveysPage