import { Schema, model, models } from "mongoose";

const revenueEntrySchema = new Schema(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

revenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });
revenueEntrySchema.index({ createdAt: -1 });

const RevenueEntry =
  models.RevenueEntry || model("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
