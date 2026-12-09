# 🛒 MyStore – Full-Stack E-Commerce Application

A modern full-stack e-commerce application built with **Next.js 15, TypeScript, MongoDB, and Tailwind CSS**. MyStore provides a complete online shopping experience with customer authentication, product management, order processing, and a powerful admin dashboard.

## 🚀 Features

### 🛍️ Storefront & Shopping

- Responsive homepage with hero banners, categories, featured products, and new arrivals.
- Product catalog with search, filtering, sorting, and pagination.
- Product details with image gallery, variants, stock availability, and customer reviews.
- Persistent shopping cart using Zustand and localStorage.
- Cart synchronization with the database after customer login.
- Coupon validation with discount and expiry checks.
- Checkout with address selection and Cash on Delivery (COD).
- Customer order history, order tracking, and cancellation.
- Wishlist and saved address management.

### 🔐 Authentication & Security

- Customer login and registration using email OTP.
- Six-digit OTP verification with expiry and attempt limits.
- OTP rate limiting to prevent excessive requests.
- Separate authentication for customers and administrators.
- JWT-based authentication using HTTP-only cookies.
- Admin account seeding through environment variables.

### ⚙️ Admin Dashboard

- Dashboard with revenue, order, customer, and inventory metrics.
- Product CRUD with image uploads, variants, and stock management.
- Category management with parent-child relationships.
- Order management with status updates and COD payment verification.
- Customer management with account activation and deactivation.
- Coupon and promotional banner management.
- Customer review moderation.
- Store settings for shipping fees, free shipping thresholds, and contact details.

### 🔎 SEO & Performance

- Dynamic sitemap.xml and robots.txt.
- Dynamic metadata for pages.
- Semantic HTML5 structure.
- Server-side rendering capabilities through Next.js App Router.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 15 | Full-stack React framework |
| TypeScript | Type-safe development |
| MongoDB | NoSQL database |
| Mongoose | MongoDB ODM |
| Tailwind CSS v3 | Styling |
| shadcn/ui | UI components |
| Zustand | State management |
| JWT | Authentication |
| Nodemailer | Email OTP delivery |
| Recharts | Dashboard charts |
| Sonner | Toast notifications |
| Lucide Icons | Icons |

## 🏗️ Application Architecture

The application is built using the Next.js App Router.

- **Frontend:** React components styled with Tailwind CSS and shadcn/ui.
- **Backend:** Next.js Server Actions and Route Handlers.
- **Database:** MongoDB with Mongoose models.
- **Authentication:** Separate customer and admin JWT cookies.
- **State Management:** Zustand for client-side cart state, with localStorage persistence.
- **Email Service:** Nodemailer for OTP delivery.

### Authentication Flow

1. Customer enters their email address.
2. The application generates and sends a six-digit OTP.
3. Customer verifies the OTP.
4. The application creates or authenticates the customer account.
5. A JWT is issued in an HTTP-only cookie.
6. The customer can access protected account features.

### Order Flow

1. Customer browses products and adds items to the cart.
2. Customer selects or enters a delivery address.
3. The application validates the cart, stock, and applicable coupon.
4. Customer places an order using Cash on Delivery.
5. The order is created and becomes available in the admin dashboard.
6. The administrator updates the order status.
7. The customer can track the order from their account.

## 🗄️ Database Design

The application uses MongoDB with Mongoose.

| Collection | Purpose |
|---|---|
| Users | Customer account information |
| Admins | Administrator accounts |
| Products | Product details, pricing, variants, and stock |
| Categories | Product categories and hierarchy |
| Orders | Order items, address, totals, and status |
| Coupons | Discount rules and validity |
| Reviews | Customer ratings and feedback |
| Banners | Homepage promotional banners |
| Addresses | Saved customer addresses |
| Wishlists | Customer wishlist items |
| Settings | Store configuration |

*Note: Collection names are descriptive. Update them to match the actual Mongoose model names used in your project.*

## 📸 Screenshots

Add screenshots of your actual application here.

### Storefront

| Homepage | Product Listing |
|---|---|
| Add homepage screenshot here | Add product listing screenshot here |

### Shopping Experience

| Product Details | Cart & Checkout |
|---|---|
| Add product details screenshot here | Add cart or checkout screenshot here |

### Admin Dashboard

| Dashboard | Product Management |
|---|---|
| Add dashboard screenshot here | Add product management screenshot here |

To add screenshots, create a `screenshots` folder in your repository and place your images inside it.

Example:

```markdown
![MyStore Homepage](screenshots/homepage.png)
```

## ⚙️ Getting Started

### Prerequisites

- Node.js (compatible with your Next.js version)
- MongoDB local installation or MongoDB Atlas
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/hiteshkanjariya/Mystore.git
cd Mystore
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory.

```env
# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce

# JWT
JWT_SECRET=your-secure-jwt-secret
JWT_EXPIRES_IN=7d

# Admin Seed Credentials
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-this-password

# SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_NAME=MyStore
SMTP_FROM_EMAIL=noreply@mystore.com

# OTP Configuration
OTP_EXPIRY_MINUTES=5
OTP_LENGTH=6

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

**Important:** Never commit your actual `.env` file or expose passwords, JWT secrets, SMTP credentials, or other sensitive information.

### 4. Seed Admin User

```bash
npm run seed:admin
```

This command creates or updates the administrator account using the configured environment variables.

### 5. Seed Demo Data

```bash
npm run seed:demo
```

This command populates demo categories, products, banners, and coupons.

### 6. Start the Development Server

```bash
npm run dev
```

Open the application:

- Storefront: http://localhost:3000
- Admin Login: http://localhost:3000/admin/login

## 🔑 Demo Access

For demonstration purposes, you can configure a demo administrator account using the environment variables.

| Field | Value |
|---|---|
| Admin Email | Configure using `ADMIN_EMAIL` |
| Admin Password | Configure using `ADMIN_PASSWORD` |

Do not publish real credentials. Use a separate demo environment with restricted permissions if providing public access.

## 🧪 Testing

Testing instructions and commands should be added based on the test framework configured in the project.

Recommended areas to test:

- Customer OTP authentication and expiry.
- Product search, filtering, and pagination.
- Cart persistence and synchronization.
- Coupon validation and discount calculations.
- Order creation and stock validation.
- Admin authorization and order status updates.
- Customer account access and order cancellation.

## 🔒 Security Considerations

- Store secrets in environment variables.
- Use secure HTTP-only cookies for authentication.
- Validate and sanitize user input.
- Enforce authorization on protected admin and customer operations.
- Validate product prices, stock, and coupon eligibility on the server.
- Never trust client-provided order totals.
- Apply appropriate rate limiting to authentication endpoints.
- Restrict uploaded file types and sizes.
- Avoid exposing sensitive customer information.

## 📈 Future Improvements

- Online payment gateway integration.
- Automated email notifications for order updates.
- Product recommendation system.
- Automated testing with Jest or Vitest.
- CI/CD pipeline and automated deployment.
- Enhanced analytics and reporting.
- Docker-based deployment.

## 👨‍💻 Author

**Hitesh Kanjariya**

Full Stack Developer | MERN Stack | Next.js | Node.js

- GitHub: [@hiteshkanjariya](https://github.com/hiteshkanjariya)
- LinkedIn: [Add your LinkedIn profile](YOUR_LINKEDIN_URL)
- Portfolio: [Add your portfolio](YOUR_PORTFOLIO_URL)

## 📄 License

Add the license used by this project. If no license has been selected, do not claim that the project is open-source under a particular license.
