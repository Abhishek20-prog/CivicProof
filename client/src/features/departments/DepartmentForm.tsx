import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  useDepartments,
  useCategories,
  useCreateDepartment,
  useUpdateDepartment,
} from './hooks'
import {
  Button,
  ErrorState,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  useToast,
} from '../../components'

export const DepartmentForm: React.FC = () => {
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const { id } = useParams<{ id?: string }>()
  const isEdit = Boolean(id)

  const { data: departments } = useDepartments({ page: 1, limit: 100 })
  const { data: categories } = useCategories()
  const createMutation = useCreateDepartment()
  const updateMutation = useUpdateDepartment()

  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  // Pre-fill form when editing
  useEffect(() => {
    if (!isEdit || !id) return
    const dept = departments?.departments.find((d) => d.id === id)
    if (dept) {
      setName(dept.name)
      setCode(dept.code)
      setDescription(dept.description || '')
      setCategory(dept.category || '')
      setIsActive(dept.isActive)
    }
  }, [departments, id, isEdit])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!name || !code) {
      setErrorMsg('Please fill in all required fields (Name, Code).')
      return
    }

    setLoading(true)
    try {
      if (isEdit && id) {
        await updateMutation.mutateAsync({
          id,
          input: {
            name,
            code,
            description: description.trim() || undefined,
            category: category.trim() || undefined,
            isActive,
          },
        })
        pushToast('Department updated successfully', 'success')
        navigate('/departments')
      } else {
        await createMutation.mutateAsync({
          name,
          code,
          description: description.trim() || undefined,
          category: category.trim() || undefined,
          isActive,
        })
        pushToast('Department created successfully', 'success')
        navigate('/departments')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save department')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">
            {isEdit ? 'Edit Department' : 'Add Department'}
          </h1>
          <p className="mt-1 text-sm text-cd-text-muted">
            {isEdit
              ? 'Update the department details below.'
              : 'Create a new civic infrastructure department.'}
          </p>
        </div>
        <Link
          to="/departments"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-4 py-2 text-sm font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors"
        >
          ← Back to Departments
        </Link>
      </div>

      {errorMsg && (
        <ErrorState title="Save failed" message={errorMsg} />
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-cd-surface p-6 shadow-sm space-y-6">
        <FormField label="Department Name *" htmlFor="dept-name" required>
          <Input
            id="dept-name"
            type="text"
            placeholder="e.g. Public Works Department"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <FormField label="Department Code *" htmlFor="dept-code" required hint="Uppercase alphanumeric code used to identify the department.">
            <Input
              id="dept-code"
              type="text"
              placeholder="e.g. PWD"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </FormField>

          <FormField label="Category" htmlFor="dept-category">
            <Select
              id="dept-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select a category</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label="Description" htmlFor="dept-description" hint="Brief description of the department's responsibilities...">
          <Textarea
            id="dept-description"
            rows={3}
            placeholder="Brief description of the department's responsibilities..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>

        <FormField label="Is Active" htmlFor="dept-is-active">
          <Checkbox
            id="dept-is-active"
            label="Is Active"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            description="Whether this department is currently active and can receive assignments."
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button
            variant="outline"
            type="button"
            onClick={() => navigate('/departments')}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
          >
            {loading ? 'Saving...' : isEdit ? 'Update Department' : 'Create Department'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default DepartmentForm
