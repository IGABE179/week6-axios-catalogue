import { dummy } from "./client.js"

// Service layer: the UI never touches URLs or Axios directly.
// Axios parses the JSON for us (response.data) and rejects on 4xx/5xx.

export async function getProducts({ limit = 12, skip = 0 } = {}) {
  const { data } = await dummy.get("/products", { params: { limit, skip } })
  return data // { products, total, skip, limit }
}

export async function getProductsByCategory(slug, { limit = 12, skip = 0 } = {}) {
  const { data } = await dummy.get(`/products/category/${encodeURIComponent(slug)}`, { params: { limit, skip } })
  return data
}

// Returns { products, total } so "Load more" also works for search results
export async function searchProducts(q, { limit = 12, skip = 0, signal } = {}) {
  const { data } = await dummy.get("/products/search", { params: { q, limit, skip }, signal })
  return data
}

export async function getProduct(id) {
  const { data } = await dummy.get(`/products/${id}`)
  return data
}

export async function getCategories() {
  const { data } = await dummy.get("/products/category-list")
  return data // ["beauty", "fragrances", ...]
}