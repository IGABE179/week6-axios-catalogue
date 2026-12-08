// DOM builders. API text is always set with textContent, so it is never treated as HTML.

export function skeletonCards(count = 12) {
  return Array.from({ length: count }, () => {
    const card = document.createElement("div")
    card.className = "animate-pulse rounded-xl bg-white p-4 ring-1 ring-slate-200"
    card.innerHTML = `
      <div class="aspect-square rounded-lg bg-slate-200"></div>
      <div class="mt-3 h-4 w-3/4 rounded bg-slate-200"></div>
      <div class="mt-2 h-4 w-1/3 rounded bg-slate-200"></div>`
    return card
  })
}

export function productCard({ id, title, price, rating, thumbnail }) {
  const card = document.createElement("button")
  card.type = "button"
  card.dataset.id = id
  card.className =
    "flex flex-col rounded-xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 transition hover:shadow-md hover:ring-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"

  const img = document.createElement("img")
  img.src = thumbnail
  img.alt = title
  img.loading = "lazy"
  img.className = "aspect-square w-full rounded-lg bg-slate-50 object-cover"

  const name = document.createElement("h3")
  name.className = "mt-3 font-semibold text-slate-900"
  name.textContent = title

  const details = document.createElement("p")
  details.className = "mt-auto pt-1 text-sm text-slate-600"
  details.textContent = `$${price} · ★ ${rating}`

  card.append(img, name, details)
  return card
}

export function productDetails({ title, description, price, rating, stock, brand, category, images, thumbnail }) {
  const wrapper = document.createElement("div")
  wrapper.className = "space-y-3"

  const img = document.createElement("img")
  img.src = images?.[0] ?? thumbnail
  img.alt = title
  img.className = "aspect-video w-full rounded-lg bg-slate-50 object-contain"

  const heading = document.createElement("h2")
  heading.id = "dialog-title"
  heading.className = "text-xl font-bold"
  heading.textContent = title

  const meta = document.createElement("p")
  meta.className = "text-sm text-slate-500"
  meta.textContent = [brand, category].filter(Boolean).join(" · ")

  const text = document.createElement("p")
  text.className = "text-slate-700"
  text.textContent = description

  const facts = document.createElement("p")
  facts.className = "font-medium"
  facts.textContent = `$${price} · ★ ${rating} · ${stock} in stock`

  wrapper.append(img, heading, meta, text, facts)
  return wrapper
}