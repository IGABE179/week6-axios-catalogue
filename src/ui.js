// Reusable error box with a working "Try again" button
export function renderError(container, message, onRetry) {
  container.replaceChildren()
  const box = document.createElement("div")
  box.setAttribute("role", "alert")
  box.className = "rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 sm:col-span-2 lg:col-span-4"

  const p = document.createElement("p")
  p.textContent = message

  const btn = document.createElement("button")
  btn.type = "button"
  btn.textContent = "Try again"
  btn.className = "mt-3 rounded bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
  btn.addEventListener("click", onRetry)

  box.append(p, btn)
  container.append(box)
}

// Offline banner: shown and hidden by the browser's offline/online events
export function setupOfflineBanner(banner) {
  const update = () => {
    banner.hidden = navigator.onLine
  }
  window.addEventListener("offline", update)
  window.addEventListener("online", update)
  update()
}