# Restaurant Menu & Order API

A production-ready **Restaurant Menu & Online Ordering Management System** built as a full-stack SaaS application. Customers can browse menus, place orders, and pay online. Admins get a full dashboard to manage menu, inventory, orders, and reviews.

## Features

### Customer
- Register, login, and profile management
- Browse menu with search and category filtering
- Featured meals and best sellers
- Shopping cart and checkout
- Paystack payment integration
- Order history and cancellation
- Write reviews and rate meals
- Dark mode support

### Admin
- Dashboard with revenue, orders, and inventory stats
- Menu CRUD with Cloudinary image upload
- Inventory management with auto out-of-stock
- Order status management (state machine)
- Customer management
- Review moderation

### Backend
- JWT + refresh token authentication (HttpOnly cookies)
- Role-based access control (Admin / Customer)
- MongoDB with Mongoose ODM
- Paystack payments with webhook verification
- Nodemailer receipt emails
- Cloudinary image storage
- Zod validation, rate limiting, Helmet, CORS

---

## Folder Structure

```
restaurant-menu-order-system/
├── frontend/                 # Next.js App Router (JavaScript)
│   ├── app/
│   │   ├── (customer)/       # Customer-facing pages
│   │   └── admin/            # Admin dashboard
│   ├── components/
│   ├── hooks/
│   ├── services/
│   ├── store/                # Zustand stores
│   └── lib/
├── backend/                  # Express.js API
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── validators/
│       ├── helpers/
│       ├── database/
│       └── utils/
├── README.md
├── .gitignore
└── package.json
```

---

## Installation

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account
- Paystack account
- Gmail account with App Password (for emails)

### Setup

```bash
# Clone and install all dependencies
cd restaurant-menu-order-system
npm run install:all

# Configure backend environment
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials

# Configure frontend environment
cp frontend/.env.local.example frontend/.env.local
# Edit frontend/.env.local with your API URL and Paystack public key
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET` | Secret for access tokens |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `PAYSTACK_SECRET_KEY` | Paystack secret key |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key |
| `SMTP_USER` | Gmail address |
| `SMTP_PASS` | Gmail app password |
| `CLIENT_URL` | Frontend URL (http://localhost:3000) |
| `ADMIN_EMAIL` | Default admin email |
| `ADMIN_PASSWORD` | Default admin password |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL (http://localhost:5000/api) |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack public key |

---

## MongoDB Setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a database user with read/write permissions
3. Whitelist your IP address (or use `0.0.0.0/0` for development)
4. Copy the connection string to `MONGODB_URI` in `backend/.env`

```bash
# Seed sample menu data (optional)
npm run seed --prefix backend
```

---

## Cloudinary Setup

1. Sign up at [Cloudinary](https://cloudinary.com)
2. From your dashboard, copy Cloud Name, API Key, and API Secret
3. Add them to `backend/.env`

Images are uploaded to the `restaurant-menu` folder. Old images are automatically deleted when updating menu items.

---

## Paystack Setup

1. Create an account at [Paystack](https://paystack.com)
2. Get your test API keys from Settings → API Keys & Webhooks
3. Add `PAYSTACK_SECRET_KEY` and `PAYSTACK_PUBLIC_KEY` to backend `.env`
4. Add `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` to frontend `.env.local`
5. Set webhook URL to `https://your-api.com/api/orders/webhook/paystack`

---

## Email Setup (Gmail SMTP)

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password at [Google Account Settings](https://myaccount.google.com/apppasswords)
3. Set `SMTP_USER` to your Gmail address
4. Set `SMTP_PASS` to the generated app password

Receipt emails are sent automatically after successful payment.

---

## Running the Application

```bash
# Run both frontend and backend concurrently
npm run dev

# Or run separately:
npm run dev:backend    # http://localhost:5000
npm run dev:frontend   # http://localhost:3000
```

### Default Admin Credentials
- **Email:** admin@restaurant.com
- **Password:** Admin@123456

(Change these in `backend/.env` before deploying to production.)

---

## API Documentation

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Customer registration |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/profile` | Get user profile |

### Menu (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/menu` | List all menu items |
| GET | `/api/menu/:id` | Get menu item |
| GET | `/api/menu/search?q=` | Search menu |
| GET | `/api/menu/category/:category` | Filter by category |
| GET | `/api/menu/featured` | Featured items |
| GET | `/api/menu/bestsellers` | Best sellers |

### Menu (Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/menu` | Create menu item |
| PUT | `/api/menu/:id` | Update menu item |
| DELETE | `/api/menu/:id` | Delete menu item |
| PATCH | `/api/menu/availability/:id` | Toggle availability |
| PATCH | `/api/menu/stock/:id` | Update stock |
| PATCH | `/api/menu/featured/:id` | Toggle featured |
| PATCH | `/api/menu/bestseller/:id` | Toggle best seller |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Create order (customer) |
| GET | `/api/orders/my-orders` | Customer order history |
| GET | `/api/orders/:id` | Get order details |
| PATCH | `/api/orders/cancel/:id` | Cancel order |
| PATCH | `/api/orders/status/:id` | Update status (admin) |
| GET | `/api/orders/verify-payment?reference=` | Verify payment |
| POST | `/api/orders/webhook/paystack` | Paystack webhook |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/reviews` | Create review |
| GET | `/api/reviews/:menuId` | Get reviews for menu |
| PUT | `/api/reviews/:id` | Update review |
| DELETE | `/api/reviews/:id` | Delete review |

---

## Order Status Flow

```
pending → paid → preparing → ready → completed
pending → cancelled
paid → cancelled
```

Only valid transitions are allowed by the backend state machine.

---

## Deployment Guide

### Backend (Railway / Render / VPS)

1. Set all environment variables on your hosting platform
2. Set `NODE_ENV=production`
3. Set `CLIENT_URL` to your frontend domain
4. Run `npm start` in the backend directory
5. Configure Paystack webhook to point to your production API

### Frontend (Vercel)

1. Connect your repository to Vercel
2. Set root directory to `frontend`
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL`
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`
4. Deploy

### MongoDB Atlas
- Use a production cluster with appropriate backup settings
- Restrict IP access to your server IPs only

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js, Tailwind CSS, Zustand, React Hook Form, Zod, Framer Motion, Axios |
| Backend | Node.js, Express, Mongoose, JWT, Bcrypt, Multer |
| Database | MongoDB Atlas |
| Storage | Cloudinary |
| Payments | Paystack |
| Email | Nodemailer (Gmail SMTP) |

---

## License

MIT
