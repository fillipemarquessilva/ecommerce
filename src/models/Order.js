const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        title: String,
        unitPriceCents: Number,
        qty: Number,
        image: String
      }
    ],
    totalCents: { type: Number, required: true },
    status: { type: String, enum: ["PENDING", "PAID", "CANCELED"], default: "PENDING" },
    stripeSessionId: { type: String },
    stripePaymentIntent: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", OrderSchema);
