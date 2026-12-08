
import mongoose, { Schema, model, models } from "mongoose";

const cartSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    productId: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

const Cart = models.Cart || model("Cart", cartSchema);

export default Cart;
