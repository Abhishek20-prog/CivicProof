import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  useAssignments,
  useCreateAssignment,
  useUpdateAssignment,
} from './hooks'
import type { AssignmentStatus } from './types'
import {
  Button,
  ErrorState,
  FormField,
  Input,
  Select,
  Textarea,
  useToast,
} from '../../components'

export const AssignmentForm: React.FC = () => {
  const { t } = useTranslation(['assignments', 'common'])
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const { id } = useParams<{ id?: string }>()
  const isEdit = Boolean(id)

  const { data: assignments } = useAssignments({ page: 1, limit: 100 })
  const createMutation = useCreateAssignment()
  const updateMutation = useUpdateAssignment()

  const [complaintId, setComplaintId] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [status, setStatus] = useState<AssignmentStatus>('PENDING')
  const [departmentId, setDepartmentId] = useState('')
  const [notes, setNotes] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  // Pre-fill form when editing
  useEffect(() => {
    if (!isEdit || !id) return
    const assignment = assignments?.assignments.find((a) => a.id === id)
    if (assignment) {
      setComplaintId(assignment.complaintId)
      setAssignedTo(assignment.assignedTo)
      setStatus(assignment.status)
      setDepartmentId(assignment.departmentId || '')
      setNotes(assignment.notes || '')
    }
  }, [assignments, id, isEdit])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!complaintId) {
      setErrorMsg(t('complaintIdRequired', 'Complaint ID is required.'))
      return
    }
    if (!assignedTo) {
      setErrorMsg(t('assignedToRequired', 'Assigned To is required.'))
      return
    }

    setLoading(true)
    try {
      if (isEdit && id) {
        await updateMutation.mutateAsync({
          id,
          input: {
            status,
            notes: notes.trim() || undefined,
            assignedTo,
            departmentId: departmentId || undefined,
          },
        })
        pushToast(t('updateSuccess', 'Assignment updated successfully'), 'success')
        navigate('/assignments')
      } else {
        await createMutation.mutateAsync({
          complaintId,
          assignedTo,
          status,
          notes: notes.trim() || undefined,
          departmentId: departmentId || undefined,
        })
        pushToast(t('createSuccess', 'Assignment created successfully'), 'success')
        navigate('/assignments')
      }
    } catch (err: any) {
      setErrorMsg(err.message || t('saveFailed', 'Failed to save assignment'))
    } finally {
      setLoading(false)
    }
  }

  const statusOptions: AssignmentStatus[] = [
    'PENDING',
    'ASSIGNED',
    'IN_PROGRESS',
    'COMPLETED',
    'REASSIGNED',
    'CANCELLED',
  ]

  const statusLabels: Record<AssignmentStatus, string> = {
    PENDING: t('pending', 'Pending'),
    ASSIGNED: t('assigned', 'Assigned'),
    IN_PROGRESS: t('inProgress', 'In Progress'),
    COMPLETED: t('completed', 'Completed'),
    REASSIGNED: t('reassigned', 'Reassigned'),
    CANCELLED: t('cancelled', 'Cancelled'),
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">
            {isEdit ? t('editAssignment', 'Edit Assignment') : t('createAssignment', 'Create Assignment')}
          </h1>
          <p className="mt-1 text-sm text-cd-text-muted">
            {isEdit ? t('editAssignmentDesc', 'Update the assignment details below.') : t('createAssignmentDesc', 'Create a new assignment for a complaint.')}
          </p>
        </div>
        <Link
          to="/assignments"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-4 py-2 text-sm font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors"
        >
          ← {t('backToAssignments', 'Back to Assignments')}
        </Link>
      </div>

      {errorMsg && (
        <ErrorState title={t('saveFailedTitle', 'Save failed')} message={errorMsg} />
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-cd-surface p-6 shadow-sm space-y-6">
        <FormField label={t('complaintId', 'Complaint ID') + ' *'} htmlFor="assign-complaint-id" required>
          <Input
            id="assign-complaint-id"
            type="text"
            placeholder="e.g. 64f1a2b3c4d5e6f7a8b9c0d1"
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
            required
          />
        </FormField>

        <FormField label={t('assignedToUser', 'Assigned To (User ID)') + ' *'} htmlFor="assign-assigned-to" required>
          <Input
            id="assign-assigned-to"
            type="text"
            placeholder="e.g. 64f1a2b3c4d5e6f7a8b9c0d2"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            required
          />
        </FormField>

        <FormField label={t('common:status', 'Status')} htmlFor="assign-status">
          <Select
            id="assign-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as AssignmentStatus)}
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>{statusLabels[s]}</option>
            ))}
          </Select>
        </FormField>

        <FormField label={t('departmentId', 'Department ID')} htmlFor="assign-department-id" hint={t('departmentHint', 'e.g. dept-public-works')}>
          <Input
            id="assign-department-id"
            type="text"
            placeholder="e.g. dept-public-works"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
          />
        </FormField>

        <FormField label={t('common:notes', 'Notes')} htmlFor="assign-notes" hint={t('notesHint', 'Assignment notes...')}>
          <Textarea
            id="assign-notes"
            rows={3}
            placeholder="Assignment notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button
            variant="outline"
            type="button"
            onClick={() => navigate('/assignments')}
            disabled={loading}
          >
            {t('common:cancel', 'Cancel')}
          </Button>
          <Button
            type="submit"
            disabled={loading}
          >
            {loading ? t('common:saving', 'Saving...') : isEdit ? t('updateAssignment', 'Update Assignment') : t('createAssignment', 'Create Assignment')}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default AssignmentForm
