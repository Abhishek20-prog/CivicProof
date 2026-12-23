import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  useWorkOrders,
  useCreateWorkOrder,
  useUpdateWorkOrder,
} from './hooks'
import type { WorkOrderStatus } from './types'
import {
  Button,
  ErrorState,
  FormField,
  Input,
  Select,
  Textarea,
  useToast,
} from '../../components'

export const WorkOrderForm: React.FC = () => {
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const { id } = useParams<{ id?: string }>()
  const isEdit = Boolean(id)

  const { data: workOrders } = useWorkOrders({ page: 1, limit: 100 })
  const createMutation = useCreateWorkOrder()
  const updateMutation = useUpdateWorkOrder()

  const [complaintId, setComplaintId] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<WorkOrderStatus>('PENDING')
  const [deadline, setDeadline] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [notes, setNotes] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  // Pre-fill form when editing
  useEffect(() => {
    if (!isEdit || !id) return
    const wo = workOrders?.workOrders.find((w) => w.id === id)
    if (wo) {
      setComplaintId(wo.complaintId)
      setAssignedTo(wo.assignedTo)
      setTitle(wo.title)
      setDescription(wo.description || '')
      setStatus(wo.status)
      setDeadline(wo.deadline)
      setDepartmentId(wo.departmentId || '')
      setNotes(wo.notes || '')
    }
  }, [workOrders, id, isEdit])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!complaintId) {
      setErrorMsg('Complaint ID is required.')
      return
    }
    if (!assignedTo) {
      setErrorMsg('Assigned To is required.')
      return
    }
    if (!title) {
      setErrorMsg('Title is required.')
      return
    }
    if (!deadline) {
      setErrorMsg('Deadline is required.')
      return
    }

    setLoading(true)
    try {
      if (isEdit && id) {
        await updateMutation.mutateAsync({
          id,
          input: {
            assignedTo,
            title,
            description: description.trim() || undefined,
            status,
            deadline,
            departmentId: departmentId || undefined,
            notes: notes.trim() || undefined,
          },
        })
        pushToast('Work order updated successfully', 'success')
        navigate('/work-orders')
      } else {
        await createMutation.mutateAsync({
          complaintId,
          assignedTo,
          title,
          description: description.trim() || undefined,
          status,
          deadline,
          departmentId: departmentId || undefined,
          notes: notes.trim() || undefined,
        })
        pushToast('Work order created successfully', 'success')
        navigate('/work-orders')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save work order')
    } finally {
      setLoading(false)
    }
  }

  const statusOptions: WorkOrderStatus[] = [
    'PENDING',
    'ASSIGNED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
    'OVERDUE',
  ]

  const statusLabels: Record<WorkOrderStatus, string> = {
    PENDING: 'Pending',
    ASSIGNED: 'Assigned',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    OVERDUE: 'Overdue',
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">
            {isEdit ? 'Edit Work Order' : 'Create Work Order'}
          </h1>
          <p className="mt-1 text-sm text-cd-text-muted">
            {isEdit
              ? 'Update the work order details below.'
              : 'Create a new work order for a complaint.'}
          </p>
        </div>
        <Link
          to="/work-orders"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-4 py-2 text-sm font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors"
        >
          ← Back to Work Orders
        </Link>
      </div>

      {errorMsg && (
        <ErrorState title="Save failed" message={errorMsg} />
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-cd-surface p-6 shadow-sm space-y-6">
        <FormField label="Complaint ID *" htmlFor="wo-complaint-id" required>
          <Input
            id="wo-complaint-id"
            type="text"
            placeholder="e.g. 64f1a2b3c4d5e6f7a8b9c0d1"
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Assigned To (User ID) *" htmlFor="wo-assigned-to" required>
          <Input
            id="wo-assigned-to"
            type="text"
            placeholder="e.g. 64f1a2b3c4d5e6f7a8b9c0d2"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Title *" htmlFor="wo-title" required>
          <Input
            id="wo-title"
            type="text"
            placeholder="e.g. Repair broken streetlight"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Description" htmlFor="wo-description" hint="Work order description...">
          <Textarea
            id="wo-description"
            rows={3}
            placeholder="Work order description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField label="Status" htmlFor="wo-status">
            <Select
              id="wo-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as WorkOrderStatus)}
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>{statusLabels[s]}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Deadline *" htmlFor="wo-deadline" required>
            <Input
              id="wo-deadline"
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />
          </FormField>
        </div>

        <FormField label="Department ID" htmlFor="wo-department-id" hint="e.g. dept-public-works">
          <Input
            id="wo-department-id"
            type="text"
            placeholder="e.g. dept-public-works"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
          />
        </FormField>

        <FormField label="Notes" htmlFor="wo-notes" hint="Work order notes...">
          <Textarea
            id="wo-notes"
            rows={3}
            placeholder="Work order notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button
            variant="outline"
            type="button"
            onClick={() => navigate('/work-orders')}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
          >
            {loading ? 'Saving...' : isEdit ? 'Update Work Order' : 'Create Work Order'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default WorkOrderForm
