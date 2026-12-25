import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Trash2, Building2, CheckCircle2, FolderKanban, ShieldAlert, Plus } from 'lucide-react'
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
import {
  useDepartments,
  useCategories,
  useDeleteDepartment,
  useDeleteCategory,
} from './hooks'

export const DepartmentList: React.FC = () => {
  const { t } = useTranslation(['departments', 'common'])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string | undefined>(undefined)
  const [isActive, setIsActive] = useState<boolean | undefined>(undefined)
  const [page, setPage] = useState<number>(1)
  const [deleteDeptTarget, setDeleteDeptTarget] = useState<string | null>(null)
  const [deleteCatTarget, setDeleteCatTarget] = useState<string | null>(null)

  const { pushToast } = useToast()

  const { data: deptData, isLoading: loadingDepts, error: deptError } =
    useDepartments({
      search: search.trim() || undefined,
      category,
      isActive,
      page,
      limit: 10,
    })

  const { data: catData, isLoading: loadingCats } = useCategories()

  const deleteDepartmentMutation = useDeleteDepartment()
  const deleteCategoryMutation = useDeleteCategory()

  const handleDeleteDepartment = async () => {
    if (!deleteDeptTarget) return
    try {
      await deleteDepartmentMutation.mutateAsync(deleteDeptTarget)
      pushToast('Department deleted successfully', 'success')
      setDeleteDeptTarget(null)
    } catch (err: any) {
      pushToast(err.message || 'Failed to delete department', 'error')
    }
  }

  const handleDeleteCategory = async () => {
    if (!deleteCatTarget) return
    try {
      await deleteCategoryMutation.mutateAsync(deleteCatTarget)
      pushToast('Category deleted successfully', 'success')
      setDeleteCatTarget(null)
    } catch (err: any) {
      pushToast(err.message || 'Failed to delete category', 'error')
    }
  }

  if (loadingDepts || loadingCats) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <LoadingState label="Loading departments..." />
      </div>
    )
  }

  if (deptError) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState title="Error loading departments" message={deptError.message} />
      </div>
    )
  }

  const departments = deptData?.departments ?? []
  const totalDepts = deptData?.total ?? departments.length
  const activeDepts = departments.filter((d) => d.isActive).length
  const inactiveDepts = departments.filter((d) => !d.isActive).length
  const totalCats = catData?.length ?? 0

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
              <Building2 className="h-3.5 w-3.5" />
              Department Directory
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
              {t('title', 'Departments')}
            </h1>
            <p className="text-sm sm:text-base text-cd-text-muted font-medium leading-relaxed">
              Civic infrastructure departments and their categories.
            </p>
          </div>
          <div className="shrink-0 relative z-20">
            <Link to="/departments/new" className="cp-btn-primary">
              <Plus className="h-4 w-4" />
              {t('addDepartment', 'Add Department')}
            </Link>
          </div>
        </div>
      </section>

      {/* Four Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#143D2B] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{totalDepts}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Total Departments</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#1E5E3E] text-white flex items-center justify-center shrink-0 shadow-sm">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{activeDepts}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Active</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#D25A34] text-white flex items-center justify-center shrink-0 shadow-sm">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{inactiveDepts}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Inactive</div>
          </div>
        </div>
        <div className="cp-card p-4 sm:p-5 flex items-center gap-3.5 hover:shadow-md hover:-translate-y-0.5">
          <div className="w-11 h-11 rounded-full bg-[#E5A93C] text-white flex items-center justify-center shrink-0 shadow-sm">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">{totalCats}</div>
            <div className="text-xs font-semibold text-cd-text-muted">Categories</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="cp-card p-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <FormField label={t('common:search', 'Search')} htmlFor="dept-search">
          <div className="relative">
            <Input
              id="dept-search"
              placeholder="Search department name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="pl-8"
            />
          </div>
        </FormField>

        <FormField label={t('category', 'Category')} htmlFor="dept-category">
          <Select
            id="dept-category"
            value={category || ''}
            onChange={(e) => {
              setCategory(e.target.value || undefined)
              setPage(1)
            }}
          >
            <option value="">All Categories</option>
            {catData?.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </FormField>

        <FormField label={t('common:status', 'Status')} htmlFor="dept-status">
          <Select
            id="dept-status"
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

      {/* Departments List */}
      {departments.length === 0 ? (
        <EmptyState
          title="No departments found"
          description="Try adjusting your filters or add a new department."
          action={
            (search || category !== undefined || isActive !== undefined) && (
              <Button variant="secondary" onClick={() => { setSearch(''); setCategory(undefined); setIsActive(undefined); }}>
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
                <TableHeaderCell>{t('name', 'Name')}</TableHeaderCell>
                <TableHeaderCell>{t('code', 'Code')}</TableHeaderCell>
                <TableHeaderCell>{t('category', 'Category')}</TableHeaderCell>
                <TableHeaderCell>{t('common:status', 'Status')}</TableHeaderCell>
                <TableHeaderCell className="text-right">{t('common:actions', 'Actions')}</TableHeaderCell>
              </TableRow>
            </TableHead>
            <tbody>
              {departments.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium text-cd-text">
                    <div className="text-sm font-medium text-cd-text">{d.name}</div>
                    {d.description && (
                      <div className="text-xs text-cd-text-muted truncate max-w-[300px]">{d.description}</div>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-cd-text-muted">{d.code}</TableCell>
                  <TableCell className="text-cd-text-muted">{d.category || '—'}</TableCell>
                  <TableCell>
                    <Badge variant={d.isActive ? 'resolved' : 'neutral'}>
                      {d.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      to={`/departments/${d.id}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-3 py-1.5 text-xs font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors mr-2"
                    >
                      {t('common:view', 'View')}
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteDeptTarget(d.id)}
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
          {deptData && deptData.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-4 text-sm text-cd-text-muted">
              <span>
                Page {deptData.page} of {deptData.totalPages} · {deptData.total} total
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(p + 1, deptData.totalPages))} disabled={page === deptData.totalPages}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Categories Section */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-cd-text mb-4">{t('categories', 'Categories')}</h2>
        {!catData || catData.length === 0 ? (
          <EmptyState
            title="No categories found"
            description="Categories will appear here once departments are created."
          />
        ) : (
          <div className="rounded-2xl border border-border bg-cd-surface shadow-sm overflow-hidden">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>{t('name', 'Name')}</TableHeaderCell>
                  <TableHeaderCell>Slug</TableHeaderCell>
                  <TableHeaderCell>{t('common:status', 'Status')}</TableHeaderCell>
                  <TableHeaderCell className="text-right">{t('common:actions', 'Actions')}</TableHeaderCell>
                </TableRow>
              </TableHead>
              <tbody>
                {catData.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium text-cd-text">
                      <div className="text-sm font-medium text-cd-text">{c.name}</div>
                      {c.description && (
                        <div className="text-xs text-cd-text-muted truncate max-w-[300px]">{c.description}</div>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-cd-text-muted">{c.slug}</TableCell>
                    <TableCell>
                      <Badge variant={c.isActive ? 'resolved' : 'neutral'}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteCatTarget(c.id)}
                        className="text-badge-danger-fg hover:text-badge-danger-fg hover:bg-badge-danger-bg"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </div>

      <Dialog
        open={!!deleteDeptTarget}
        onOpenChange={(open) => !open && setDeleteDeptTarget(null)}
        title="Delete Department"
        description={`Are you sure you want to delete this department? This action cannot be undone.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteDeptTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteDepartment} loading={deleteDepartmentMutation.isPending}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Deleting this department will remove it from the system. Complaints assigned to this department may be affected.
        </p>
      </Dialog>

      <Dialog
        open={!!deleteCatTarget}
        onOpenChange={(open) => !open && setDeleteCatTarget(null)}
        title="Delete Category"
        description={`Are you sure you want to delete this category? This action cannot be undone.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteCatTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteCategory} loading={deleteCategoryMutation.isPending}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Deleting this category removes the category grouping. Departments in this category will remain intact.
        </p>
      </Dialog>
    </div>
  )
}

export default DepartmentList
