export function toApiError(error) {
  const response = error?.response
  if (!response) {
    return {
      status: null,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the server. Check your connection and try again.',
      fields: {},
    }
  }

  const apiError = response.data?.error
  return {
    status: response.status,
    code: apiError?.code || 'UNKNOWN_ERROR',
    message: apiError?.message || 'Something went wrong. Please try again.',
    fields: apiError?.fields || {},
  }
}

export function apiError(error) {
  if (error?.response) return toApiError(error)
  return { message: error?.message || 'Request failed. Please try again.' }
}
