import "./style.css"
import axios from "axios"
import { getErrorMessage } from "./api/errors.js"
import { getCategories, getProduct, getProducts, getProductsByCategory, searchProducts } from "./api/products.js"
import { productCard, productDetails, skeletonCards } from "./render.js"
import { renderError, setupOfflineBanner } from "./ui.js"

const PAGE_SIZE = 12
const $ = (selector) => document.querySelector(selector)

const grid = $("#grid")
const status = $("#status")
const categorySelect = $("#category")
const searchInput = $("#search")
const loadMoreBtn = $("#load-more")
const dialog = $("#details")
const dialogBody = $("#details-body")

// State: what we are showing and how many items are loaded
const state = { mode: "all", category: "", query: "", products: [], total: 0 }
let searchController // the AbortController of the latest search request

// One function decides which endpoint to call for the current mode
function fetchPage(skip, signal) {
  const options = { limit: PAGE_SIZE, skip }
  if (state.mode === "search") return searchProducts(state.query, { ...options, signal })
  if (state.mode === "category") return getProductsByCategory(state.category, options)
  return getProducts(options)
}

function render() {
  grid.replaceChildren(...state.products.map(productCard))
  status.textContent =
    state.products.length === 0 ? "No products found." : `Showing ${state.products.length} of ${state.total} products`
  // Hide "Load more" when everything is loaded
  loadMoreBtn.hidden = state.products.length >= state.total
}

function showLoading() {
  grid.replaceChildren(...skeletonCards(PAGE_SIZE))
  status.textContent = "Loading products…"
  loadMoreBtn.hidden = true
}

// Shows the friendly message with a "Try again" button that repeats the failed action
function showError(error, retry) {
  const message = error.userMessage ?? getErrorMessage(error)
  if (!message) return // cancelled: nothing to show
  console.error(error) // technical details for developers
  status.textContent = ""
  loadMoreBtn.hidden = true
  renderError(grid, message, retry)
}

async function loadFirstPage(signal) {
  showLoading()
  try {
    const { products, total } = await fetchPage(0, signal)
    state.products = products
    state.total = total
    render()
  } catch (error) {
    if (axios.isCancel(error)) return // a newer search replaced this one
    showError(error, () => loadFirstPage())
  }
}

// Start: categories and the first products load in parallel
async function init() {
  showLoading()
  try {
    const [categories, { products, total }] = await Promise.all([getCategories(), getProducts({ limit: PAGE_SIZE })])
    categorySelect.append(
      ...categories.map((slug) => {
        const option = document.createElement("option")
        option.value = slug
        option.textContent = slug.replaceAll("-", " ")
        return option
      }),
    )
    state.products = products
    state.total = total
    render()
  } catch (error) {
    showError(error, init)
  }
}

categorySelect.addEventListener("change", () => {
  searchController?.abort()
  searchInput.value = ""
  state.query = ""
  state.category = categorySelect.value
  state.mode = state.category ? "category" : "all"
  loadFirstPage()
})

// Search as you type: cancel the previous request on every keystroke
searchInput.addEventListener("input", () => {
  searchController?.abort()
  searchController = new AbortController()

  state.query = searchInput.value.trim()
  categorySelect.value = ""
  state.category = ""
  state.mode = state.query ? "search" : "all"
  loadFirstPage(searchController.signal)
})

loadMoreBtn.addEventListener("click", async () => {
  loadMoreBtn.disabled = true
  loadMoreBtn.textContent = "Loading…"
  try {
    const { products } = await fetchPage(state.products.length)
    state.products = [...state.products, ...products] // new array, not push
    render()
  } catch (error) {
    status.textContent = `Could not load more: ${error.userMessage ?? getErrorMessage(error)}`
  } finally {
    loadMoreBtn.disabled = false
    loadMoreBtn.textContent = "Load more"
  }
})

// Clicking a card opens the dialog with full details (event delegation on the grid)
grid.addEventListener("click", async (event) => {
  const card = event.target.closest("[data-id]")
  if (!card) return

  dialogBody.textContent = "Loading details…"
  if (!dialog.open) dialog.showModal()
  try {
    const product = await getProduct(card.dataset.id)
    dialogBody.replaceChildren(productDetails(product))
  } catch (error) {
    dialogBody.textContent = `Could not load details: ${error.userMessage ?? getErrorMessage(error)}`
  }
})

setupOfflineBanner(document.querySelector("#offline-banner"))
init()