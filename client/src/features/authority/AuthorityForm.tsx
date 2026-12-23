import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  useAuthorities,
  useCreateAuthority,
  useUpdateAuthority,
} from './hooks'
import { useDepartments } from '../departments/hooks'

import {
  Button,
  Checkbox,
  ErrorState,
  FormField,
  Input,
  useToast,
} from '../../components'

export const AuthorityForm: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id?: string }>()
  const isEdit = Boolean(id)

  const { data: authorities } = useAuthorities({ page: 1, limit: 100 })
  const { data: departments } = useDepartments({ page: 1, limit: 100 })
  const createMutation = useCreateAuthority()
  const updateMutation = useUpdateAuthority()
  const { pushToast } = useToast()

  const [userId, setUserId] = useState('')
  const [departmentIds, setDepartmentIds] = useState<string[]>([])
  const [isActive, setIsActive] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  // Pre-fill form when editing
  useEffect(() => {
    if (!isEdit || !id) return
    const auth = authorities?.authorities.find((a) => a.id === id)
    if (auth) {
      setUserId(auth.userId)
      setDepartmentIds(auth.departments)
      setIsActive(auth.isActive)
    }
  }, [authorities, id, isEdit])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!userId) {
      setErrorMsg('User ID is required.')
      return
    }
    if (departmentIds.length === 0) {
      setErrorMsg('At least one department is required.')
      return
    }

    setLoading(true)
    try {
      if (isEdit && id) {
        await updateMutation.mutateAsync({
          id,
          input: {
            departmentIds,
            isActive,
          },
        })
        pushToast('Authority updated successfully', 'success')
        navigate('/authority')
      } else {
        await createMutation.mutateAsync({
          userId,
          departmentIds,
          isActive,
        })
        pushToast('Authority created successfully', 'success')
        navigate('/authority')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save authority assignment')
    } finally {
      setLoading(false)
    }
  }

  const toggleDepartment = (departmentId: string) => {
    setDepartmentIds((prev) =>
      prev.includes(departmentId)
        ? prev.filter((d) => d !== departmentId)
        : [...prev, departmentId],
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">
            {isEdit ? 'Edit Authority' : 'Add Authority'}
          </h1>
          <p className="mt-1 text-sm text-cd-text-muted">
            Assign a user authority over one or more departments.
          </p>
        </div>
        <Link
          to="/authority"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-cd-surface px-4 py-2 text-sm font-semibold text-cd-text shadow-sm hover:bg-cd-bg-secondary transition-colors"
        >
          ← Back to Authority Assignments
        </Link>
      </div>

      {errorMsg && (
        <ErrorState title="Save failed" message={errorMsg} />
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-cd-surface p-6 shadow-sm space-y-6">
        <FormField label="User ID *" htmlFor="auth-user-id" required>
          <Input
            id="auth-user-id"
            type="text"
            placeholder="e.g. 64f1a2b3c4d5e6f7a8b9c0d1"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Departments *" htmlFor="auth-departments" required hint="Select one or more departments this user has authority over.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(departments?.departments ?? []).map((d) => (
              <Checkbox
                key={d.id}
                id={`dept-${d.id}`}
                label={d.name}
                description={`(${d.code})`}
                checked={departmentIds.includes(d.id)}
                onChange={() => toggleDepartment(d.id)}
              />
            ))}
          </div>
        </FormField>

        <div className="flex items-center gap-3">
          <Checkbox
            id="auth-is-active"
            label="Is Active"
            checked={isActive}
            onChange={() => setIsActive(!isActive)}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button
            variant="outline"
            type="button"
            onClick={() => navigate('/authority')}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
          >
            {loading ? 'Saving...' : isEdit ? 'Update Authority' : 'Create Authority'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default AuthorityForm
