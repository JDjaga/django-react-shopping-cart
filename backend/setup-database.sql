-- SimpleCart MySQL Database Setup Script
-- Run this script in MySQL to create the database and tables

CREATE DATABASE IF NOT EXISTS jaga_db;
USE jaga_db;

-- Drop existing tables in reverse order to avoid foreign key issues
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  profile_pic VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL
);

-- Products table
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image_url VARCHAR(500),
  category_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Cart items table
CREATE TABLE cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT DEFAULT 1 NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  UNIQUE KEY unique_cart_item (user_id, product_id)
);

-- Orders table
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  total DECIMAL(10, 2) NOT NULL,
  shipping_address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Order items table
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Insert sample categories with explicit IDs starting from 101
INSERT INTO categories (id, name, slug) VALUES 
(101, 'Electronics', 'electronics'),
(102, 'Clothing', 'clothing'),
(103, 'Books', 'books'),
(104, 'Home & Garden', 'home-garden'),
(105, 'Sports', 'sports');

-- Insert sample products with explicit IDs starting from 201
INSERT INTO products (id, name, description, price, image_url, category_id) VALUES
(201, 'Wireless Headphones', 'High-quality wireless headphones with noise cancellation', 149.99, 'https://via.placeholder.com/300', 101),
(202, 'Laptop Stand', 'Ergonomic aluminum laptop stand', 49.99, 'https://via.placeholder.com/300', 101),
(203, 'Cotton T-Shirt', '100% cotton comfortable t-shirt', 19.99, 'https://via.placeholder.com/300', 102),
(204, 'Running Shoes', 'Lightweight running shoes for athletes', 89.99, 'https://via.placeholder.com/300', 105),
(205, 'JavaScript Book', 'Complete guide to JavaScript programming', 34.99, 'https://via.placeholder.com/300', 103),
(206, 'Garden Tools Set', 'Complete set of essential garden tools', 39.99, 'https://via.placeholder.com/300', 104);
