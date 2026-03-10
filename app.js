const express = require("express");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const session = require("express-session");
const path = require("path");

const app = express();

// MongoDB connect
mongoose.connect("mongodb://127.0.0.1:27017/buybuddy")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("MongoDB Error:", err));

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));
app.use(session({
  secret: "buybuddysecret123",
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// Cart available in all views
app.use((req, res, next) => {
  if (!req.session.cart) req.session.cart = [];
  res.locals.cart = req.session.cart;
  res.locals.cartCount = req.session.cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
  next();
});

// Models
const Product = require("./models/product");

// Home → redirect to products
app.get("/", (req, res) => res.redirect("/products"));

// All products (customer shop page)
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.render("products/index", { products });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Single product detail (if needed)
app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send("Product not found");
    res.render("products/show", { product });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// ────────────── Cart Routes ──────────────

// Add to cart
app.post("/cart/add/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send("Product not found");

    const quantity = parseInt(req.body.quantity) || 1;

    const existing = req.session.cart.find(item => item.id === product._id.toString());

    if (existing) {
      existing.quantity += quantity;
    } else {
      req.session.cart.push({
        id: product._id.toString(),
        name: product.name,
        price: Number(product.price),
        image: product.image,
        quantity
      });
    }

    req.session.save(() => res.redirect("/cart"));
  } catch (err) {
    console.error(err);
    res.status(500).send("Error adding to cart");
  }
});

// View cart
app.get("/cart", (req, res) => {
  let total = req.session.cart.reduce((sum, item) => {
    return sum + (Number(item.price) * (item.quantity || 1));
  }, 0);

  res.render("cart/cart", { cart: req.session.cart, total });
});

// Update quantity
app.post("/cart/update/:id", (req, res) => {
  const item = req.session.cart.find(i => i.id === req.params.id);
  if (item) {
    if (req.body.action === "increase") item.quantity += 1;
    if (req.body.action === "decrease" && item.quantity > 1) item.quantity -= 1;
  }
  req.session.save(() => res.redirect("/cart"));
});

// Remove item
app.post("/cart/remove/:id", (req, res) => {
  req.session.cart = req.session.cart.filter(item => item.id !== req.params.id);
  req.session.save(() => res.redirect("/cart"));
});

// ────────────── Admin Routes ──────────────

// Admin products list
app.get("/admin/products", async (req, res) => {
  const products = await Product.find();
  res.render("admin/index", { products });
});

// Add product form
app.get("/admin/products/new", (req, res) => {
  res.render("admin/new");
});

// Add product (POST)
app.post("/admin/products", async (req, res) => {
  try {
    const { name, price, description, image, stock } = req.body;
    await Product.create({
      name,
      price: Number(price),
      description,
      image,
      stock: Number(stock) || 0
    });
    res.redirect("/admin/products");
  } catch (err) {
    res.status(500).send("Error adding product");
  }
});

// Edit product - show form
app.get("/admin/products/:id/edit", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send("Product not found");
    res.render("admin/edit", { product });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Update product (PUT)
app.put("/admin/products/:id", async (req, res) => {
  try {
    const { name, price, description, image, stock } = req.body;
    await Product.findByIdAndUpdate(req.params.id, {
      name,
      price: Number(price),
      description,
      image,
      stock: Number(stock) || 0
    });
    res.redirect("/admin/products");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating product");
  }
});

// Delete product
app.delete("/admin/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.redirect("/admin/products");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting product");
  }
});

// 404 last mein
app.use((req, res) => {
  res.status(404).send("Page Not Found");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});