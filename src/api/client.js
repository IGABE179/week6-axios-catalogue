import axios from "axios"

// One configured Axios instance: every request uses this base URL, timeout and headers
export const dummy = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
  headers: { Accept: "application/json" },
})