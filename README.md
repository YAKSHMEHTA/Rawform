# RAWFORM

**A full-stack fashion storefront that combines an editorial shopping experience with real e-commerce workflows.**

[Storefront demo](https://rawform-psi.vercel.app/) · [Source code](https://github.com/YAKSHMEHTA/Rawform)

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-88CE02?style=flat-square&logo=gsap&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-Test%20mode-0C2451?style=flat-square&logo=razorpay)

## Overview

RAWFORM is a MERN-stack e-commerce portfolio project for a contemporary fashion brand. The design emphasizes minimal typography, editorial imagery, and scroll-driven motion, while the backend handles product collections, user authentication, persistent carts, and checkout.

The project explores the intersection of creative frontend engineering and application development: from an animated landing page to a database-backed product journey and payment verification.

> This is a development/portfolio project. Checkout uses Razorpay test mode; no real purchases should be made. The demo link is the configured storefront deployment.

## Features

| Area | Implemented in the source |
| --- | --- |
| Storefront | Animated hero, collection showcases, responsive layouts, and mobile navigation |
| Product catalogue | Browse clothing by drop, fetch product details by slug, and view product images |
| Product selection | Choose size and quantity before adding an item to the cart |
| Shopping cart | Persist items in the user's MongoDB document, adjust quantities, remove items, and display totals |
| Authentication | Signup and login with bcrypt password hashing, JWT access and refresh tokens, and cookie-based sessions |
| Checkout | Razorpay test order creation, hosted checkout, server-side HMAC signature verification, and payment status updates |
| Order persistence | Store a snapshot of cart items, order amount, and payment identifiers in MongoDB |

Search, customer order history, a complete profile page, and admin inventory management are future enhancements, not finished features.

## Architecture

```mermaid
flowchart LR
    U["Customer / browser"] --> F["React storefront"]
    F -->|REST / JSON / cookies| B["Node.js + Express API"]
    B -->|Mongoose| D[("MongoDB")]
    D --- M["Users, products, orders"]
    B -->|Create test order| R["Razorpay API"]
    F -->|Open hosted checkout| C["Razorpay Checkout"]
    C -->|Payment result| F
    F -->|Submit payment signature| B
    F -->|Product image URLs| I["Cloudinary-hosted images"]
```

### Authentication flow

- Signup hashes the user's password with bcrypt before persisting the account.
- Login validates credentials and issues a JWT access token (15 minutes) and refresh token (3 days) as cookies.
- The authentication middleware verifies access tokens on protected routes.
- The shared Axios client attempts a refresh after a 401 response and retries the original request. The refresh endpoint checks the stored refresh token, issues replacement tokens, and saves the rotated token.

### Checkout flow

```mermaid
sequenceDiagram
    participant U as Customer
    participant F as React
    participant A as Express API
    participant D as MongoDB
    participant R as Razorpay

    U->>F: Checkout from cart
    F->>A: POST /v1/order
    A->>D: Load user and cart
    A->>R: Create test order
    R-->>A: Razorpay order ID
    A->>D: Save pending order
    A-->>F: Order details
    F->>R: Open Razorpay Checkout
    U->>R: Complete test payment
    R-->>F: Payment ID, order ID, signature
    F->>A: POST /v1/verify
    A->>A: Calculate and compare HMAC-SHA256
    A->>D: Mark verified order paid and clear cart
    A-->>F: Verification response
```

The current order flow demonstrates payment integration and verification. Production readiness requires additional server-side price validation, consistent session controls, and idempotent order processing.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Axios |
| Styling and motion | Tailwind CSS 4, GSAP, ScrollTrigger, Lenis |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | bcryptjs, jsonwebtoken, cookie-parser |
| Payments | Razorpay Node.js SDK and Checkout.js |
| Hosting | Vercel (frontend), Render (API) |
| Media | Cloudinary-hosted product images |

## Repository structure

```text
Rawform/
├── Backend/
│   ├── Controllers/       # Signup and login logic
│   ├── Middlewares/       # JWT authentication middleware
│   ├── Routes/            # Authentication routes
│   ├── Schema/            # User, product and order models
│   │   └── dedmo.json     # Example product document
│   ├── Utils/             # JWT generation
│   ├── app.js             # Express API and checkout integration
│   └── package.json
├── Frontend/
│   ├── Auth/              # Login and signup views
│   ├── Components/        # Storefront, shop, detail and cart
│   ├── Fonts/             # Typography assets
│   ├── public/
│   ├── src/               # Router, app shell, styles, Axios client
│   ├── Url.js             # API URL selection
│   ├── vercel.json        # SPA route rewrites
│   └── package.json
└── README.md
```

## API reference

Main application endpoints (relative to the backend base URL):

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | API health response |
| GET | `/shop?drop=2` | Products for a collection/drop |
| GET | `/shop/detail?slug=<slug>` | Product details |
| POST | `/auth/signup` | Create an account |
| POST | `/auth/login` | Authenticate and issue cookies |
| POST | `/refresh` | Refresh the session |
| GET | `/cart` | Retrieve cart items and product data |
| POST | `/addtocart` | Add a selected product to the cart |
| POST | `/inc` | Change quantity or remove a cart item |
| POST | `/v1/order` | Create a Razorpay test order and pending database order |
| POST | `/v1/verify` | Verify payment signature and update order |

Cart and order-creation requests require a valid access token cookie. Use the test environment for payment-related requests.

## Getting started

### Prerequisites

- Node.js 22.12+ and npm
- MongoDB (local instance or Atlas development database)
- Razorpay test-mode API credentials for checkout

### 1. Clone the repository

```bash
git clone https://github.com/YAKSHMEHTA/Rawform.git
cd Rawform
```

### 2. Configure and start the backend

From the repository root:

```bash
cd Backend
npm ci
```

Create or replace the local `Backend/.env` with your own development values:

```dotenv
URI=mongodb://127.0.0.1:27017/rawform
access_token_secret=replace_with_a_long_random_secret
refresh_token_secret=replace_with_a_different_long_random_secret
razor_key=your_razorpay_test_key_id
razor_secret=your_razorpay_test_key_secret
```

Keep secrets server-side. Do not commit real credentials or reuse shared production credentials in local development.

```bash
npm start
```

The API listens on `http://localhost:8080` after connecting to MongoDB. Check the read-only health endpoint:

```bash
curl http://localhost:8080/health
```

A fresh database will not contain products. Import the example in [Backend/Schema/dedmo.json](Backend/Schema/dedmo.json) into the `products` collection of your development database (for example, with MongoDB Compass). It is a sample product document, not an automated seed script.

### 3. Configure and start the frontend

In a second terminal, from the repository root:

```bash
cd Frontend
npm ci
```

Create `Frontend/.env`:

```dotenv
VITE_APP_IS_PROD=false
```

This selects the local API in [Frontend/Url.js](Frontend/Url.js).

For local checkout, replace the demo Razorpay public key ID in `Frontend/Components/Cart.jsx` with your own test key ID matching the backend credentials. The separate Razorpay demo component also has a demo key ID. Never place the Razorpay key secret in frontend code or any `VITE_` variable.

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), then visit `/shop/2` to browse the sample collection. Keep the frontend and backend origins aligned with the API CORS configuration. If local authentication cookies are blocked by the browser, use a development-appropriate cookie configuration; production requires HTTPS and appropriate cookie attributes.

## Testing and quality checks

From `Frontend/`:

```bash
npm run lint
npm run build
npm run preview
```

The backend currently has a placeholder `npm test` script, not an implemented automated test suite.

Suggested manual smoke test in a development environment:

1. Confirm the API health endpoint responds and a collection renders.
2. Open a product; choose size and quantity.
3. Sign up, log in, and confirm cart access.
4. Add an item, change the quantity, and remove it.
5. Use Razorpay **test mode** to complete a checkout. Confirm a verified payment updates the database order and clears the cart.

These are checks to run, not a claim that every scenario has passed.

## Deployment

The storefront is configured for Vercel and the API for Render.

- **Vercel:** use `Frontend/` as the root, `npm run build` as the build command, and `dist/` as the output. The included `vercel.json` supports React Router deep links. For deployment, configure `VITE_APP_IS_PROD=true` and verify the production URL in `Frontend/Url.js` points to the actual Rawform API before building.
- **Render:** use `Backend/` as the root, `npm ci` for installation, and `npm start` as the start command. Supply backend environment variables through the hosting dashboard and ensure the service port matches the API configuration.
- **MongoDB:** use a separate deployment database and appropriate network/credential settings.
- **Razorpay:** keep the matching test key pair configured while the project remains a demonstration.

## Roadmap

- [ ] Add automated API and frontend integration tests, with GitHub Actions CI.
- [ ] Harden authentication, refresh-token handling, input validation, and session cookie policies.
- [ ] Validate prices and inventory on the server and make payment verification idempotent.
- [ ] Add customer order history, account/profile management, and an admin inventory workflow.
- [ ] Improve accessibility, loading/error states, product search, and performance measurements.
- [ ] Verify third-party asset and font licensing before commercial use.

---

Built by [Yaksh Mehta](https://github.com/YAKSHMEHTA).
