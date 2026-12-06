const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  items: [
    {
      productId: String,
      name: String,
      price: Number,
      qty: Number,
    },
  ],
  total: Number,
  name: String,
  phone: String,
  address: String,
    shipping: {
    line1: String,
    line2: String,
    landmark: String,
    city: String,
    state: String,
    pincode: String,
  },
  paymentMethod: String,
  status: { type: String, default: "Placed" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Order", orderSchema);