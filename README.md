# Full-Stack E-Commerce Application (Next.js 15 + MongoDB)

A production-ready full-stack e-commerce application built with Next.js 15 (App Router), TypeScript, MongoDB (Mongoose), Tailwind CSS v3, and shadcn/ui.

---

## Key Features

### Storefront & Shopping Flow
- **Homepage:** Hero banner carousel, value proposition badges, category grid, featured products, new arrivals, newsletter subscription.
- **Product Catalog:** Advanced filtering (category, price range, minimum rating), sorting (newest, price low-high/high-low, popularity, rating), text search (MongoDB text index), and pagination.
- **Product Detail:** Image gallery with thumbnail selection, variant picker (size, color), stock counter, quantity selector, customer reviews with rating breakdown, and related products.
- **Persistent Cart:** State managed via Zustand with `localStorage` persistence for guest shoppers and DB syncing upon login.
- **Coupons:** Live coupon code validation (flat / percentage discounts with minimum order threshold and expiry checks).
- **Checkout:** Address selection (or plain-text new address form), Cash on Delivery (COD) payment method, and instant order creation.
- **SEO Ready:** Dynamic sitemap.xml, robots.txt, dynamic metadata, semantic HTML5 structure.

### Customer Authentication & Account Area
- **Unified Email + OTP Auth:** Customer login/registration flow via Nodemailer SMTP with 6-digit OTP codes, rate limiting (1 OTP/60s), attempt tracking (max 5 tries), and TTL auto-cleanup.
- **Customer Dashboard:** Order history with order detail views, status timeline tracking, order cancellation for `placed`/`confirmed` orders, saved address management, and product wishlist.

### Admin Panel (`/admin/*`)
- **Dashboard Metrics:** Real-time revenue charts (recharts), key performance metrics (total orders, revenue, active customers, low-stock alerts), and recent orders table.
- **Product Management:** CRUD with image upload (`/public/uploads`), variant configuration, category assignment, and stock tracking.
- **Category Management:** CRUD with parent-child category relationship.
- **Order Management:** List view with status/payment filters, status update workflow (placed → confirmed → shipped → out_for_delivery → delivered → cancelled), and manual COD payment verification.
- **Customer Management:** Account list, customer order history, and account activate/deactivate toggles.
- **Coupon & Banner Management:** Full management of promotional coupons and homepage hero carousel banners.
- **Review Moderation:** Approve, reject, or delete customer reviews with auto-recalculated product ratings.
- **Store Settings:** Configurable flat shipping fee, free shipping threshold, contact details, and store info.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Actions, Route Handlers)
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Styling:** Tailwind CSS v3 + shadcn/ui + Lucide Icons
- **State Management:** Zustand (with persist middleware)
- **Auth:** Custom JWT cookies (`admin_token` & `customer_token`)
- **Email Delivery:** Nodemailer (SMTP OTP delivery)
- **Charts:** Recharts
- **Toast System:** Sonner

---

## Environment Setup

Create a `.env` file in the root directory (refer to `.env.example`):

```env
# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Admin Seed Credentials
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@123456

# SMTP (for OTP email delivery)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_NAME=MyStore
SMTP_FROM_EMAIL=noreply@mystore.com

# OTP Config
OTP_EXPIRY_MINUTES=5
OTP_LENGTH=6

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed Admin User
Reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env` and creates/updates the admin user:
```bash
npm run seed:admin
```

### 3. Seed Demo Data (Categories, Products, Banners, Coupons)
```bash
npm run seed:demo
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront, or [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin panel.

---

## Default Demo Credentials

- **Admin Login:** `/admin/login`
  - Email: `admin@example.com` (from `.env`)
  - Password: `Admin@123456` (from `.env`)
- **Customer Login:** `/account/login`
  - Unified Email + OTP flow (OTP is logged to the console in development mode if SMTP credentials are empty).
