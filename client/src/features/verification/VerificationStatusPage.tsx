import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { verificationApi, type VerificationApplication } from '../../lib/apiClient'
import { LoadingState, ErrorState, EmptyState, Button } from '../../components'

export const VerificationStatusPage: React.FC = () => {
  const navigate = useNavigate()
  const [application, setApplication] = useState<VerificationApplication | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const data = await verificationApi.getMyApplication()
        setApplication(data)
      } catch (err: any) {
        if (err.message !== 'Not Found' && err.message !== 'Application not found') {
          setError(err.message || 'Failed to fetch application status')
        }
      } finally {
        setIsLoading(false)
      }
    }
    fetchApplication()
  }, [])

  if (isLoading) return <LoadingState label="Loading your verification status..." />
  if (error) return <ErrorState message={error} />
  if (!application) {
    return (
      <EmptyState
        title="No Verification Application Found"
        description="You haven't submitted a verification application yet."
        action={<Button onClick={() => navigate('/verification/apply')}>Start Application</Button>}
      />
    )
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Verification Status</h1>

      <div className="bg-white dark:bg-cd-surface border border-cd-border p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Application Status</h2>
          <span className={`px-3 py-1 rounded-full text-sm font-bold capitalize ${
            application.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
            application.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
            'bg-blue-100 text-blue-800'
          }`}>
            {application.status}
          </span>
        </div>

        <p className="text-cd-text-muted">
          Requested Role: <span className="font-semibold text-cd-text">{application.requestedRole}</span>
        </p>

        {application.reviewNotes && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <h3 className="font-semibold mb-1">Review Notes</h3>
            <p className="text-sm">{application.reviewNotes}</p>
          </div>
        )}

        {application.rejectionReason && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
            <h3 className="font-semibold text-red-800 dark:text-red-300 mb-1">Rejection Reason</h3>
            <p className="text-sm">{application.rejectionReason}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default VerificationStatusPage
