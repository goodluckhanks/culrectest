import type { ApplicationStatus, UserRole } from '../types'

export function transition(role: UserRole, action: 'approve'|'reject'|'correction'): ApplicationStatus | null {
  const map: Record<string, ApplicationStatus> = {
    'supervisor:approve': 'hod_review',
    'supervisor:reject': 'rejected',
    'supervisor:correction': 'correction_required',
    'hod:approve': 'secretariat_screening',
    'hod:reject': 'rejected',
    'hod:correction': 'correction_required',
    'secretariat:approve': 'reviewer_review',
    'secretariat:reject': 'rejected',
    'secretariat:correction': 'correction_required',
    'reviewer:approve': 'committee_review',
    'reviewer:reject': 'rejected',
    'reviewer:correction': 'correction_required',
    'committee_member:approve': 'approved',
    'committee_member:reject': 'rejected',
    'committee_member:correction': 'correction_required'
  }
  return map[`${role}:${action}`] ?? null
}

export function statusLabel(status: ApplicationStatus) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase())
}
