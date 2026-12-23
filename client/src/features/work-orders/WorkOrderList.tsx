import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useWorkOrders,
  useDeleteWorkOrder,
} from './hooks'
import type { WorkOrderStatus } from './types'
import {
  Badge,
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  FormField,
  Input,
  LoadingState,
  Select,
  Table,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableCell,
  useToast,
} from '../../components'
import { Trash2 } from 'lucide-react'

export const WorkOrderList: React.FC = () => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<WorkOrderStatus | undefined>(undefined)
  const [page, setPage] = useState<number>(1)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const { pushToast } = useToast()

  const { data: woData, isLoading: loadingWo, error: woError } =
    useWorkOrders({
      assignedTo: search.trim() || undefined,
      status,
      page,
      limit: 10,
    })

  const deleteWorkOrderMutation = useDeleteWorkOrder()

  const handleDeleteWorkOrder = async () => {
    if (!deleteTarget) return
    try {
      await deleteWorkOrderMutation.mutateAsync(deleteTarget)
      pushToast('Work order deleted successfully', 'success')
      setDeleteTarget(null)
    } catch (err: any) {
      pushToast(err.message || 'Failed to delete work order', 'error')
    }
  }

  const statusLabels: Record<WorkOrderStatus, string> = {
    PENDING: 'Pending',
    ASSIGNED: 'Assigned',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    OVERDUE: 'Overdue',
  }

  const badgeVariants: Record<WorkOrderStatus, 'submitted' | 'in-progress' | 'awaiting' | 'resolved' | 'rejected' | 'neutral' | 'info' | 'warning' | 'destructive' | 'secondary' | 'outline'> = {
    PENDING: 'awaiting',
    ASSIGNED: 'info',
    IN_PROGRESS: 'in-progress',
    COMPLETED: 'resolved',
    CANCELLED: 'rejected',
    OVERDUE: 'destructive',
  }

  if (loadingWo) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <LoadingState label="Loading work orders..." />
      </div>
    )
  }

  if (woError) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState title="Error loading work orders" message={woError.message} />
      </div>
    )
  }

  const workOrders = woData?.workOrders ?? []

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">
            Work Orders
          </h1>
          <p className="mt-1 text-sm text-cd-text-muted">
            Track work orders tied to complaints and field assignments.
          </p>
        </div>
        <Link
          to="/work-orders/new"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-4 py-2 text-sm font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors"
        >
          Create Work Order
        </Link>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-cd-surface p-4 shadow-sm sm:grid-cols-4">
        <FormField label="Search by Assignee" htmlFor="wo-search">
          <div className="relative">
            <Input
              id="wo-search"
              placeholder="Search assigned user ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="pl-8"
            />
          </div>
        </FormField>

        <FormField label="Status" htmlFor="wo-status">
          <Select
            id="wo-status"
            value={status || ''}
            onChange={(e) => {
              setStatus((e.target.value as WorkOrderStatus) || undefined)
              setPage(1)
            }}
          >
            <option value="">All Statuses</option>
            {Object.entries(statusLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </Select>
        </FormField>

        <div className="flex items-end"></div>
        <div className="flex items-end"></div>
      </div>

      {/* Work Orders List */}
      {workOrders.length === 0 ? (
        <EmptyState
          title="No work orders found"
          description="Try adjusting your filters or create a new work order."
          action={
            (search || status !== undefined) && (
              <Button variant="secondary" onClick={() => { setSearch(''); setStatus(undefined); }}>
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-cd-surface shadow-sm overflow-hidden">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Title</TableHeaderCell>
                <TableHeaderCell>Complaint ID</TableHeaderCell>
                <TableHeaderCell>Assigned To</TableHeaderCell>
                <TableHeaderCell>Deadline</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="text-right">Actions</TableHeaderCell>
              </TableRow>
            </TableHead>
            <tbody>
              {workOrders.map((wo) => (
                <TableRow key={wo.id}>
                  <TableCell className="font-medium text-cd-text">
                    <div className="text-sm font-medium text-cd-text">{wo.title}</div>
                  </TableCell>
                  <TableCell className="font-mono text-cd-text-muted">{wo.complaintId}</TableCell>
                  <TableCell className="text-cd-text">{wo.assignedTo}</TableCell>
                  <TableCell className="text-cd-text-muted">
                    {wo.deadline ? new Date(wo.deadline).toLocaleDateString() : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={badgeVariants[wo.status]}>
                      {statusLabels[wo.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      to={`/work-orders/${wo.id}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-3 py-1.5 text-xs font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors mr-2"
                    >
                      View
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(wo.id)}
                      className="text-badge-danger-fg hover:text-badge-danger-fg hover:bg-badge-danger-bg"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>

          {/* Pagination */}
          {woData && woData.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 text-sm text-cd-text-muted">
              <span>
                Page {woData.page} of {woData.totalPages} · {woData.total} total
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(p + 1, woData.totalPages))} disabled={page === woData.totalPages}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Work Order"
        description="Are you sure you want to delete this work order? This action cannot be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteWorkOrder} loading={deleteWorkOrderMutation.isPending}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Deleting this work order will remove it from the system. Related complaints and assignments may be affected.
        </p>
      </Dialog>
    </div>
  )
}

export default WorkOrderList
