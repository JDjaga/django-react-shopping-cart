# SimpleCart — Full Stack E-Commerce

A full-stack e-commerce platform built with React.js and Node.js.
Built by **jaga**.

---

## Project Structure

```
React-project/
├── backend/        Node.js + Express REST API
└── frontend/       React + Vite frontend
```

---

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install

# Copy and fill in your environment variables
cp .env.example .env

# Start the server
npm run dev     # development (with nodemon)
npm start       # production
```

The backend runs on **http://localhost:5000**

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on **http://localhost:5173**

---

## Tech Stack

**Frontend**
- React.js (JSX)
- Vite
- Tailwind CSS
- Wouter (routing)

**Backend**
- Node.js
- Express.js
- MySQL
- JWT Authentication
- bcryptjs (password hashing)
- Redis (caching, optional)
- AWS SES (emails, optional)

---

## Features

- User registration and login (JWT auth)
- Product catalog with category filtering and search
- Shopping cart (add, update, remove items)
- Order placement and order history
- User profile with profile picture upload
- Responsive, mobile-friendly UI

---

## Database Tables

- `users` — registered users
- `categories` — product categories
- `products` — product catalog
- `cart_items` — user cart items
- `orders` — placed orders
- `order_items` — items within each order

---

## API Routes

| Method | Route                  | Description                 |
|--------|------------------------|-----------------------------|
| POST   | /api/register          | Register user               |
| POST   | /api/login             | Login user                  |
| GET    | /api/me                | Current user (auth required)|
| PATCH  | /api/me                | Update user profile         |
| DELETE | /api/me                | Delete user account         |
| GET    | /api/categories        | List categories             |
| GET    | /api/products          | List products               |
| GET    | /api/products/:id      | Product detail              |
| GET    | /api/cart              | Get cart (auth required)    |
| POST   | /api/cart/items        | Add to cart (auth required) |
| PATCH  | /api/cart/items/:id    | Update quantity             |
| DELETE | /api/cart/items/:id    | Remove item from cart       |
| DELETE | /api/cart              | Empty cart                  |
| GET    | /api/orders            | Order history               |
| POST   | /api/orders            | Place order                 |
| GET    | /api/orders/:id        | Order detail                |
