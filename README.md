# Sahara Skincare

A full-stack MERN online shop for desert-friendly skincare. Customers can browse, search and filter products, add them to a cart or wishlist, place cash-on-delivery orders, review products and download PDF invoices. Admins manage categories, products and orders from a dashboard with sales charts.

**Advanced Programming – 12th Project**

- **Demo video:** <paste your video link here>
- **Postman collection:** [`postman/Sahara-Skincare.postman_collection.json`](postman/Sahara-Skincare.postman_collection.json)

## Tech stack

| Part | Technologies |
| --- | --- |
| Database | MongoDB, Mongoose |
| Backend | Node.js, Express 5, JWT (jsonwebtoken), bcryptjs, multer, pdfkit, nodemailer, helmet, cors, express-rate-limit |
| Frontend | React 19, Vite, React Router 7, axios, recharts |

## Project structure

```
backend/          Express REST API: models, routes, controllers, middleware
frontend/         React + Vite website
postman/          Postman collection with a request for every endpoint
product-photos/   The product photos used in the shop
```

## Setup

**You need:** Node.js 18 or newer, and a MongoDB database (local MongoDB or a free MongoDB Atlas cluster).

### 1. Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your own values:

```
PORT=3000
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<any long random text>
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=<your Ethereal username>
SMTP_PASS=<your Ethereal password>
```

Free test email accounts for `SMTP_USER` and `SMTP_PASS`: https://ethereal.email (click **Create Ethereal Account**).

Fill the database with sample data, then start the server:

```bash
npm run seed
npm run dev
```

The API runs on http://localhost:3000.

> **Warning:** `npm run seed` deletes everything in the database `MONGO_URI` points to, then adds the sample categories, products and test accounts.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```
VITE_API_URL=http://localhost:3000/api
```

Then start the website:

```bash
npm run dev
```

Open http://localhost:5173.

## Test accounts

The seed creates these accounts (test passwords only):

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@sahara.test | 123456 |
| Customer | mona@sahara.test | 123456 |

## API testing with Postman

1. In Postman, click **Import** and choose `postman/Sahara-Skincare.postman_collection.json`.
2. Start the backend.
3. Send **Auth → Login as customer**, then type the admin account above in **Login as admin** and send it. The tokens are saved by themselves.
4. Send **Categories → Create category** and **Products → Create product** (choose a photo in the `image` row).
5. Right-click the collection → **Run collection** to send the rest. Send the **Clean up** folder last.

## Features

| # | Feature | Where |
| --- | --- | --- |
| 1 | Register with name, email and password (passwords hashed with bcrypt) | `authController.js`, `RegisterPage.jsx` |
| 2 | Login with JWT, logout, protected pages | `authMiddleware.js`, `LoginPage.jsx`, `ProtectedRoute.jsx` |
| 3 | Product management for admins: add, edit, delete | `productController.js`, `AdminProducts.jsx` |
| 4 | Filter by category and price, sort by newest or price | `productController.js`, `ShopPage.jsx` |
| 5 | Search products by name | `productController.js`, `ShopPage.jsx` |
| 6 | Pagination | `productController.js`, `Pagination.jsx` |
| 7 | Categories, linked to products | `categoryController.js`, `Category.js`, `AdminCategories.jsx` |
| 8 | Product photo upload (jpeg, png, webp, up to 10 MB) | `uploadMiddleware.js`, `AdminProducts.jsx` |
| 9 | Shopping cart, saved in the browser | `CartReducer.jsx`, `cartContext.jsx`, `CartPage.jsx` |
| 10 | Checkout with shipping address, stock checked on the server | `orderController.js`, `CheckOut.jsx` |
| 11 | Order history and order details | `orderController.js`, `OrderPage.jsx`, `OrderDetails.jsx` |
| 12 | Admin order management: search, status changes | `orderController.js`, `AdminOrders.jsx` |
| 13 | Wishlist, saved in the user's account | `wishlistController.js`, `WishlistContext.jsx`, `WishlistPage.jsx` |
| 14 | Product reviews and average rating | `reviewController.js`, `Review.js`, `Reviews.jsx` |
| 15 | Form validation with a clear message under each field | models, controllers, `errorMiddleware.js`, `FieldError.jsx` |
| 16 | Admin dashboard: total sales, orders and top products chart | `statsController.js`, `AdminPage.jsx` |
| 17 | PDF invoice download | `createInvoice.js`, `OrderDetails.jsx` |
| 18 | Order confirmation email | `sendOrderEmail.js` |
| 19 | Security: helmet, CORS, login rate limit, hashed passwords | `server.js`, `authRoutes.js` |
| 20 | Dark mode, remembered between visits | `ThemeContext.jsx`, `ThemeToggle.jsx`, `index.css` |

Every page also has loading messages, clear error messages, keyboard focus outlines and a layout that works on phones.

## API endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/categories` | Public |
| GET | `/api/categories/:id` | Public |
| POST, PUT, DELETE | `/api/categories`, `/api/categories/:id` | Admin |
| GET | `/api/products` (`search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`, `stock`) | Public |
| GET | `/api/products/:id` | Public |
| POST, PUT, DELETE | `/api/products`, `/api/products/:id` | Admin |
| GET | `/api/products/:id/reviews` | Public |
| POST | `/api/products/:id/reviews` | Logged in |
| GET, POST, DELETE | `/api/wishlist`, `/api/wishlist/:productId` | Logged in |
| POST | `/api/orders` | Logged in |
| GET | `/api/orders/mine` | Logged in |
| GET | `/api/orders/:id`, `/api/orders/:id/invoice` | Owner or admin |
| GET | `/api/orders` (`search`, `page`) | Admin |
| PATCH | `/api/orders/:id/status` | Admin |
| GET | `/api/orders/stats` | Admin |
