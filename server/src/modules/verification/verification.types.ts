export type VerificationRole = 'SUPERVISOR' | 'AUTHORITY'

export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ADDITIONAL_INFO_REQUIRED'
  | 'APPROVED'
  | 'REJECTED'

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
