export type ResearcherType = 'student' | 'community'

export type UserRole =
  | 'researcher'
  | 'supervisor'
  | 'hod'
  | 'secretariat'
  | 'reviewer'
  | 'committee_member'
  | 'admin'

export type ApplicationStatus =
  | 'draft'
  | 'payment_pending'
  | 'payment_verification'
  | 'supervisor_review'
  | 'hod_review'
  | 'secretariat_screening'
  | 'reviewer_review'
  | 'committee_review'
  | 'correction_required'
  | 'rejected'
  | 'approved'
  | 'certificate_issued'

export interface Profile {
  id: string
  user_id: string
  full_name: string
  email: string
  role: UserRole
  researcher_type: ResearcherType
  matric_number: string | null
  department: string | null
  programme: string | null
  organisation: string | null
}

export interface EthicsApplication {
  id: string
  reference_no: string
  researcher_id: string
  title: string
  protocol_summary: string | null
  status: ApplicationStatus
  submitted_at: string | null
  updated_at: string
}
