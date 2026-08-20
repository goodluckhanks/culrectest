import type { ApplicationStatus } from '../types'
import { statusLabel } from '../lib/workflow'

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return <span className={`status status-${status}`}>{statusLabel(status)}</span>
}
