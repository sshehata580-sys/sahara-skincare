const mongoose = require("mongoose");
const Review = require("../models/Review");
const Product = require("../models/Product");

// GET - The reviews of one product, with the average rating
const getReviews = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }
        const productId = new mongoose.Types.ObjectId(req.params.id);

        const reviews = await Review.find({ product: productId })
            .populate("user", "name")
            .sort("-createdAt");

        // MongoDB calculates the average and the number of reviews
        const [stats] = await Review.aggregate([
            { $match: { product: productId } },
            { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } }
        ]);

        res.status(200).json({
            reviews,
            average: stats ? stats.average : 0,
            count: stats ? stats.count : 0
        });
    } catch (error) {
        next(error);
    }
};

// POST - Review a product (logged-in users, once per product)
const addReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }
        const exists = await Product.exists({ _id: req.params.id });
        if (!exists) {
            return res.status(404).json({ message: "Product not found" });
        }

        const review = await Review.create({
            user: req.user.id,
            product: req.params.id,
            rating,
            comment
        });
        res.status(201).json(review);
    } catch (error) {
        // 11000 = this user already reviewed this product
        if (error.code === 11000) {
            return res.status(400).json({ message: "You already reviewed this product" });
        }
        next(error);
    }
};

module.exports = { getReviews, addReview };