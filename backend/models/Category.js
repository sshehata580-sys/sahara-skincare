const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            unique: true
        },
        description: {
            type: String,
            trim: true
        }
    },
    {
        id: false,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

categorySchema.virtual("products", {
    ref: "Product",
    localField: "_id",
    foreignField: "category"
});

const Category = mongoose.model("Category", categorySchema, "category");
module.exports = Category;
