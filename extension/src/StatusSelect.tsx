import { JOB_STATUSES, type JobStatus, STATUS_LABELS } from './savedJobs'

type Props = {
  label: string
  status: JobStatus
  onChange: (status: JobStatus) => void
}

export default function StatusSelect({ label, status, onChange }: Props) {
  return (
    <select
      aria-label={label}
      value={status}
      onChange={(event) => onChange(event.target.value as JobStatus)}
    >
      {JOB_STATUSES.map((option) => (
        <option key={option} value={option}>
          {STATUS_LABELS[option]}
        </option>
      ))}
    </select>
  )
}
