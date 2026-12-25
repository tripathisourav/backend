import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function PendingFollowRequests() {
  const queryClient = useQueryClient()
  const requestsQuery = useQuery({
    queryKey: ['follow-requests'],
    queryFn: async () => (await api.get('/users/follow/requests')).data.data.requests || [],
  })
  const respond = useMutation({
    mutationFn: async ({ id, action }) => api.patch(`/users/follow/${action}/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['follow-requests'] })
      queryClient.invalidateQueries({ queryKey: ['search'] })
    },
  })

  return (
    <section className="follow-requests settings-card" aria-labelledby="follow-requests-heading">
      <div className="page-heading">
        <h2 id="follow-requests-heading">Follow requests</h2>
        <p>People who want to follow you. Accept to let them follow your posts.</p>
      </div>
      {requestsQuery.isLoading && <p className="page-status">Loading requests…</p>}
      {requestsQuery.error && <p className="form-error" role="alert">Could not load requests: {apiError(requestsQuery.error).message}</p>}
      {respond.error && <p className="form-error" role="alert">Could not update request: {apiError(respond.error).message}</p>}
      {!requestsQuery.isLoading && !requestsQuery.error && !requestsQuery.data?.length && (
        <p className="follow-request-empty">No pending follow requests.</p>
      )}
      {requestsQuery.data?.map((request) => {
        const sender = request.follower
        if (!sender?._id) return null
        return (
          <article className="follow-request-row" key={request._id}>
            <div>
              <strong>@{sender.username}</strong>
              {sender.bio && <p>{sender.bio}</p>}
            </div>
            <div className="follow-request-actions">
              <button
                className="primary-button"
                type="button"
                disabled={respond.isPending}
                onClick={() => respond.mutate({ id: request._id, action: 'accept' })}
              >
                Accept
              </button>
              <button
                className="secondary-button"
                type="button"
                disabled={respond.isPending}
                onClick={() => respond.mutate({ id: request._id, action: 'reject' })}
              >
                Reject
              </button>
            </div>
          </article>
        )
      })}
    </section>
  )
}
