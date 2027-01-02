import { useAuthStore } from '../stores/auth'

const RAW_API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api')
).trim()
export const API_BASE = RAW_API_BASE.replace(/\/+$/, '')

export const buildApiUrl = (path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE}${normalizedPath}`
}

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: string
      message?: string
    }
    throw new Error(body.error || body.message || `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export const apiClient = {
  get: async <T>(path: string): Promise<T> => {
    const res = await fetch(buildApiUrl(path), {
      headers: useAuthStore.getState().getAuthHeader(),
    })
    return handleResponse<T>(res)
  },

  post: async <T>(path: string, body?: unknown): Promise<T> => {
    const res = await fetch(buildApiUrl(path), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...useAuthStore.getState().getAuthHeader(),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    return handleResponse<T>(res)
  },

  put: async <T>(path: string, body?: unknown): Promise<T> => {
    const res = await fetch(buildApiUrl(path), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...useAuthStore.getState().getAuthHeader(),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    return handleResponse<T>(res)
  },

  delete: async (path: string): Promise<void> => {
    const res = await fetch(buildApiUrl(path), {
      method: 'DELETE',
      headers: useAuthStore.getState().getAuthHeader(),
    })
    await handleResponse<{ message: string }>(res)
  },
}

export type VerificationDocumentType =
  | 'PHOTO'
  | 'EMPLOYEE_ID_CARD'
  | 'APPOINTMENT_LETTER'
  | 'ENDORSEMENT_LETTER'
  | 'OTHER'

export interface VerificationDocumentItem {
  docType: VerificationDocumentType
  originalName: string
  mimeType: string
  fileSize: number
  cloudinaryPublicId: string
  deliveryType: 'authenticated'
}

export interface VerificationPersonalInfo {
  fullLegalName: string
  professionalEmail: string
  contactNumber: string
  photoPublicId?: string
}

export interface VerificationEmploymentInfo {
  departmentName: string
  officeName: string
  designation: string
  employeeId: string
  workLocation: string
  jurisdiction: string
  reportingAuthorityContact?: string
}

export interface UpsertApplicationInput {
  requestedRole: 'SUPERVISOR' | 'AUTHORITY'
  personalInfo: VerificationPersonalInfo
  employmentInfo: VerificationEmploymentInfo
  documents: VerificationDocumentItem[]
  declarationAccepted: boolean
  consentAccepted: boolean
}

export interface VerificationApplication {
  id: string
  userId: string
  requestedRole: 'SUPERVISOR' | 'AUTHORITY'
  status:
    | 'DRAFT'
    | 'SUBMITTED'
    | 'UNDER_REVIEW'
    | 'ADDITIONAL_INFO_REQUIRED'
    | 'APPROVED'
    | 'REJECTED'
  personalInfo: VerificationPersonalInfo
  employmentInfo: VerificationEmploymentInfo
  documents: VerificationDocumentItem[]
  declarationAccepted: boolean
  consentAccepted: boolean
  reviewNotes?: string | null
  rejectionReason?: string | null
  reviewedAt?: string | null
  reviewedBy?: string | null
  retentionDeleteAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface UploadSignatureResponse {
  signature: string
  timestamp: number
  folder: string
  apiKey: string
}

export const verificationApi = {
  getUploadSignature: async (): Promise<UploadSignatureResponse> => {
    return apiClient.post<UploadSignatureResponse>('/verification/upload-signature')
  },

  getMyApplication: async (): Promise<VerificationApplication> => {
    return apiClient.get<VerificationApplication>('/verification/my-application')
  },

  upsertApplication: async (data: UpsertApplicationInput): Promise<VerificationApplication> => {
    return apiClient.post<VerificationApplication>('/verification/draft', data)
  },

  submitApplication: async (data: UpsertApplicationInput): Promise<VerificationApplication> => {
    return apiClient.post<VerificationApplication>('/verification/submit', data)
  },

  listApplications: async (): Promise<VerificationApplication[]> => {
    return apiClient.get<VerificationApplication[]>('/verification/applications')
  },

  getDocumentUrl: async (applicationId: string): Promise<{ url: string }> => {
    return apiClient.get<{ url: string }>(`/verification/applications/${applicationId}/document-url`)
  },

  reviewApplication: async (
    applicationId: string,
    status: VerificationApplication['status'],
    reviewNotes?: string,
    rejectionReason?: string,
  ): Promise<VerificationApplication> => {
    return apiClient.put<VerificationApplication>(`/verification/applications/${applicationId}/review`, {
      status,
      reviewNotes,
      rejectionReason,
    })
  },

  listAuditLogs: async (): Promise<Array<{
    id: string
    actorId: string
    actorRole: string
    action: string
    targetType: string
    targetId: string
    metadata: Record<string, unknown>
    createdAt: string
  }>> => {
    return apiClient.get('/verification/audit-logs')
  },
}
