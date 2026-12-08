// Turns any Axios error into a short message for the page
export function getErrorMessage(error) {
  if (error.response) {
    // The server replied with an error status
    return error.response.data?.message ?? `Server error (${error.response.status})`
  }
  if (error.request) {
    // Sent, but no reply: offline, timeout or CORS
    return "No response from the server. Check your connection and try again."
  }
  return error.message
}