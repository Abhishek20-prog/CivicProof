import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FileUp, Upload, CheckCircle2 } from 'lucide-react'
import {
  Button,
  ErrorState,
  FormField,
  Input,
  Select,
} from '../../components'
import { useUploadEvidence } from './hooks'
import { evidenceApi } from './api'
import { LocationPicker } from '../../components/common/location-picker/LocationPicker'

const MIME_OPTIONS = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'application/pdf',
]

export const EvidenceForm: React.FC = () => {
  const navigate = useNavigate()
  const uploadMutation = useUploadEvidence()

  const [complaintId, setComplaintId] = useState('')
  const [originalName, setOriginalName] = useState('')
  const [fileSize, setFileSize] = useState('')
  const [mimeType, setMimeType] = useState('image/jpeg')
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState('')
  const [secureUrl, setSecureUrl] = useState('')
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [uploadingFile, setUploadingFile] = useState(false)
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [showPicker, setShowPicker] = useState(false)
  const [locLat, setLocLat] = useState('')
  const [locLng, setLocLng] = useState('')
  const [locAddress, setLocAddress] = useState('')
  const locSource = 'MANUAL' as const

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setErrorMsg('')
    setUploadingFile(true)
    try {
      const result = await evidenceApi.uploadFileToCloudinary(file)
      setOriginalName(result.originalName)
      setFileSize(String(result.fileSize))
      setMimeType(MIME_OPTIONS.includes(result.mimeType) ? result.mimeType : 'image/jpeg')
      setCloudinaryPublicId(result.publicId)
      setSecureUrl(result.secureUrl)
      setWidth(result.width ? String(result.width) : '')
      setHeight(result.height ? String(result.height) : '')
      if (result.mimeType.startsWith('image/')) {
        setUploadedPreviewUrl(result.secureUrl)
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload file to Cloudinary')
    } finally {
      setUploadingFile(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!complaintId.trim()) {
      setErrorMsg('Complaint ID is required.')
      return
    }
    if (!originalName.trim()) {
      setErrorMsg('Original file name is required.')
      return
    }
    if (!cloudinaryPublicId.trim()) {
      setErrorMsg('Cloudinary public ID is required.')
      return
    }
    if (!secureUrl.trim()) {
      setErrorMsg('Secure URL is required.')
      return
    }

    try {
      await uploadMutation.mutateAsync({
        complaintId: complaintId.trim(),
        originalName: originalName.trim(),
        fileSize: Number(fileSize) || 0,
        mimeType,
        cloudinaryPublicId: cloudinaryPublicId.trim(),
        secureUrl: secureUrl.trim(),
        width: width ? Number(width) : undefined,
        height: height ? Number(height) : undefined,
        location:
          locLat && locLng
            ? {
                type: 'Point',
                coordinates: [Number(locLng), Number(locLat)],
                address: locAddress.trim() || undefined,
              }
            : undefined,
        locationSource: locLat && locLng ? locSource : undefined,
        locationAccuracy: undefined,
        locationAddress: locAddress.trim() || undefined,
        locationCapturedAt: locLat && locLng ? new Date().toISOString() : undefined,
      })
      navigate('/evidence')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload evidence')
    }
  }

  const handleCancel = () => navigate('/evidence')

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cd-lime text-[#203C2B] dark:text-[#171F19]">
            <FileUp className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cd-deep-green dark:text-cd-lime">
              Evidence record
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-cd-text sm:text-3xl">
              Upload Evidence
            </h1>
            <p className="mt-1 text-sm text-cd-text-muted">
              Add a file that accompanies a complaint. Files are recorded with their
              privacy-screening status.
            </p>
          </div>
        </div>
        <Button variant="secondary" onClick={handleCancel}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Evidence
        </Button>
      </div>

      {errorMsg && (
        <ErrorState
          title="Upload failed"
          message={errorMsg}
          action={<Button variant="secondary" size="sm" onClick={handleCancel}>Back to Evidence</Button>}
        />
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#E3E6D8] dark:border-cd-border bg-cd-surface p-5 shadow-sm sm:p-6 space-y-5"
      >
        {/* Direct Cloudinary File Picker */}
        <div className="rounded-2xl border-2 border-dashed border-[#CBD4C0] dark:border-cd-border bg-[#F6F5EC] dark:bg-cd-bg-secondary/60 p-5 text-center space-y-2.5">
          <div className="mx-auto w-10 h-10 rounded-full bg-[#E8EEDF] dark:bg-cd-elevated flex items-center justify-center text-[#143D2B] dark:text-cd-lime">
            <Upload className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-cd-text">
              {uploadingFile ? 'Uploading to Cloudinary...' : 'Upload Photo or Evidence File'}
            </p>
            <p className="text-xs text-cd-text-muted">
              Supports JPG, PNG, WebP, MP4, and PDF. Metadata fields below fill automatically.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#143D2B] hover:bg-[#1B523A] dark:bg-[#8DBB3F] dark:text-[#141C17] px-4 py-2 text-xs font-bold text-white transition">
            <span>{uploadingFile ? 'Uploading...' : 'Choose File'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf"
              onChange={handleFileChange}
              disabled={uploadingFile}
              className="sr-only"
            />
          </label>
          {uploadedPreviewUrl && (
            <div className="pt-2 flex flex-col items-center gap-1.5">
              <img
                src={uploadedPreviewUrl}
                alt="Uploaded evidence preview"
                className="max-h-36 rounded-xl border border-[#E3E6D8] object-contain"
              />
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E5E3E] dark:text-cd-lime">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Uploaded to Cloudinary
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Complaint ID" htmlFor="ef-complaint" required>
            <Input
              id="ef-complaint"
              type="text"
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              placeholder="e.g. CMP-0001"
              autoComplete="off"
            />
          </FormField>

          <FormField label="Original File Name" htmlFor="ef-name" required>
            <Input
              id="ef-name"
              type="text"
              value={originalName}
              onChange={(e) => setOriginalName(e.target.value)}
              placeholder="e.g. broken-streetlight.jpg"
              autoComplete="off"
            />
          </FormField>

          <FormField label="File Size (bytes)" htmlFor="ef-size" hint="Optional — the size of the file in bytes.">
            <Input
              id="ef-size"
              type="number"
              min={0}
              value={fileSize}
              onChange={(e) => setFileSize(e.target.value)}
              placeholder="e.g. 245760"
            />
          </FormField>

          <FormField label="MIME Type" htmlFor="ef-mime">
            <Select
              id="ef-mime"
              value={mimeType}
              onChange={(e) => setMimeType(e.target.value)}
            >
              {MIME_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Cloudinary Public ID" htmlFor="ef-public-id" required>
            <Input
              id="ef-public-id"
              type="text"
              value={cloudinaryPublicId}
              onChange={(e) => setCloudinaryPublicId(e.target.value)}
              placeholder="e.g. civicproof/evidence/abc123"
              autoComplete="off"
            />
          </FormField>

          <FormField label="Secure URL" htmlFor="ef-url" required>
            <Input
              id="ef-url"
              type="url"
              value={secureUrl}
              onChange={(e) => setSecureUrl(e.target.value)}
              placeholder="https://res.cloudinary.com/..."
            />
          </FormField>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Width (px)" htmlFor="ef-width" hint="Optional — image width in pixels.">
            <Input
              id="ef-width"
              type="number"
              min={0}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              placeholder="e.g. 1920"
            />
          </FormField>
          <FormField label="Height (px)" htmlFor="ef-height" hint="Optional — image height in pixels.">
            <Input
              id="ef-height"
              type="number"
              min={0}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="e.g. 1080"
            />
          </FormField>
        </div>

        <div className="rounded-2xl border border-[#E3E6D8] dark:border-cd-border bg-[#F6F5EC] dark:bg-cd-bg-secondary/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-cd-text">
              Evidence location (optional)
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowPicker((v) => !v)}
            >
              {showPicker ? 'Hide map' : 'Pick on map'}
            </Button>
          </div>
          <p className="text-xs text-cd-text-muted">
            Records where this evidence was captured. Location metadata does not prove
            the photo/video was taken at that place.
          </p>
          {locAddress && (
            <p className="text-xs text-muted-foreground truncate">
              {locAddress} {locLat && locLng ? `(${locLat}, ${locLng})` : ''}
            </p>
          )}
          {showPicker && (
            <LocationPicker
              initialLocation={
                locLat && locLng
                  ? { lat: Number(locLat), lng: Number(locLng), address: locAddress }
                  : null
              }
              onConfirm={(val) => {
                setLocLat(String(val.lat))
                setLocLng(String(val.lng))
                if (val.address) setLocAddress(val.address)
                setShowPicker(false)
              }}
              onCancel={() => setShowPicker(false)}
            />
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button variant="secondary" type="button" onClick={handleCancel} disabled={uploadMutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={uploadMutation.isPending}
          >
            <FileUp className="h-4 w-4" aria-hidden="true" />
            {uploadMutation.isPending ? 'Uploading...' : 'Upload Evidence'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default EvidenceForm