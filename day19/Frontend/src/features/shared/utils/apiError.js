// Backend ka error envelope { success:false, error:{ code, message, fields } } ko
// UI ke liye simple object me badalta hai. Network error par bhi readable message milta hai.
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
    fields: apiError?.fields || {}, // per-field errors (form inputs ke neeche dikhate hain)
  }
}
