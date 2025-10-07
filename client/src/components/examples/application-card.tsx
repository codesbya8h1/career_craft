import { ApplicationCard } from '../application-card'

export default function ApplicationCardExample() {
  return (
    <div className="max-w-2xl">
      <ApplicationCard
        id="example-id"
        company="TechCorp Inc"
        position="Senior Frontend Developer"
        location="San Francisco, CA"
        appliedDate="2 days ago"
        status="interview"
      />
    </div>
  )
}
