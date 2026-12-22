const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true
                },
                name: { type: String, required: true },
                price: { type: Number, required: true },
                qty: { type: Number, required: true, min: 1 }
            }
        ],
        total: { type: Number, required: true },
        shippingAddress: {
            fullName: { type: String, required: [true, "Full name is required"], trim: true },
            phone: {
                type: String,
                required: [true, "Phone is required"],
                trim: true,
                // Remove spaces and dashes: "010 1234 5678" -> "01012345678"
                set: (value) => (typeof value === "string" ? value.replace(/[\s-]/g, "") : value),
                // An Egyptian mobile number: 010, 011, 012 or 015, then 8 more digits
                match: [/^01[0125]\d{8}$/, "Write an Egyptian mobile number, such as 01012345678"]
            },
            address: { type: String, required: [true, "Address is required"], trim: true },
            city: { type: String, required: [true, "City is required"], trim: true }
        },
        status: {
            type: String,
            enum: ["pending", "paid", "shipped", "delivered", "cancelled"],
            default: "pending"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);