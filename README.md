# ShopNow

A full-stack e-commerce web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **MongoDB (Mongoose)**, featuring product browsing, persistent shopping cart management, order checkout, JWT authentication, and contact message storage.

---

## Features

- **Product Catalog & Category Browsing**
  - Fetches live product data and categories from the [DummyJSON Products API](https://dummyjson.com/docs/products).
  - Supports browsing all products (`/product`), filtering by category (`/product/[category]`), viewing category lists (`/categories`), and inspecting individual product details (`/product/[category]/[id]`).
- **Persistent Shopping Cart & Guest-to-User Merge**
  - React Context (`CartContext`) backed by `/api/cart` and `localStorage` fallback.
  - Tracks guest carts via an `httpOnly` `cart-session-id` cookie and automatically merges guest items into the authenticated user's cart upon sign-in.
  - Allows adding catalog products or custom items, adjusting quantities, removing items, and clearing the cart on `/items`.
- **Checkout & Order Creation**
  - Calculates subtotal, shipping (`$0` on orders of `$50` or more, otherwise `$9.99`), and `8%` tax.
  - Persists confirmed orders to MongoDB via `/api/orders` and clears the active cart.
- **JWT Authentication & Protected Routes**
  - User registration and login powered by `bcryptjs` password hashing and `jose` HS256 JWT tokens stored in an `httpOnly` `auth-token` cookie.
  - Route protection in `src/proxy.ts` and server-side session verification on `/dashboard` (redirects unauthenticated users to `/login`).
  - Includes a local file fallback (`.data/users.json`) for user records when MongoDB is unavailable during development.
- **Contact Form Persistence**
  - Validates and saves customer inquiries (`firstName`, `lastName`, `email`, `subject`, `message`) to MongoDB via `/api/contact`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js `16.3.4` (App Router) |
| **UI** | React `19.2.8`, TypeScript `^5`, Tailwind CSS `^4` |
| **Database** | MongoDB with Mongoose `^9.12.3` |
| **Authentication** | `jose` `^6.2.18` (HS256 JWT), `bcryptjs` `^3.0.3` |
| **Linting** | ESLint `^9`, `eslint-config-next` `16.3.4` |

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts      # POST: Authenticate user & set auth-token cookie
│   │   │   ├── logout/route.ts     # POST: Clear auth-token cookie
│   │   │   ├── me/route.ts         # GET: Fetch current authenticated user
│   │   │   └── signup/route.ts     # POST: Register user & issue JWT cookie
│   │   ├── cart/route.ts           # GET, POST, PATCH, DELETE: Manage cart items
│   │   ├── contact/route.ts        # POST: Save contact form submissions
│   │   └── orders/route.ts         # GET, POST: List & create orders
│   ├── categories/page.tsx         # All product categories
│   ├── contact/page.tsx            # Contact support form
│   ├── dashboard/page.tsx          # Protected user dashboard
│   ├── items/page.tsx              # Cart management, custom items & checkout
│   ├── login/page.tsx              # User login page
│   ├── product/[[...slug]]/page.tsx# All products, category view & product detail
│   ├── signup/page.tsx             # User registration page
│   ├── globals.css                 # Global styles and theme variables
│   ├── layout.tsx                  # Root layout with CartProvider, Navbar & Footer
│   └── page.tsx                    # Storefront home page
├── components/
│   ├── AddToCartButton.tsx         # Add-to-cart button with stock awareness
│   ├── Footer.tsx                  # Site footer
│   ├── LogoutButton.tsx            # Session sign-out action
│   └── Navbar.tsx                  # Navigation bar with live cart badge & user state
├── context/
│   └── CartContext.tsx             # Client-side cart state & API sync
├── lib/
│   ├── auth/
│   │   ├── get-user.ts             # Server helper to read & verify auth-token cookie
│   │   ├── jwt.ts                  # JWT sign & verify utilities (jose)
│   │   └── password.ts             # Password hashing & verification (bcryptjs)
│   ├── api.ts                      # Fetch helper
│   ├── cart-owner.ts               # Resolves user vs. guest cart ownership keys
│   └── db.ts                       # Cached MongoDB connection helper
├── models/
│   ├── cart.ts                     # Cart Mongoose schema
│   ├── contact.ts                  # Contact Mongoose schema
│   ├── order.ts                    # Order Mongoose schema
│   └── user.ts                     # User Mongoose schema (+ local dev fallback)
└── proxy.ts                        # Route protection proxy for /dashboard & /admin
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string)

### 1. Clone the Repository

```bash
git clone https://github.com/Jalak-Palan/ShopNow.git
cd ShopNow
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/shopnow
JWT_SECRET=your-super-secret-jwt-key-at-least-32-chars
```

> **Note:** If `MONGODB_URI` is omitted, the app defaults to `mongodb://127.0.0.1:27017/shopnow`. Be sure to set a strong `JWT_SECRET` in production.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the application for production |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint checks across the codebase |

---

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Storefront home page with featured categories and highlights |
| `/product` | Catalog view displaying products |
| `/product/[category]` | Products filtered by category slug |
| `/product/[category]/[id]` | Individual product details and add-to-cart |
| `/categories` | Full list of available product categories |
| `/items` | Shopping cart, custom item form, order summary, and checkout |
| `/contact` | Customer inquiry form |
| `/login` | Sign-in page |
| `/signup` | Account creation page |
| `/dashboard` | Protected user dashboard displaying authenticated session details |

---

## API Endpoints

| Endpoint | Methods | Description |
| --- | --- | --- |
| `/api/auth/signup` | `POST` | Register a new user account and set `auth-token` cookie |
| `/api/auth/login` | `POST` | Validate credentials and set `auth-token` cookie |
| `/api/auth/logout` | `POST` | Clear the `auth-token` cookie |
| `/api/auth/me` | `GET` | Return the currently authenticated user |
| `/api/cart` | `GET`, `POST`, `PATCH`, `DELETE` | Fetch, add, update quantities, remove, or clear cart items |
| `/api/orders` | `GET`, `POST` | Retrieve order history or place a new order from the cart |
| `/api/contact` | `POST` | Store a contact form submission |
