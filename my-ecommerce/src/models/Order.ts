import { Schema, model, models } from "mongoose";

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const statusHistorySchema = new Schema(
  {
    status: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      default: "",
    },
    updatedBy: {
      type: String,
      default: "",
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      sparse: true,
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    userId: {
      type: String,
      required: true,
    },

    customerName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    shippingAddress: {
      customerName: { type: String },
      email: { type: String },
      phone: { type: String },
      address: { type: String },
    },

    items: [
      {
        productId: {
          type: Number,
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        image: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
      },
    ],

    subtotal: {
      type: Number,
    },

    shippingFee: {
      type: Number,
      default: 0,
    },

    totalPrice: {
      type: Number,
      required: true,
    },

    total: {
      type: Number,
    },

    paymentMethod: {
      type: String,
      default: "COD",
    },

    status: {
      type: String,
      default: "PENDING",
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    deliveredAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ email: 1 });

const Order = models.Order || model("Order", orderSchema);

export default Order;
