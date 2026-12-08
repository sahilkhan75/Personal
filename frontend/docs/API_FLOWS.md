# 4B Studio frontend data and API flows

## Scope

The storefront is connected to the Java API for its catalog, authentication,
cart, wishlist, addresses, orders, and admin operations. The browser does not
use local storage as the source of truth for these features. During local
development, Vite proxies `/api` requests to the backend at `localhost:8080`.

## Current frontend and backend data flow

```mermaid
flowchart LR
    U[Customer or admin] --> P[React page]
    P --> C[React context or page state]
    C --> CLIENT[Shared API client]
    CLIENT -->|/api proxy in development| API[Spring Boot API]
    API --> DB[(MongoDB 8)]
    CLIENT <-->|4BSESSION cookie and CSRF token| API
```

### API-backed frontend state

| Frontend state | API source |
| --- | --- |
| Product catalog | `GET /api/v1/products`; admin CRUD under `/api/v1/admin/products` |
| Customer/admin session | `/api/v1/auth/*`; administrator login under `/api/v1/admin/auth/login` |
| Cart and wishlist | `/api/v1/cart` and `/api/v1/wishlist` |
| Addresses and profile | `/api/v1/me` and `/api/v1/me/addresses` |
| Orders | `/api/v1/orders`, `/api/v1/me/orders`, and `/api/v1/admin/orders` |

## Implemented API flows

The backend implementation lives in `../../backend` and uses the `/api/v1`
prefix. It provides cookie-based sessions. The API client obtains the CSRF token
from `GET /api/v1/auth/csrf` and sends it in the `X-XSRF-TOKEN` header for
state-changing requests. API errors are surfaced in the storefront.

### 1. App startup, catalog, and product details

```mermaid
sequenceDiagram
    actor Customer
    participant UI as React app
    participant API as Backend API
    participant DB as Database

    Customer->>UI: Open storefront
    UI->>API: GET /api/v1/products
    API->>DB: Read active products
    DB-->>API: Product list
    API-->>UI: 200 products
    UI-->>Customer: Render home/shop product cards

    Customer->>UI: Filter, sort, or open a product
    Note over UI: Filters and sorting can remain client-side<br/>if the catalog is small
    UI->>API: GET /api/v1/products/{productId} (if not already loaded)
    API->>DB: Read product and variants
    DB-->>API: Product details and stock
    API-->>UI: 200 product
    UI-->>Customer: Show details, colours, sizes, availability
```

### 2. Customer registration, login, and session

```mermaid
sequenceDiagram
    actor Customer
    participant UI as React app
    participant API as Backend API
    participant Auth as Auth service
    participant DB as Database

    alt Register
        Customer->>UI: Submit name, email, phone, password
        UI->>API: POST /api/v1/auth/register
        API->>Auth: Validate input and hash password
        Auth->>DB: Create customer
        DB-->>Auth: Customer record
        Auth-->>API: Customer session
        API-->>UI: 201 profile + HttpOnly session cookie
    else Sign in
        Customer->>UI: Submit email and password
        UI->>API: POST /api/v1/auth/login
        API->>Auth: Verify credentials
        Auth->>DB: Find customer and password hash
        DB-->>Auth: Customer record
        Auth-->>API: Valid session or authentication error
        API-->>UI: 200 profile + HttpOnly session cookie, or 401
    end

    UI-->>Customer: Redirect to requested page or account
    UI->>API: GET /api/v1/auth/me
    API-->>UI: Current customer profile
    Customer->>UI: Sign out
    UI->>API: POST /api/v1/auth/logout
    API-->>UI: 204 clear session cookie
```

### 3. Wishlist

```mermaid
sequenceDiagram
    actor Customer
    participant UI as React app
    participant API as Backend API
    participant DB as Database

    UI->>API: GET /api/v1/wishlist
    API->>DB: Read current customer's saved products
    DB-->>API: Wishlist items
    API-->>UI: 200 wishlist
    Customer->>UI: Save or remove a product
    alt Save product
        UI->>API: POST /api/v1/wishlist/items/{productId}
        API->>DB: Add item if product is available
        DB-->>API: Updated wishlist
        API-->>UI: 200 wishlist
    else Remove product
        UI->>API: DELETE /api/v1/wishlist/items/{productId}
        API->>DB: Remove item
        DB-->>API: Updated wishlist
        API-->>UI: 200 wishlist
    end
```

### 4. Bag and inventory checks

```mermaid
sequenceDiagram
    actor Customer
    participant UI as React app
    participant API as Backend API
    participant DB as Database

    UI->>API: GET /api/v1/cart
    API->>DB: Read cart for customer/session
    DB-->>API: Cart items
    API-->>UI: 200 cart and calculated subtotal

    Customer->>UI: Add or change product, colour, size, quantity
    UI->>API: POST /api/v1/cart/items or PUT /api/v1/cart/items/{itemId}
    API->>DB: Verify product, variant, and requested quantity
    DB-->>API: Updated cart or stock error
    API-->>UI: 200 updated cart, or 409 insufficient stock

    opt Remove item
        UI->>API: DELETE /api/v1/cart/items/{itemId}
        API->>DB: Remove item
        API-->>UI: 200 updated cart
    end
```

### 5. Addresses and checkout/order creation

```mermaid
sequenceDiagram
    actor Customer
    participant UI as React app
    participant API as Backend API
    participant DB as Database

    UI->>API: GET /api/v1/me/addresses
    API->>DB: Read saved addresses
    DB-->>API: Addresses and default address
    API-->>UI: 200 addresses

    opt Add, edit, delete, or set default address
        UI->>API: POST/PUT/DELETE /api/v1/me/addresses
        API->>API: Validate address and ownership
        API->>DB: Save address change
        DB-->>API: Updated addresses
        API-->>UI: 200 updated addresses, or 400 validation error
    end

    Customer->>UI: Submit checkout with address and cart
    Customer->>UI: Submit checkout with saved address or delivery details
    UI->>API: POST /api/v1/orders
    API->>DB: Re-read cart, product prices, and stock
    API->>API: Validate address, totals, and availability
    alt Invalid details or stock changed
        API-->>UI: 400 validation error or 409 stock conflict
        UI-->>Customer: Show error; keep bag intact
    else Valid order
        opt Signed-in customer supplied a new address
            API->>DB: Add address to customer account
        end
        API->>DB: Create order, decrement stock, and clear cart atomically
        DB-->>API: Order record
        API-->>UI: 201 order summary
        UI-->>Customer: Show order success and order number
    end
```

Checkout currently uses zero shipping and does not take payment. The order
success page receives the API-created order for display. If online payment is
added, create a payment session on the server and confirm the order from a
verified payment-provider webhook; do not treat a browser redirect as proof of
payment.

### 6. Customer account and order history

```mermaid
sequenceDiagram
    actor Customer
    participant UI as React app
    participant API as Backend API
    participant DB as Database

    Customer->>UI: Open account or order history
    UI->>API: GET /api/v1/me
    API->>DB: Read authenticated customer profile
    DB-->>API: Profile
    API-->>UI: 200 profile

    opt Update profile
        UI->>API: PATCH /api/v1/me
        API->>DB: Validate and save profile fields
        API-->>UI: 200 updated profile
    end

    UI->>API: GET /api/v1/me/orders
    API->>DB: Read orders belonging to current customer
    DB-->>API: Order history
    API-->>UI: 200 order list
    opt Cancel a processing order
        Customer->>UI: Cancel order
        UI->>API: PATCH /api/v1/me/orders/{idOrNumber}/cancel
        API->>DB: Verify ownership, cancel, and restore stock transactionally
        API-->>UI: Updated order or conflict
    end
    Customer->>UI: Open an order
    UI->>API: GET /api/v1/me/orders/{orderId}
    API->>DB: Verify order belongs to current customer
    API-->>UI: 200 order details, or 404
```

### 7. Admin login, product management, and order management

```mermaid
sequenceDiagram
    actor Admin
    participant UI as Admin screens
    participant API as Backend API
    participant Auth as Auth and role checks
    participant DB as Database

    Admin->>UI: Submit admin credentials
    UI->>API: POST /api/v1/admin/auth/login
    API->>Auth: Verify credentials and admin role
    Auth-->>API: Session or 401/403
    API-->>UI: HttpOnly session cookie or authentication error

    UI->>API: GET /api/v1/admin/dashboard
    API->>Auth: Require admin role
    API->>DB: Read order and sales summary
    DB-->>API: Summary
    API-->>UI: 200 dashboard data

    alt Manage products
        UI->>API: GET /api/v1/admin/products
        API->>Auth: Require admin role
        API->>DB: Read products
        DB-->>API: Products
        API-->>UI: 200 products
        Admin->>UI: Create, edit, or delete product
        UI->>API: POST/PUT/DELETE /api/v1/admin/products/{productId}
        API->>Auth: Require admin role
        API->>DB: Validate and persist product change
        API-->>UI: Updated product or validation error
    else Manage orders
        UI->>API: GET /api/v1/admin/orders?status=&search=
        API->>Auth: Require admin role
        API->>DB: Search/filter orders
        DB-->>API: Matching orders
        API-->>UI: 200 orders
        Admin->>UI: Advance order status
        UI->>API: PATCH /api/v1/admin/orders/{orderId}/status
        API->>Auth: Require admin role and valid transition
        API->>DB: Persist status change
        API-->>UI: Updated order or conflict
    end

    Admin->>UI: Sign out
    UI->>API: POST /api/v1/auth/logout
    API-->>UI: 204 clear session
```

## Operational notes

Inventory changes and cancellation run within MongoDB transactions, so the
local MongoDB deployment must be a replica set. Payment processing, email
verification/password recovery, authentication/checkout rate limits, and
horizontal shared sessions remain outside this implementation.
