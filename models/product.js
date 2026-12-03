const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  info: String,
  image: String,
  icon: String,
});

module.exports = mongoose.model("Product", productSchema);