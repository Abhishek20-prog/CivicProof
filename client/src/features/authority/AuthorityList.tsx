import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Search, Plus, Trash2, Building, CheckCircle2, ShieldAlert, Building2 } from 'lucide-react'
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
  const totalAuth = authData?.total ?? authorities.length
  const activeAuth = authorities.filter((a) => a.isActive).length
  const inactiveAuth = authorities.filter((a) => !a.isActive).length
  const deptLinks = authorities.reduce((acc, a) => acc + (a.departments?.length ?? 0), 0)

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
              <Building className="h-3.5 w-3.5" />
              Authority Governance
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              Authority Assignments
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              Manage which users have authority over which civic departments.
            </p>
          </div>
          <div className="shrink-0 relative z-20">
            <Link to="/authority/new" className="cp-btn-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Authority
            </Link>
          </div>
        </div>
      </section>

      {/* Four Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#143D2B] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Building className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{totalAuth}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Total Authorities</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#1E5E3E] text-white flex items-center justify-center shrink-0 shadow-sm">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{activeAuth}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Active</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#D25A34] text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{inactiveAuth}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Inactive</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#E5A93C] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{deptLinks}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Department Links</div>
          </div>
        </div>
      </div>

      <div className="cp-card p-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[2fr,1fr,auto]">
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
