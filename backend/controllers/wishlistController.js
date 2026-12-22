const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");

// GET - The products in my wishlist
const getWishlist = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).populate({
            path: "wishlist",
            populate: { path: "category", select: "name" }
        });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user.wishlist);
    } catch (error) {
        next(error);
    }
};

// POST - Add a product to my wishlist
const addToWishlist = async (req, res, next) => {
    try {
        const { productId } = req.params;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }
        const exists = await Product.exists({ _id: productId });
        if (!exists) {
            return res.status(404).json({ message: "Product not found" });
        }

        // $addToSet adds it only if it isn't there already
        await User.findByIdAndUpdate(req.user.id, { $addToSet: { wishlist: productId } });
        res.status(200).json({ message: "Added to your wishlist" });
    } catch (error) {
        next(error);
    }
};

// DELETE - Remove a product from my wishlist
const removeFromWishlist = async (req, res, next) => {
    try {
        const { productId } = req.params;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }

        // $pull takes it out of the list
        await User.findByIdAndUpdate(req.user.id, { $pull: { wishlist: productId } });
        res.status(200).json({ message: "Removed from your wishlist" });
    } catch (error) {
        next(error);
    }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };