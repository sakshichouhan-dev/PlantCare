require("dotenv").config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
// const Listing = require("./model/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const Product = require("./models/product");
const bcrypt = require("bcryptjs");
const User = require("./models/user");
const session = require("express-session");
const Order = require("./models/order");

main()
.then( () => {
 console.log("connected successfully");
})
.catch((err) =>{
  console.log(err);
});

async function main(){
await mongoose.connect(process.env.MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended : true}) );
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
}));


app.use((req, res, next) => {
  res.locals.currentUser = req.session.userName || null;
  res.locals.cartCount = (req.session.cart || []).reduce((sum, i) => sum + i.qty, 0);
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});


app.get("/", (req,res) =>{
  res.render("listings/index");
});


// Scan route
app.get("/scan", (req, res) => {
   res.render("listings/scan");
});


// Results route
app.get("/results", (req, res) => {
  const result = {
    plantName: "Tomato plant",
    scientificName: "Solanum lycopersicum",
    health: "Nitrogen deficiency",
    fertilizer: { name: "Nitrogen mix", price: 299 },
  };
  res.render("listings/results", { result });
});


// login and signup routes
app.get("/login", (req, res) => {
  res.render("listings/login");

  app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.send("Email not found. <a href='/login'>Try again</a>");
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return res.send("Wrong password. <a href='/login'>Try again</a>");
  }

  req.session.userId = user._id;
  req.session.userName = user.name;
  res.redirect("/");
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});
});

app.get("/signup", (req, res) => {
  res.render("listings/signup");
  app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.send("Yeh email pehle se registered hai. <a href='/login'>Login karo</a>");
  }

  const hash = await bcrypt.hash(password, 10);
  await User.create({ name, email, password: hash });
  res.redirect("/login");
});
});


// Shop route
app.get("/shop", async (req, res) => {
  const q = (req.query.q || "").trim();
  let filter = {};
  if (q) {
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter = { name: { $regex: safe, $options: "i" } };
  }
  const products = await Product.find(filter);
  res.render("listings/shop", { products, q });
});



// About route
app.get("/about", (req, res) => {
  res.render("listings/about");
});


//cart route
app.get("/cart", (req, res) => {
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  res.render("listings/cart", { cart, total });
});


//cart update route
app.post("/cart/add/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.redirect("/shop");

  if (!req.session.cart) req.session.cart = [];

  const id = String(product._id);
  const item = req.session.cart.find((i) => i.productId === id);

  if (item) {
    item.qty += 1;
  } else {
    req.session.cart.push({
      productId: id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1,
    });
  }

  req.session.flash = `${product.name} added to cart`;
  res.redirect(req.get("Referer") || "/shop");
});


//
app.get("/checkout", (req, res) => {
  if (!req.session.userId) return res.redirect("/login");

  const cart = req.session.cart || [];
  if (cart.length === 0) return res.redirect("/cart");

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  res.render("listings/checkout", { cart, total });
});


//logout route
app.get("/favicon.ico", (req, res) => {
  res.type("image/svg+xml");
  res.sendFile(path.join(__dirname, "public", "image", "leaf.svg"));
});


//order-success route
app.post("/order", async (req, res) => {
  if (!req.session.userId) return res.redirect("/login");

  const cart = req.session.cart || [];
  if (cart.length === 0) return res.redirect("/cart");

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const order = await Order.create({
    user: req.session.userId,
    items: cart.map((i) => ({
      productId: i.productId,
      name: i.name,
      price: i.price,
      qty: i.qty,
    })),
    total,
    name: req.body.name,
    phone: req.body.phone,
       shipping: {
      line1: req.body.line1,
      line2: req.body.line2,
      landmark: req.body.landmark,
      city: req.body.city,
      state: req.body.state,
      pincode: req.body.pincode,
    },
    paymentMethod: req.body.paymentMethod,
  });

  req.session.cart = [];
  res.redirect(`/order-success/${order._id}`);
});

app.get("/order-success/:id", async (req, res) => {
  if (!req.session.userId) return res.redirect("/login");

  try {
    const order = await Order.findById(req.params.id);
    if (!order || String(order.user) !== String(req.session.userId)) {
      return res.redirect("/shop");
    }
    res.render("listings/order-success", { order });
  } catch (err) {
    res.redirect("/shop");
  }
});

//my-orders route
app.get("/my-orders", async (req, res) => {
  if (!req.session.userId) return res.redirect("/login");

  const orders = await Order.find({ user: req.session.userId }).sort({ createdAt: -1 });
  res.render("listings/my-orders", { orders });
});

app.listen(8080, () =>{
  console.log("server is listening");
});
