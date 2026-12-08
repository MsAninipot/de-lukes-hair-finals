
type AppointmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Rejected'
  | 'Cancelled'
  | 'Completed'

type StatusBadgeProps = {
  status: AppointmentStatus
}

function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`appointment-status status-${status.toLowerCase()}`}>
      {status}
    </span>
  )
}

export default StatusBadge
