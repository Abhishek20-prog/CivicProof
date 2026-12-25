import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Clock, CheckCircle2, AlertTriangle, Plus } from 'lucide-react'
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
  const totalOrders = woData?.total ?? workOrders.length
  const inProgressOrders = workOrders.filter((w) => w.status === 'IN_PROGRESS' || w.status === 'ASSIGNED').length
  const completedOrders = workOrders.filter((w) => w.status === 'COMPLETED').length
  const overdueOrPending = workOrders.filter((w) => w.status === 'OVERDUE' || w.status === 'PENDING').length

  return (
    <div className="space-y-6 py-4">
      {/* Dashboard-Aligned Hero Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F6F5EC] via-[#F7EFE0] to-[#F3D8BE] dark:from-[#141C17] dark:via-[#1D2A21] dark:to-[#28362B] px-5 sm:px-8 pt-7 pb-8 min-h-[190px] flex items-center">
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
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8EEDF] dark:bg-[#233228] px-3 py-1 text-xs font-bold text-[#143D2B] dark:text-[#B9D780]">
              <ClipboardList className="h-3.5 w-3.5" />
              Supervisor Operations
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              Work Orders
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              Track work orders tied to complaints and field assignments.
            </p>
          </div>
          <div className="shrink-0 relative z-20">
            <Link to="/work-orders/new" className="cp-btn-primary">
              <Plus className="h-4 w-4" />
              Create Work Order
            </Link>
          </div>
        </div>
      </section>

      {/* Four Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#143D2B] text-white flex items-center justify-center shrink-0 shadow-sm">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{totalOrders}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Total Work Orders</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#E5A93C] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{inProgressOrders}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Active / Assigned</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#1E5E3E] text-white flex items-center justify-center shrink-0 shadow-sm">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{completedOrders}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Completed</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#D25A34] text-white flex items-center justify-center shrink-0 shadow-sm">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{overdueOrPending}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Pending / Overdue</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="cp-card p-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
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
