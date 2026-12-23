import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Search, Plus, Trash2 } from 'lucide-react'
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
import { useAuthorities, useDeleteAuthority } from './hooks'

export const AuthorityList: React.FC = () => {
  const [search, setSearch] = useState('')
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined)
  const [page, setPage] = useState<number>(1)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; userId: string } | null>(null)

  const { pushToast } = useToast()
  const deleteAuthorityMutation = useDeleteAuthority()

  const { data: authData, isLoading: loadingAuths, error: authError } =
    useAuthorities({
      userId: search.trim() || undefined,
      isActive,
      page,
      limit: 10,
    })

  const handleDeleteAuthority = async () => {
    if (!deleteTarget) return
    try {
      await deleteAuthorityMutation.mutateAsync(deleteTarget.id)
      pushToast('Authority assignment deleted successfully', 'success')
      setDeleteTarget(null)
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to delete authority assignment', 'error')
    }
  }

  if (loadingAuths) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6">
        <LoadingState label="Loading authority assignments..." />
      </div>
    )
  }

  if (authError) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6">
        <ErrorState title="Error loading assignments" message={authError.message} />
      </div>
    )
  }

  const authorities = authData?.authorities ?? []

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">Authority Assignments</h1>
          <p className="mt-1 text-sm text-cd-text-muted">
            Manage which users have authority over which departments.
          </p>
        </div>
        <Link
          to="/authority/new"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-4 py-2 text-sm font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Authority
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-cd-surface p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[2fr,1fr,auto]">
        <FormField label="Search by User ID" htmlFor="auth-search">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cd-text-muted pointer-events-none" aria-hidden="true" />
            <Input
              id="auth-search"
              placeholder="Search user ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="pl-9"
            />
          </div>
        </FormField>

        <FormField label="Status" htmlFor="auth-status">
          <Select
            id="auth-status"
            value={isActive === undefined ? '' : String(isActive)}
            onChange={(e) => {
              const val = e.target.value
              setIsActive(val === '' ? undefined : val === 'true')
              setPage(1)
            }}
          >
            <option value="">All Statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Select>
        </FormField>
      </div>

      {authorities.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" aria-hidden="true" />}
          title="No authority assignments found"
          description="Try adjusting your filters or add a new assignment."
          action={
            (search || isActive !== undefined) && (
              <Button variant="secondary" onClick={() => { setSearch(''); setIsActive(undefined); }}>
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <div className="rounded-2xl border border-border bg-cd-surface shadow-sm">
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>User ID</TableHeaderCell>
                <TableHeaderCell>Departments</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="text-right">Actions</TableHeaderCell>
              </TableRow>
            </TableHead>
            <tbody>
              {authorities.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium text-cd-text">{a.userId}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-cd-text-muted">
                    {a.departments.join(', ') || '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={a.isActive ? 'resolved' : 'neutral'}>
                      {a.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      to={`/authority/${a.id}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-3 py-1.5 text-xs font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors mr-2"
                    >
                      View
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget({ id: a.id, userId: a.userId })}
                      className="text-badge-danger-fg hover:text-badge-danger-fg hover:bg-badge-danger-bg"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>

          {authData && authData.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 text-sm text-cd-text-muted">
              <span>
                Page {authData.page} of {authData.totalPages} · {authData.total} total
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(p - 1, 1))} disabled={page === 1}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(p + 1, authData.totalPages))} disabled={page === authData.totalPages}>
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
        title="Delete Authority Assignment"
        description={`Are you sure you want to delete the authority assignment for user ${deleteTarget?.userId}? This action cannot be undone.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteAuthority} loading={deleteAuthorityMutation.isPending}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Deleting this assignment removes the user's authority over their assigned departments. Existing complaints assigned to this authority will remain intact.
        </p>
      </Dialog>
    </div>
  )
}

export default AuthorityList
