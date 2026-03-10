# BuyBuddy - E-commerce CRUD Application

A simple full-stack e-commerce website with product listing, cart functionality, and admin panel for managing products.

## Features
- Customer side:
  - View all products with images, price, stock status
  - Add to Cart (session-based – no login required)
  - Cart page: view items, update quantity, remove item, see grand total
- Admin side:
  - View all products
  - Add new product
  - Edit existing product
  - Delete product
- Responsive design using Bootstrap 5
- Images served from `public/images/` folder

## Tech Stack
- **Backend**: Node.js + Express.js
- **Frontend**: EJS templating engine + Bootstrap 5
- **Database**: MongoDB (using Mongoose)
- **Session Management**: express-session (for cart)
- **Other**: method-override (for PUT/DELETE forms)

## How to Run the Project

1. **Prerequisites**
   - Node.js installed
   - MongoDB installed & running (mongodb://127.0.0.1:27017)

2. **Installation**
   ```bash
   # Clone or unzip the project
   cd Buybuddy

   # Install dependencies
   npm install