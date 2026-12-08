# Product Catalogue · Axios

Week 6 · Day 2 classwork (SheCanCode): a product catalogue with an Axios service layer. Vanilla JavaScript, Vite and Tailwind CSS v4, using the DummyJSON API.

## Features

- `src/api/client.js` (one `axios.create()` instance) and `src/api/products.js` (the service layer)
- First 12 products in a responsive grid, with a loading skeleton and an error message
- Category `<select>` from `getCategories()`; categories and products load in parallel with `Promise.all`
- Search as you type that cancels the previous request with `AbortController`
- "Load more" with `limit`/`skip`, hidden when everything is loaded
- Clicking a card opens a `<dialog>` with full details from `getProduct(id)`

## Run it

```bash
npm install
npm run dev
```

## Reflection: Axios vs yesterday's fetch code

**Shorter with Axios:**
1. No `await response.json()`: the parsed body is already in `response.data`.
2. No `if (!response.ok) throw …`: Axios rejects on 4xx/5xx by itself.
3. Query strings: `params: { limit, skip, q }` instead of building the URL by hand. A base URL, timeout and headers are set once in `axios.create()`.

**Still handled myself:** turning errors into messages for the page (and ignoring cancelled requests), plus the loading, empty and error states.

## Self-check answers

1. **Three things Axios does automatically:** parses JSON into `response.data`; sends objects as JSON with the right header; rejects on 4xx/5xx (plus timeouts with one option).
2. **The response body:** `response.data`.
3. **`?page=2&limit=20`:** `axios.get(url, { params: { page: 2, limit: 20 } })`.
4. **`axios.create()`:** a configured instance with a base URL, timeout and headers, so every request shares them and URLs live in one place.
5. **`error.response` vs `error.request`:** `response` means the server replied with an error status; `request` (without `response`) means the request was sent but no reply came (offline, timeout, CORS).
6. **Cancel the previous search:** a slow old response could arrive after a newer one and show the wrong results (a race condition).
7. **Plain fetch instead:** small projects or a few simple GET requests, where an extra library isn't worth it.