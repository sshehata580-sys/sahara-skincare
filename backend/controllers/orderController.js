const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const createInvoice = require("../createInvoice");
const sendOrderEmail = require("../sendOrderEmail");

// Take the quantity out of the stock, only if there is enough
const takeFromStock = async (productId, qty) => {
    if (!mongoose.isValidObjectId(productId) || !Number.isInteger(qty) || qty < 1) {
        return { message: "Invalid item in the cart" };
    }

    const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } }
    );
    if (product) return { product };

    // It didn't work: find out why
    const existing = await Product.findById(productId);
    return {
        message: existing
            ? `Only ${existing.stock} left of ${existing.name}`
            : "A product in your cart is no longer available"
    };
};



// Put the quantities back if the order fails
const returnToStock = async (orderItems) => {
    for (const item of orderItems) {
        await Product.updateOne({ _id: item.product }, { $inc: { stock: item.qty } });
    }
};

// POST - Place an order
const createOrder = async (req, res, next) => {
    const orderItems = [];
    try {
        const { items, shippingAddress } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: "Your cart is empty" });
        }

        for (const item of items) {
            const { product, message } = await takeFromStock(item.product, item.qty);
            if (message) {
                await returnToStock(orderItems);
                return res.status(400).json({ message });
            }
            // The name and price come from the database, never from the browser
            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                qty: item.qty
            });
        }

        const total = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            total,
            shippingAddress
        });
        res.status(201).json(order);
        // No "await": the customer doesn't wait for the email
        sendOrderEmail(order);
    } catch (error) {
        // Keep this line: it puts the products back if the order fails
        await returnToStock(orderItems);
        next(error);
    }
};

// GET - The logged-in user's orders, newest first
const getMyOrders = async (req, res, next) => {
    try {
        const limit = 5;
        const filter = { user: req.user.id };
        const total = await Order.countDocuments(filter);
        const totalPages = Math.max(Math.ceil(total / limit), 1);
        const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), totalPages);

        const orders = await Order.find(filter)
            .sort("-createdAt")
            .skip((page - 1) * limit)
            .limit(limit);
        res.status(200).json({ orders, page, totalPages, total });
    } catch (error) {
        next(error);
    }
};

// GET - One order, only for its owner or an admin
const getOrderById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        const isOwner = order.user.toString() === req.user.id;
        if (!isOwner && req.user.role !== "admin") {
            return res.status(403).json({ message: "This order belongs to someone else" });
        }
        res.status(200).json(order);
    } catch (error) {
        next(error);
    }
};

// Which status can come after each one
const nextStatuses = {
    pending: ["paid", "shipped", "cancelled"],
    paid: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: []
};

// GET - All orders, newest first (admin)
// Makes a search word safe to use inside a regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Finds orders by order number, customer name or customer email
const buildOrderSearch = async (text) => {
    const words = escapeRegex(String(text).trim().replace(/^#/, ""));
    if (!words) return {};

    const users = await User.find({
        $or: [
            { name: { $regex: words, $options: "i" } },
            { email: { $regex: words, $options: "i" } }
        ]
    }).select("_id");

    return {
        $or: [
            { user: { $in: users.map((u) => u._id) } },
            { "shippingAddress.fullName": { $regex: words, $options: "i" } },
            // The order number is the end of the _id, such as #2D814114
            { $expr: { $regexMatch: { input: { $toString: "$_id" }, regex: `${words}$`, options: "i" } } }
        ]
    };
};

const getAllOrders = async (req, res, next) => {
    try {
        const limit = 10;
        const filter = await buildOrderSearch(req.query.search || "");
        const total = await Order.countDocuments(filter);
        const totalPages = Math.max(Math.ceil(total / limit), 1);
        const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), totalPages);

        const orders = await Order.find(filter)
            .populate("user", "name email")
            .sort("-createdAt")
            .skip((page - 1) * limit)
            .limit(limit);
        res.status(200).json({ orders, page, totalPages, total });
    } catch (error) {
        next(error);
    }
};

// PATCH - Change the status of an order (admin)
const updateOrderStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        if (!nextStatuses[order.status].includes(status)) {
            return res.status(400).json({
                message: `An order can't go from ${order.status} to ${status}`
            });
        }

        // Change it only if nobody else changed it a moment ago
        const updatedOrder = await Order.findOneAndUpdate(
            { _id: order._id, status: order.status },
            { status },
            { new: true }
        );
        if (!updatedOrder) {
            return res.status(409).json({ message: "This order was just changed. Refresh the page" });
        }

        // A cancelled order gives its products back
        if (status === "cancelled") {
            await returnToStock(order.items);
        }
        res.status(200).json(updatedOrder);
    } catch (error) {
        next(error);
    }
};

// GET - Download the invoice of one order as a PDF
const downloadInvoice = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid order ID" });
        }
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        const isOwner = order.user.toString() === req.user.id;
        if (!isOwner && req.user.role !== "admin") {
            return res.status(403).json({ message: "This order belongs to someone else" });
        }

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="invoice-${order._id}.pdf"`);
        createInvoice(order, res);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    downloadInvoice
};