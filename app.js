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

main()
.then( () => {
 console.log("connected sucessfilly");
})
.catch((err) =>{
  console.log(err);
});

async function main(){
  await mongoose.connect('mongodb://127.0.0.1:27017/PlantCare');
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended : true}) );
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
app.use(session({
  secret: "plantcare-secret",
  resave: false,
  saveUninitialized: false,
}));

app.use((req, res, next) => {
  res.locals.currentUser = req.session.userName || null;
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
    return res.send("Email galat hai. <a href='/login'>Wapas jao</a>");
  }

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return res.send("Password galat hai. <a href='/login'>Wapas jao</a>");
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
  const products = await Product.find({});
  res.render("listings/shop", { products });
});



// About route
app.get("/about", (req, res) => {
  res.render("listings/about");
});


//cart route
app.get("/cart", (req, res) => {
  const items = [
    { name: "Nitrogen mix", price: 299, qty: 1 },
    { name: "Organic compost", price: 199, qty: 2 },
  ];
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  res.render("listings/cart", { items, total });
});


//order-success route
app.get("/order-success", (req, res) => {
  res.render("listings/order-success");
});

app.listen(8080, () =>{
  console.log("server is listening");
});
