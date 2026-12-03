require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/product");

const products = [
  { name: "Urea (Nitrogen)", image: "/image/products/urea.png", info: "For yellow older leaves and slow leafy growth.", price: 199 },
  { name: "NPK 19-19-19", image: "/image/products/npk.png", info: "Balanced feed for weak, pale plants of all types.", price: 349 },
  { name: "Bloom Booster (NPK 10-52-10)", image: "/image/products/bloom-booster.png", info: "High phosphorus feed to help plants flower.", price: 379 },
  { name: "Bone Meal", image: "/image/products/bone-meal.png", info: "Phosphorus and calcium for strong roots and blooms.", price: 299 },
  { name: "Potash (MOP)", image: "/image/products/potash.png", info: "For brown leaf edges and better fruit quality.", price: 279 },
  { name: "Vermicompost", image: "/image/products/vermicompost.png", info: "Organic compost that improves soil and overall health.", price: 249 },
  { name: "Cow Dung Manure", image: "/image/products/cow-dung.png", info: "Traditional organic manure for all garden plants.", price: 149 },
  { name: "Neem Cake", image: "/image/products/neem-cake.png", info: "Organic soil feed that also helps keep root pests away.", price: 229 },
  { name: "Mustard Cake", image: "/image/products/mustard-cake.png", info: "Organic nitrogen source for yellowing and weak growth.", price: 219 },
  { name: "Seaweed Extract", image: "/image/products/seaweed.png", info: "Liquid booster for tired or stressed plants.", price: 399 },
  { name: "Epsom Salt", image: "/image/products/epsom-salt.png", info: "Magnesium for leaves yellow between the veins.", price: 189 },
  { name: "Gypsum", image: "/image/products/gypsum.png", info: "Calcium for dark spots at the bottom of fruits like tomato.", price: 169 },
  { name: "Humic Acid", image: "/image/products/humic-acid.png", info: "Improves root growth and nutrient uptake.", price: 359 },
  { name: "Iron Chelate", image: "/image/products/iron-chelate.png", info: "For new leaves turning yellow while veins stay green.", price: 329 },
  { name: "Micronutrient Mix", image: "/image/products/micronutrient.png", info: "Zinc, iron, boron and more for general deficiency.", price: 319 },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URL);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("Products added:", products.length);
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.log(err);
  process.exit(1);
});