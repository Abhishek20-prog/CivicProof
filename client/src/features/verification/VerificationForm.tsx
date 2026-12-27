import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload } from 'lucide-react'
import {
  Button,
  ErrorState,
  FormField,
  Input,
} from '../../components'
import { verificationApi, type UpsertApplicationInput, type VerificationDocumentItem } from '../../lib/apiClient'

interface VerificationFormProps {
  requestedRole: 'SUPERVISOR' | 'AUTHORITY'
}

export const VerificationForm: React.FC<VerificationFormProps> = ({ requestedRole }) => {
  const navigate = useNavigate()
  const [errorMsg, setErrorMsg] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [personalInfo, setPersonalInfo] = useState({
    fullLegalName: '',
    professionalEmail: '',
    contactNumber: '',
  })

  const [employmentInfo, setEmploymentInfo] = useState({
    departmentName: '',
    officeName: '',
    designation: '',
    employeeId: '',
    workLocation: '',
    jurisdiction: '',
    reportingAuthorityContact: '',
  })

  const [documents, setDocuments] = useState<VerificationDocumentItem[]>([])
  const [declarationAccepted, setDeclarationAccepted] = useState(false)
  const [consentAccepted, setConsentAccepted] = useState(false)

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return

    try {
      setIsSubmitting(true)
      // Note: In a real flow, get signature from API, upload to Cloudinary, then store metadata
      for (const file of files) {
        const newDoc: VerificationDocumentItem = {
          docType: 'OTHER',
          originalName: file.name,
          mimeType: file.type,
          fileSize: file.size,
          cloudinaryPublicId: 'placeholder_id',
          deliveryType: 'authenticated'
        }
        setDocuments(prev => [...prev, newDoc])
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Upload failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!declarationAccepted || !consentAccepted) {
      setErrorMsg('You must accept the declaration and consent to proceed.')
      return
    }

    const payload: UpsertApplicationInput = {
      requestedRole,
      personalInfo,
      employmentInfo,
      documents,
      declarationAccepted,
      consentAccepted,
    }

    try {
      setIsSubmitting(true)
      await verificationApi.submitApplication(payload)
      navigate('/verification-status')
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit application')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-cd-text">Verification Application: {requestedRole}</h1>
        <Button variant="secondary" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>
      </div>

      {errorMsg && <ErrorState message={errorMsg} title="Application Error" />}

      <form onSubmit={handleSubmit} className="space-y-6 bg-cd-surface p-6 rounded-2xl border border-cd-border">
        {/* Personal Info */}
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-cd-text">Personal Information</h3>
          <FormField label="Full Legal Name" required>
            <Input value={personalInfo.fullLegalName} onChange={(e) => setPersonalInfo({...personalInfo, fullLegalName: e.target.value})} required />
          </FormField>
          <FormField label="Professional Email" required>
            <Input type="email" value={personalInfo.professionalEmail} onChange={(e) => setPersonalInfo({...personalInfo, professionalEmail: e.target.value})} required />
          </FormField>
          <FormField label="Contact Number" required>
            <Input value={personalInfo.contactNumber} onChange={(e) => setPersonalInfo({...personalInfo, contactNumber: e.target.value})} required />
          </FormField>
        </div>

        {/* Employment Info */}
        <div className="space-y-4 border-t pt-4">
          <h3 className="font-bold text-lg text-cd-text">Employment Details</h3>
          <FormField label="Department Name" required>
            <Input value={employmentInfo.departmentName} onChange={(e) => setEmploymentInfo({...employmentInfo, departmentName: e.target.value})} required />
          </FormField>
          <FormField label="Office Name" required>
            <Input value={employmentInfo.officeName} onChange={(e) => setEmploymentInfo({...employmentInfo, officeName: e.target.value})} required />
          </FormField>
          <FormField label="Designation" required>
            <Input value={employmentInfo.designation} onChange={(e) => setEmploymentInfo({...employmentInfo, designation: e.target.value})} required />
          </FormField>
        </div>

        {/* Documents */}
        <div className="border-t pt-4">
          <h3 className="font-bold text-lg text-cd-text mb-2">Required Documents</h3>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#143D2B] text-white cursor-pointer hover:bg-[#1B523A] transition">
            <Upload className="w-4 h-4" /> <span>Upload Documents</span>
            <input type="file" multiple onChange={handleDocumentUpload} className="hidden" />
          </label>
          <ul className="mt-2 space-y-1">
            {documents.map((d, i) => <li key={i} className="text-sm text-cd-text-muted">{d.originalName}</li>)}
          </ul>
        </div>

        {/* Declaration */}
        <div className="border-t pt-4 space-y-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={declarationAccepted} onChange={(e) => setDeclarationAccepted(e.target.checked)} />
            I declare that the information provided is accurate and true.
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={consentAccepted} onChange={(e) => setConsentAccepted(e.target.checked)} />
            I consent to the verification of these credentials.
          </label>
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting}>
          Submit Application
        </Button>
      </form>
    </div>
  )
}

export default VerificationForm
