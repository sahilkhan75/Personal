# 4B Studio storefront

The storefront is a React application built with Vite. Its catalog, customer
sessions, cart, wishlist, addresses, orders, and administration screens use the
Spring Boot API in `../backend`.

## Local development

Start MongoDB and the API first. From `../backend`, follow the setup in its
[README](../backend/README.md); the local MongoDB replica set is required for
transactional checkout.

Then run the storefront from this directory:

```powershell
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to
`http://localhost:8080`, so session and CSRF cookies work on the same origin.
Set `VITE_API_BASE_URL` only when connecting to a different API base URL.

## Checks

```powershell
npm run lint
npm run build
```

For administrator access, configure `APP_BOOTSTRAP_ADMIN_EMAIL` and
`APP_BOOTSTRAP_ADMIN_PASSWORD` when starting the backend. The password must be
at least 16 characters; do not commit credentials.

See [API flow diagrams](docs/API_FLOWS.md) for implemented request and
authorization flows.
