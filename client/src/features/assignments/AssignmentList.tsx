import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Users, Clock, CheckCircle2, ShieldAlert, Plus } from 'lucide-react'
import {
  useAssignments,
  useDeleteAssignment,
} from './hooks'
import type { AssignmentStatus } from './types'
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

export const AssignmentList: React.FC = () => {
  const { t } = useTranslation(['assignments', 'common'])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<AssignmentStatus | undefined>(undefined)
  const [page, setPage] = useState<number>(1)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const { pushToast } = useToast()

  const { data: assignData, isLoading: loadingAssigns, error: assignError } =
    useAssignments({
      assignedTo: search.trim() || undefined,
      status,
      page,
      limit: 10,
    })

  const deleteAssignmentMutation = useDeleteAssignment()

  const handleDeleteAssignment = async () => {
    if (!deleteTarget) return
    try {
      await deleteAssignmentMutation.mutateAsync(deleteTarget)
      pushToast(t('common:deleteSuccess', 'Assignment deleted successfully'), 'success')
      setDeleteTarget(null)
    } catch (err: any) {
      pushToast(err.message || t('common:deleteFailed', 'Failed to delete assignment'), 'error')
    }
  }

  const statusLabels: Record<AssignmentStatus, string> = {
    PENDING: t('pending', 'Pending'),
    ASSIGNED: t('assigned', 'Assigned'),
    IN_PROGRESS: t('inProgress', 'In Progress'),
    COMPLETED: t('completed', 'Completed'),
    REASSIGNED: t('reassigned', 'Reassigned'),
    CANCELLED: t('cancelled', 'Cancelled'),
  }

  const badgeVariants: Record<AssignmentStatus, 'submitted' | 'in-progress' | 'awaiting' | 'resolved' | 'rejected' | 'neutral' | 'info' | 'warning' | 'destructive' | 'secondary' | 'outline'> = {
    PENDING: 'awaiting',
    ASSIGNED: 'info',
    IN_PROGRESS: 'in-progress',
    COMPLETED: 'resolved',
    REASSIGNED: 'secondary',
    CANCELLED: 'rejected',
  }

  if (loadingAssigns) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <LoadingState label={t('common:loading', 'Loading...')} />
      </div>
    )
  }

  if (assignError) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState title={t('errorLoadingTitle', 'Error loading assignments')} message={assignError.message} />
      </div>
    )
  }

  const assignments = assignData?.assignments ?? []
  const totalAssignments = assignData?.total ?? assignments.length
  const activeAssignments = assignments.filter((a) => a.status === 'IN_PROGRESS' || a.status === 'ASSIGNED').length
  const completedAssignments = assignments.filter((a) => a.status === 'COMPLETED').length
  const pendingAssignments = assignments.filter((a) => a.status === 'PENDING' || a.status === 'REASSIGNED').length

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
              <Users className="h-3.5 w-3.5" />
              Field Coordination
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              {t('title', 'Assignments')}
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              Track complaint assignments to field workers and teams.
            </p>
          </div>
          <div className="shrink-0 relative z-20">
            <Link to="/assignments/new" className="cp-btn-primary">
              <Plus className="h-4 w-4" />
              {t('create', 'Create Assignment')}
            </Link>
          </div>
        </div>
      </section>

      {/* Four Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#143D2B] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{totalAssignments}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Total Assignments</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#E5A93C] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{activeAssignments}</div>
            <div className="text-xs font-semibold text-cd-text-muted">In Progress / Assigned</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#1E5E3E] text-white flex items-center justify-center shrink-0 shadow-sm">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{completedAssignments}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Completed</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#D25A34] text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{pendingAssignments}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Pending / Reassigned</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="cp-card p-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <FormField label={t('searchAssignee', 'Search by Assignee')} htmlFor="assign-search">
          <div className="relative">
            <Input
              id="assign-search"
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

        <FormField label={t('common:status', 'Status')} htmlFor="assign-status">
          <Select
            id="assign-status"
            value={status || ''}
            onChange={(e) => {
              setStatus((e.target.value as AssignmentStatus) || undefined)
              setPage(1)
            }}
          >
            <option value="">{t('allStatuses', 'All Statuses')}</option>
            {Object.entries(statusLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </Select>
        </FormField>

        <div className="flex items-end"></div>
        <div className="flex items-end"></div>
      </div>

      {/* Assignments List */}
      {assignments.length === 0 ? (
        <EmptyState
          title={t('noAssignmentsTitle', 'No assignments found')}
          description={t('noAssignmentsDesc', 'Try adjusting your filters or create a new assignment.')}
          action={
            (search || status !== undefined) && (
              <Button variant="secondary" onClick={() => { setSearch(''); setStatus(undefined); }}>
                {t('clearFilters', 'Clear filters')}
              </Button>
            )
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-cd-surface shadow-sm overflow-hidden">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>{t('complaintId', 'Complaint ID')}</TableHeaderCell>
                <TableHeaderCell>{t('assignedTo', 'Assigned To')}</TableHeaderCell>
                <TableHeaderCell>{t('department', 'Department')}</TableHeaderCell>
                <TableHeaderCell>{t('common:status', 'Status')}</TableHeaderCell>
                <TableHeaderCell className="text-right">{t('common:actions', 'Actions')}</TableHeaderCell>
              </TableRow>
            </TableHead>
            <tbody>
              {assignments.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium text-cd-text">
                    <div className="text-sm font-medium text-cd-text">{a.complaintId}</div>
                  </TableCell>
                  <TableCell className="text-cd-text">{a.assignedTo}</TableCell>
                  <TableCell className="text-cd-text-muted truncate max-w-[150px]">
                    {a.departmentId || '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={badgeVariants[a.status]}>
                      {statusLabels[a.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      to={`/assignments/${a.id}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-3 py-1.5 text-xs font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors mr-2"
                    >
                      {t('common:view', 'View')}
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(a.id)}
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
          {assignData && assignData.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 text-sm text-cd-text-muted">
              <span>
                Page {assignData.page} of {assignData.totalPages} ({assignData.total} total)
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1}>
                  {t('previous', 'Previous')}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(p + 1, assignData.totalPages))} disabled={page === assignData.totalPages}>
                  {t('next', 'Next')}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={t('deleteTitle', 'Delete Assignment')}
        description={t('deleteDesc', 'Are you sure you want to delete this assignment? This action cannot be undone.')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              {t('common:cancel', 'Cancel')}
            </Button>
            <Button variant="destructive" onClick={handleDeleteAssignment} loading={deleteAssignmentMutation.isPending}>
              {t('common:delete', 'Delete')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          {t('deleteWarning', 'Deleting this assignment will remove it from the system. Related complaints may be affected.')}
        </p>
      </Dialog>
    </div>
  )
}

export default AssignmentList
