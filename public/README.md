# Product Catalogue · Axios

Week 6 · Days 2 and 3 classwork (SheCanCode): a product catalogue with an Axios service layer (Day 2), made bullet-proof with error handling and interceptors (Day 3). Vanilla JavaScript, Vite and Tailwind CSS v4, using the DummyJSON API.

## Features

**Day 2**
- `src/api/client.js` (one `axios.create()` instance) and `src/api/products.js` (the service layer)
- First 12 products in a responsive grid, with a loading skeleton and an error message
- Category `<select>` from `getCategories()`; categories and products load in parallel with `Promise.all`
- Search as you type that cancels the previous request with `AbortController`
- "Load more" with `limit`/`skip`, hidden when everything is loaded
- Clicking a card opens a `<dialog>` with full details from `getProduct(id)`

**Day 3**
- `src/api/errors.js`: `getErrorMessage()` turns every failure into a friendly message
- Request interceptors: logging in development, and `Authorization: Bearer <token>` if a token is saved
- Response interceptors: logging with timing in development, retry with exponential backoff (GET/PUT/DELETE only, max 3: 500 ms, 1 s, 2 s), `error.userMessage`, and a redirect to `/login.html` on 401
- `renderError()` with a working "Try again" button, and an offline banner

## Run it

```bash
npm install
npm run dev
```

## Reflection (Day 2): Axios vs yesterday's fetch code

**Shorter with Axios:**
1. No `await response.json()`: the parsed body is already in `response.data`.
2. No `if (!response.ok) throw …`: Axios rejects on 4xx/5xx by itself.
3. Query strings: `params: { limit, skip, q }` instead of building the URL by hand. A base URL, timeout and headers are set once in `axios.create()`.

**Still handled myself:** turning errors into messages for the page (and ignoring cancelled requests), plus the loading, empty and error states.

## Test matrix (Day 3)

| Failure | How I caused it | What the user saw | Screenshot |
| --- | --- | --- | --- |
| 404 | Temporarily changed `getProducts` in `src/api/products.js` to request `/products/999999` | "We couldn't find what you were looking for." | ![404](screenshots/404.png) |
| 500 | Temporarily changed `getProducts` to request `/http/500` (a DummyJSON test endpoint that answers with that status) | "Our server had a problem. Please try again in a few minutes." + Try again | ![500](screenshots/500.png) |
| Timeout | Set `timeout: 1` in `client.js` | "The server is taking too long. Check your connection and try again." | ![Timeout](screenshots/timeout.png) |
| Offline | DevTools → Network → **Offline** | The orange offline banner, then after 3 retries: "You appear to be offline. Reconnect and try again." | ![Offline](screenshots/offline.png) |
| Slow | DevTools → Network → **Slow 4G** | The loading skeleton stays longer, then the products appear | ![Slow](screenshots/slow.png) |
| Blocked request | DevTools → Network → right-click → **Block request URL**, then unblock during the retries | Console: "Retrying … (attempt 1 of 3)"; after unblocking, the products load without clicking anything | ![Retry](screenshots/retry.png) |

## Self-check answers (Day 2)

1. **Three things Axios does automatically:** parses JSON into `response.data`; sends objects as JSON with the right header; rejects on 4xx/5xx (plus timeouts with one option).
2. **The response body:** `response.data`.
3. **`?page=2&limit=20`:** `axios.get(url, { params: { page: 2, limit: 20 } })`.
4. **`axios.create()`:** a configured instance with a base URL, timeout and headers, so every request shares them and URLs live in one place.
5. **`error.response` vs `error.request`:** `response` means the server replied with an error status; `request` (without `response`) means the request was sent but no reply came (offline, timeout, CORS).
6. **Cancel the previous search:** a slow old response could arrive after a newer one and show the wrong results (a race condition).
7. **Plain fetch instead:** small projects or a few simple GET requests, where an extra library isn't worth it.

## Self-check answers (Day 3)

1. **Network error vs 500:** a network error has no `error.response` (`error.code === "ERR_NETWORK"`); a 500 has `error.response.status === 500`.
2. **Friendly 429 message:** "Too many requests. Wait a moment and try again."
3. **Interceptor:** a function Axios runs on every request or response. Request example: adding the `Authorization` header. Response example: attaching `error.userMessage`.
4. **Forgetting `return Promise.reject(error)`:** the error is swallowed, and the caller thinks the request succeeded with `undefined` data.
5. **Safe to retry:** idempotent requests (GET, PUT, DELETE), because repeating them has the same result. A POST could create a duplicate order or a double payment.
6. **Exponential backoff:** waiting longer before each retry (500 ms, 1 s, 2 s…) so a struggling server gets time to recover.
7. **Simulate offline:** DevTools → Network → set throttling to **Offline**.