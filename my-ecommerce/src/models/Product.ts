import mongoose, { Schema, model, models } from "mongoose";

const productSchema = new Schema(
    {
        id: {
            type: Number,
            required: true,
            unique: true,
        },
        name: {
            type: String,
            required: true,
        },

        price: {
            type: Number,
            required: true,
        },

        description: {
            type: String,
            required: true,
        },

        image: {
            type: String,
            required: true,
        },

        category: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const Product = models.Product || model("Product", productSchema);

export default Product;