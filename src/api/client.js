import axios from "axios"
import { getErrorMessage } from "./errors.js"

// One configured Axios instance. Interceptors are added to THIS instance only,
// never to the global axios. Responses are NOT unwrapped: callers still use response.data.
export const dummy = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
  headers: { Accept: "application/json" },
})

// ---------- Request interceptors ----------

// Add the auth token to every request, if there is one
dummy.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config // always return the config
})

// Development only: log the method, URL and start time
if (import.meta.env.DEV) {
  dummy.interceptors.request.use((config) => {
    config.metadata = { start: performance.now() }
    console.log(`→ ${config.method.toUpperCase()} ${config.url}`, config.params ?? "")
    return config
  })
}

// ---------- Response interceptors (they run in the order they are added) ----------

// 1. Development only: log the status and how long the request took
if (import.meta.env.DEV) {
  dummy.interceptors.response.use((response) => {
    const ms = Math.round(performance.now() - (response.config.metadata?.start ?? performance.now()))
    console.log(`← ${response.status} ${response.config.url} (${ms}ms)`)
    return response
  })
}

// 2. Retry temporary failures of safe (idempotent) requests with exponential backoff
const RETRYABLE_STATUS = [429, 502, 503, 504]
const MAX_RETRIES = 3
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

dummy.interceptors.response.use(null, async (error) => {
  const config = error.config
  if (!config || axios.isCancel(error)) return Promise.reject(error)

  const isIdempotent = ["get", "put", "delete", "head", "options"].includes(config.method)
  const isTemporary = !error.response || RETRYABLE_STATUS.includes(error.response.status)

  config.__retryCount = config.__retryCount ?? 0
  if (!isIdempotent || !isTemporary || config.__retryCount >= MAX_RETRIES) {
    return Promise.reject(error)
  }

  config.__retryCount += 1
  const delay = 500 * 2 ** (config.__retryCount - 1) // 500, 1000, 2000 ms
  console.warn(`Retrying ${config.url} in ${delay}ms (attempt ${config.__retryCount} of ${MAX_RETRIES})`)
  await wait(delay)
  return dummy(config) // send the same request again
})

// 3. Final failures: attach a friendly message and handle 401
dummy.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token")
      window.location.assign("/login.html") // session expired: go to the (fake) login page
    }
    error.userMessage = getErrorMessage(error)
    return Promise.reject(error) // keep it rejected so the caller knows it failed
  },
)