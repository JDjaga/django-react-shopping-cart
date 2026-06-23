# SimpleCart: SYSTEM DESIGN DOCUMENT

## 1. Introduction
SimpleCart is a full-stack e-commerce shopping cart application!
- Built for learning and real-world usage!
- Scalable, maintainable, and easy to deploy!

### Key Technologies:
| Layer           | Technologies                                      |
|-----------------|---------------------------------------------------|
| Frontend        | React, Vite, Tailwind CSS                         |
| Backend         | Express.js (Node.js)                              |
| Database        | MySQL                                             |
| Cache           | Redis                                             |
| Emails          | AWS SES                                           |
| Deployment      | Docker + Docker Compose + AWS EC2                 |

---

## 2. High-Level System Architecture (Diagram)

```
┌──────────────┐
│              │
│   React      │
│  Frontend    │ (Port 5173)
│              │
└──────┬───────┘
       │
       │ HTTP Requests (Vite Proxy)
       │
       ▼
┌──────────────┐
│              │
│ Express.js   │
│   Backend    │ (Port 5000)
│              │
└────┬───┬─────┘
     │   │
     │   ├───────────────┐
     │   │               │
     │   │               │
     ▼   ▼               ▼
┌──────────┐       ┌───────────┐
│  MySQL   │       │   Redis   │
│ Database │       │   Cache   │
│          │       │           │
└──────────┘       └───────────┘
     │
     │ When order placed / user registers
     ▼
┌─────────────────────┐
│  AWS SES (Email)    │
│ Send confirmation   │
└─────────────────────┘
```

### Request Flow (Step-by-Step):
Let's take "Browsing Products" as an example:

1. **React (Frontend)**: User opens http://localhost:5173
2. **Vite Proxy**: Forwards `/api/products` request to `http://localhost:5000`
3. **Express.js (Backend)**: Receives the request
4. **Checks Redis**: Do we have cached products?
   - **YES**: Return data immediately! 🚀
   - **NO**: Ask MySQL, then store in Redis for next time!
5. **MySQL**: Returns all products
6. **Response Back to React**: Products appear on screen!

---

## 3. Data Architecture & Database Design
Let's look at the MySQL tables!

### 3.1 ER Diagram (Simplified)
```
[Users] 1 ──∞ [Cart_Items]
[Users] 1 ──∞ [Orders]
[Products] 1 ──∞ [Cart_Items]
[Products] 1 ──∞ [Order_Items]
[Categories] 1 ──∞ [Products]
[Orders] 1 ──∞ [Order_Items]
```

### 3.2 Table Details
Let's look at each table!

#### Table 1: Users
Stores all registered users!
| Column         | Type         | Description                             |
|----------------|--------------|-----------------------------------------|
| id             | INT (PK)     | Unique User ID (Auto-increment)         |
| email          | VARCHAR      | User's email (Unique)                   |
| password_hash  | VARCHAR      | Hashed password (NEVER store plaintext!)|
| name           | VARCHAR      | User's full name                        |
| profile_pic    | TEXT         | Base64 encoded profile picture (Optional)|
| created_at     | DATETIME     | When user registered                    |

#### Table 2: Categories
Stores product categories!
| Column         | Type         | Description                             |
|----------------|--------------|-----------------------------------------|
| id             | INT (PK)     | Unique Category ID                      |
| name           | VARCHAR      | Category name (e.g., "Electronics")     |
| slug           | VARCHAR      | URL-friendly name (e.g., "electronics") |

#### Table 3: Products
Stores all items for sale!
| Column         | Type         | Description                             |
|----------------|--------------|-----------------------------------------|
| id             | INT (PK)     | Unique Product ID                       |
| name           | VARCHAR      | Product name                            |
| description    | TEXT         | Product description                     |
| price          | DECIMAL      | Product price                           |
| image_url      | VARCHAR      | Product image URL                       |
| category_id    | INT (FK)     | Links to `categories.id`                |
| created_at     | DATETIME     | When product was added                  |

#### Table 4: Cart Items
Stores a user's current shopping cart!
| Column         | Type         | Description                             |
|----------------|--------------|-----------------------------------------|
| id             | INT (PK)     | Unique Cart Item ID                     |
| user_id        | INT (FK)     | Links to `users.id`                     |
| product_id     | INT (FK)     | Links to `products.id`                  |
| quantity       | INT          | How many of this item in the cart?      |
| created_at     | DATETIME     | When item was added                     |

#### Table 5: Orders
Stores all placed orders!
| Column         | Type         | Description                             |
|----------------|--------------|-----------------------------------------|
| id             | INT (PK)     | Unique Order ID                         |
| user_id        | INT (FK)     | Links to `users.id`                     |
| status         | VARCHAR      | Order status (e.g., "confirmed")        |
| total          | DECIMAL      | Order total price                       |
| shipping_address| TEXT        | Where to ship the order?                |
| created_at     | DATETIME     | When order was placed                   |

#### Table 6: Order Items
Stores items from a specific order! (Denormalized so we keep history!)
| Column         | Type         | Description                             |
|----------------|--------------|-----------------------------------------|
| id             | INT (PK)     | Unique Order Item ID                    |
| order_id       | INT (FK)     | Links to `orders.id`                    |
| product_id     | INT (FK)     | Links to `products.id`                  |
| product_name   | VARCHAR      | Copy of product name at order time      |
| price          | DECIMAL      | Copy of price at order time             |
| quantity       | INT          | Quantity of this item in the order      |

---

## 4. API Routes Overview (Full List)
All routes start with `/api`!

### Auth Routes (`/api` from `routes/auth.js`)
| Method | Path           | Description                               | Auth Required? |
|--------|----------------|-------------------------------------------|----------------|
| POST   | /register      | Register a new user                       | No             |
| POST   | /login         | Login user                                | No             |
| GET    | /me            | Get current logged-in user's info         | Yes            |
| PATCH  | /me            | Update user's name and/or profile picture | Yes            |
| DELETE | /me            | Delete user's account entirely            | Yes            |

### Product Routes (`/api` from `routes/products.js`)
| Method | Path           | Description                               | Auth Required? |
|--------|----------------|-------------------------------------------|----------------|
| GET    | /categories    | Get all product categories                | No             |
| GET    | /products      | Get products (supports search & filter)   | No             |
| GET    | /products/:id  | Get single product details by ID          | No             |

### Cart Routes (`/api` from `routes/cart.js`)
| Method | Path           | Description                               | Auth Required? |
|--------|----------------|-------------------------------------------|----------------|
| GET    | /cart          | Get user's current cart                   | Yes            |
| POST   | /cart/items    | Add item to cart                          | Yes            |
| PATCH  | /cart/items/:id| Update quantity of item in cart           | Yes            |
| DELETE | /cart/items/:id| Remove item from cart                     | Yes            |
| DELETE | /cart          | Empty the entire cart                     | Yes            |

### Order Routes (`/api` from `routes/orders.js`)
| Method | Path           | Description                               | Auth Required? |
|--------|----------------|-------------------------------------------|----------------|
| GET    | /orders        | Get user's order history                  | Yes            |
| GET    | /orders/:id    | Get details of specific order             | Yes            |
| POST   | /orders        | Place a new order (checkout!)             | Yes            |

---

## 5. Caching Strategy (Redis)
What we cache, how long, and why!

| Data Type          | Cache Key Pattern          | TTL (Time To Live) | Why?                             |
|--------------------|----------------------------|--------------------|----------------------------------|
| Categories         | `categories`               | 3600s (1 hour)     | Categories change rarely         |
| Product List       | `products:[search]:[category]:[page]:[limit]` | 300s (5 mins) | Balances freshness and speed |
| Single Product     | `product:[id]`             | 600s (10 mins)     | Product details change rarely    |

### Cache Invalidation (Future Enhancement Idea):
- When you add/update/delete a product, automatically clear the product cache!

---

## 6. Email Notification Flow (AWS SES)
When does an email get sent?

### Flow 1: User Registration (Welcome Email)
1. User fills out registration form
2. React sends POST to `/api/register`
3. Backend creates user in MySQL
4. Backend calls `emailService.js`
5. `emailService.js` uses AWS SES SDK to send "Welcome to SimpleCart!" email!
6. User gets their email confirmation!

### Flow 2: Order Placement (Order Confirmation)
1. User clicks "Place Order" on checkout
2. React sends POST to `/api/orders`
3. Backend creates order in MySQL, moves items from cart to order
4. Backend calls `emailService.js`
5. `emailService.js` sends detailed email with order number and items!

---

## 7. Security Considerations
What we already do and what you can add!

### Already Implemented:
- 🔒 Passwords **hashed** using bcrypt, never stored as plaintext!
- 🔒 JWT tokens for secure authentication!
- 🔒 All protected routes require valid JWT!
- 🔒 CORS configured properly!

### Future Ideas:
- Add rate limiting!
- Add password reset via email!
- Add SSL/TLS (HTTPS) in production!
- Add input sanitization!
