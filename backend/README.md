# 4B Studio API

Backend API for the React storefront in `../frontend`.

## Technology

- Java 25
- Spring Boot 4.2.0
- MongoDB Server 8.0
- Maven

## Local development

MongoDB transactions require a replica set, including for a single-node local
database. The provided Compose file starts MongoDB 8.0.10 as a single-node
replica set on port 27018, leaving the machine's standard MongoDB port alone:

```powershell
docker compose up -d mongo
```

Set `JAVA_HOME` to a JDK 25 installation and run:

```powershell
mvn spring-boot:run
```

The API listens on `http://localhost:8080/api/v1`. The default MongoDB URI is
`mongodb://localhost:27018/4b_studio?replicaSet=rs0`.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://localhost:27018/4b_studio?replicaSet=rs0` | MongoDB connection string |
| `SERVER_PORT` | `8080` | HTTP port |
| `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated trusted frontend origins |
| `SESSION_COOKIE_SECURE` | `true` outside `local`; `false` in `local` | Set `true` behind HTTPS; local HTTP development defaults to `false` |
| `APP_BOOTSTRAP_ADMIN_EMAIL` | unset | Optional first admin account email |
| `APP_BOOTSTRAP_ADMIN_PASSWORD` | unset | Optional first admin password; never commit it |

The application reuses Spring Data MongoDB's standard driver pool defaults.
Pool sizing and timeouts are intentionally not overridden without measured
traffic and deployment capacity. Monitor MongoDB connection metrics and
Actuator metrics before tuning.

## Authentication and security

- Customer and administrator authentication use server-side sessions and an
  `HttpOnly` cookie. Sessions are held by the servlet container, so this setup
  is intended for one backend instance; configure a shared session store before
  running multiple instances.
- Session cookies default to `Secure` outside the `local` profile. Production
  deployments must use HTTPS; only local development defaults to an insecure
  cookie so the HTTP storefront can maintain a session.
- Mutating requests require the CSRF token returned by
  `GET /api/v1/auth/csrf`; send the token in the `X-XSRF-TOKEN` header.
- Public catalog and guest cart/checkout routes are separate from authenticated
  account and role-protected admin routes.
- Configure HTTPS, a production CORS allowlist, secure cookies, MongoDB
  authentication, and secrets in the deployment environment.

## API areas

| Method | Route | Access |
| --- | --- | --- |
| `GET` | `/api/v1/auth/csrf` | Public; obtain CSRF cookie/token |
| `POST` | `/api/v1/auth/register`, `/api/v1/auth/login` | Public |
| `POST` | `/api/v1/auth/logout` | Current session |
| `GET` | `/api/v1/auth/me`, `/api/v1/me` | Signed in |
| `GET` | `/api/v1/products`, `/api/v1/products/{idOrSlug}` | Public |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/v1/cart` and `/api/v1/cart/items` | Guest or signed in |
| `GET`, `POST`, `DELETE` | `/api/v1/wishlist` and `/api/v1/wishlist/items/{productId}` | Guest or signed in |
| `GET`, `POST` | `/api/v1/me/addresses` | Signed in |
| `PUT`, `DELETE` | `/api/v1/me/addresses/{addressId}` | Signed in |
| `PUT` | `/api/v1/me/addresses/{addressId}/default` | Signed in |
| `POST` | `/api/v1/orders` | Guest or signed in |
| `GET` | `/api/v1/me/orders`, `/api/v1/me/orders/{idOrNumber}` | Signed in |
| `PATCH` | `/api/v1/me/orders/{idOrNumber}/cancel` | Signed in; own processing orders |
| `POST` | `/api/v1/admin/auth/login` | Public login; account must have admin role |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/v1/admin/products` | Admin |
| `GET` | `/api/v1/admin/orders` | Admin |
| `PATCH` | `/api/v1/admin/orders/{idOrNumber}/status` | Admin |
| `GET` | `/api/v1/admin/dashboard` | Admin |

All mutating routes require the CSRF header and browser session cookie.
Inventory must be configured for a variant size before it can be added to a
bag or ordered. Checkout recalculates totals and reserves stock in a MongoDB
transaction; order records keep item/price snapshots. Cancellation from
`Processing` restores tracked inventory. Prices and order totals are stored as
MongoDB `Decimal128`.

The local profile inserts the four starter products from the frontend only
when the products collection is empty; it gives each size 10 demo units.
Activating the `production` profile disables demo product seeding.

See `../frontend/docs/API_FLOWS.md` for the frontend data-flow diagrams and
implemented API interactions. Payment processing is intentionally not
implemented.

Before exposing this API to the public internet, add email verification and
password recovery, rate-limit authentication and checkout endpoints, configure
MongoDB authentication/TLS, set secure cookies and HTTPS, and use a shared
session store if running multiple backend instances.
