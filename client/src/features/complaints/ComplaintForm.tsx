import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ImagePlus, Plus, Upload, X } from 'lucide-react'
import {
  Button,
  ErrorState,
  FormField,
  Input,
  Select,
  Textarea,
} from '../../components'
import { useDepartments, useCategories, useCreateComplaint } from './hooks'
import { evidenceApi } from '../evidence/api'
import type { ComplaintSeverity, ComplaintLocation } from './types'
import { LocationPicker } from '../../components/common/location-picker/LocationPicker'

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
  const [showPicker, setShowPicker] = useState(false)
  const [evidenceUrl, setEvidenceUrl] = useState('')
  const [evidenceUrls, setEvidenceUrls] = useState<string[]>([])
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleAddEvidence = () => {
    if (evidenceUrl.trim()) {
      setEvidenceUrls((prev) => [...prev, evidenceUrl.trim()])
      setEvidenceUrl('')
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    setErrorMsg('')
    setUploadingPhoto(true)
    try {
      for (const file of files) {
        const uploaded = await evidenceApi.uploadFileToCloudinary(file)
        setEvidenceUrls((prev) => [...prev, uploaded.secureUrl])
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload photo to Cloudinary')
    } finally {
      setUploadingPhoto(false)
      e.target.value = ''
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
      // Require real coordinates; do not send an invalid (0,0) point
      setErrorMsg('Please select the exact location on the map to continue.')
      return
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
        className="rounded-3xl border border-cd-border bg-cd-surface p-5 shadow-sm sm:p-6 dark:bg-cd-surface dark:border-cd-border"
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

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Location</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPicker((v) => !v)}
              >
                {showPicker ? 'Hide map' : 'Pick on map'}
              </Button>
            </div>
            {address && (
              <p className="text-xs text-muted-foreground mb-2 truncate">
                {address} {latitude && longitude ? `(${latitude}, ${longitude})` : ''}
              </p>
            )}
            {showPicker && (
              <LocationPicker
                initialLocation={
                  latitude && longitude
                    ? { lat: Number(latitude), lng: Number(longitude), address }
                    : null
                }
                onConfirm={(val) => {
                  setLatitude(String(val.lat))
                  setLongitude(String(val.lng))
                  if (val.address) setAddress(val.address)
                  setShowPicker(false)
                }}
                onCancel={() => setShowPicker(false)}
              />
            )}
          </div>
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
            Evidence Photos / URLs{' '}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#143D2B] hover:bg-[#1B523A] dark:bg-[#8DBB3F] dark:text-[#141C17] px-4 py-2.5 text-xs font-bold text-white transition shrink-0">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf"
                multiple
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="sr-only"
              />
            </label>
            <Input
              type="url"
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              placeholder="Or paste https://example.com/image.jpg"
              aria-label="Evidence image URL"
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleAddEvidence}
              disabled={!evidenceUrl.trim()}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add URL
            </Button>
          </div>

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