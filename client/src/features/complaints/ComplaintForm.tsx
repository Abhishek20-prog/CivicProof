import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ImagePlus, Plus, X } from 'lucide-react'
import {
  Button,
  ErrorState,
  FormField,
  Input,
  Select,
  Textarea,
} from '../../components'
import { useDepartments, useCategories, useCreateComplaint } from './hooks'
import type { ComplaintSeverity, ComplaintLocation } from './types'

export const ComplaintForm: React.FC = () => {
  const navigate = useNavigate()
  const { data: departments } = useDepartments()
  const { data: categories } = useCategories()
  const createMutation = useCreateComplaint()

  const [department, setDepartment] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState<ComplaintSeverity>('MEDIUM')
  const [address, setAddress] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [evidenceUrl, setEvidenceUrl] = useState('')
  const [evidenceUrls, setEvidenceUrls] = useState<string[]>([])
  const [errorMsg, setErrorMsg] = useState('')

  const handleAddEvidence = (e: React.FormEvent) => {
    e.preventDefault()
    if (evidenceUrl.trim()) {
      setEvidenceUrls((prev) => [...prev, evidenceUrl.trim()])
      setEvidenceUrl('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!department || !category || !description.trim()) {
      setErrorMsg('Please fill in all required fields (Department, Category, Description).')
      return
    }

    let location: ComplaintLocation | undefined = undefined
    if (latitude && longitude) {
      const lat = Number(latitude)
      const lon = Number(longitude)
      if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
        location = {
          type: 'Point',
          coordinates: [lon, lat],
          address: address.trim() || undefined,
        }
      }
    } else if (address.trim()) {
      // Default location coordinates if address provided without coords
      location = {
        type: 'Point',
        coordinates: [0, 0],
        address: address.trim(),
      }
    }

    try {
      const result = await createMutation.mutateAsync({
        department,
        category,
        description: description.trim(),
        severity,
        location,
        evidenceUrls,
      })
      navigate(`/complaints/${result.id}`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit complaint')
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cd-lime text-[#203C2B] dark:text-[#171F19]">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cd-deep-green dark:text-cd-lime">
              Citizen report
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">
              Submit Civic Complaint
            </h1>
            <p className="mt-1 text-sm text-cd-text-muted">
              Report infrastructure issues, sanitation problems, or civic grievances.
            </p>
          </div>
        </div>
        <Button variant="secondary" onClick={() => navigate('/complaints')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Complaints
        </Button>
      </div>

      {errorMsg && (
        <ErrorState
          title="Report not submitted"
          message={errorMsg}
          action={
            <Button variant="secondary" size="sm" onClick={() => setErrorMsg('')}>
              Dismiss
            </Button>
          }
        />
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-border bg-cd-surface p-5 shadow-sm sm:p-6"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Department" htmlFor="cf-department" required>
            <Select
              id="cf-department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="">Select Department</option>
              {departments?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Category" htmlFor="cf-category" required>
            <Select
              id="cf-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select Category</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Severity" htmlFor="cf-severity">
            <Select
              id="cf-severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </Select>
          </FormField>

          <FormField label="Location Address" htmlFor="cf-address">
            <Input
              id="cf-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 123 Main St, Sector 4"
            />
          </FormField>

          <FormField label="Latitude" htmlFor="cf-latitude">
            <Input
              id="cf-latitude"
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="e.g. 28.6139"
            />
          </FormField>

          <FormField label="Longitude" htmlFor="cf-longitude">
            <Input
              id="cf-longitude"
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="e.g. 77.2090"
            />
          </FormField>
        </div>

        <div className="mt-5">
          <FormField
            label="Description"
            htmlFor="cf-description"
            required
            hint={`${description.length}/2000 characters`}
          >
            <Textarea
              id="cf-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue in detail..."
              minLength={10}
              maxLength={2000}
            />
          </FormField>
        </div>

        <div className="mt-5">
          <p className="mb-1.5 text-sm font-medium text-foreground">
            Evidence Image URLs{' '}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </p>
          <form onSubmit={handleAddEvidence} className="flex flex-col gap-2 sm:flex-row">
            <Input
              type="url"
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              aria-label="Evidence image URL"
            />
            <Button
              type="submit"
              variant="outline"
              disabled={!evidenceUrl.trim()}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add URL
            </Button>
          </form>

          {evidenceUrls.length > 0 && (
            <ul className="mt-3 space-y-2">
              {evidenceUrls.map((url, idx) => (
                <li
                  key={`${url}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-cd-bg-secondary px-3 py-2"
                >
                  <span className="min-w-0 flex-1 truncate text-sm text-cd-text-muted">{url}</span>
                  <button
                    type="button"
                    onClick={() => setEvidenceUrls(evidenceUrls.filter((_, i) => i !== idx))}
                    className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-badge-danger-fg transition-colors hover:bg-badge-danger-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">Remove URL</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/complaints')}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={createMutation.isPending}>
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            {createMutation.isPending ? 'Submitting...' : 'Submit Complaint'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default ComplaintForm