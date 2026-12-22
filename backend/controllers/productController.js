const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");
const { deleteImage } = require("../middleware/uploadMiddleware");

const validateCategoryRef = async (categoryId) => {
    if (!mongoose.isValidObjectId(categoryId)) {
        return { status: 400, message: "Invalid category ID" };
    }
    const exists = await Category.exists({ _id: categoryId });
    if (!exists) {
        return { status: 404, message: "Category not found" };
    }
    return null;
};


// Take the product data from the request, and add the photo's path if there is one
const getProductData = (req) => {
    const { name, description, price, stock, category } = req.body;
    const data = { name, description, price, stock, category: category || undefined };
    if (req.file) {
        data.image = `/uploads/${req.file.filename}`;
    }
    return data;
};

// GET - Retrieve all products (optionally filtered by ?category=<id>)
// The only ways customers may sort
const allowedSorts = ["-createdAt", "price", "-price"];

// Make special characters like ( + * normal text, so they can't break the search
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET - Retrieve all products, with optional filters and sorting
// Example: /api/products?category=<id>&minPrice=200&maxPrice=400&sort=-price
const getProducts = async (req, res, next) => {
    try {
        const { search, category, minPrice, maxPrice, sort, stock } = req.query;
        const filter = {};

        // The tabs on the admin page: ?stock=in, ?stock=low or ?stock=out
        const stockFilters = {
            in: { $gt: 0 },            // at least 1
            low: { $gt: 0, $lte: 5 },  // 1 to 5 left
            out: 0                     // none left
        };
        if (stockFilters[stock] !== undefined) {
            filter.stock = stockFilters[stock];
        }

        if (search) {
            filter.name = { $regex: escapeRegex(String(search).trim()), $options: "i" };
        }

        if (category) {
            if (!mongoose.isValidObjectId(category)) {
                return res.status(400).json({ message: "Invalid category ID" });
            }
            filter.category = category;
        }

        if (minPrice || maxPrice) {
            const min = Number(minPrice || 0);
            const max = Number(maxPrice || Infinity);
            if (Number.isNaN(min) || Number.isNaN(max)) {
                return res.status(400).json({ message: "Price must be a number" });
            }
            filter.price = { $gte: min, $lte: max };
        }

        const sortBy = allowedSorts.includes(sort) ? sort : "-createdAt";

       const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 100);
const total = await Product.countDocuments(filter);
const totalPages = Math.max(Math.ceil(total / limit), 1);
const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), totalPages);

const products = await Product.find(filter)
    .populate("category", "name description")
    .sort(`${sortBy} _id`)
    .skip((page - 1) * limit)
    .limit(limit);
res.status(200).json({ products, page, totalPages, total });
    } catch (error) {
        next(error);
    }
};

// GET - Retrieve one product
const getProductById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }
        const product = await Product.findById(req.params.id).populate("category", "name description");
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json(product);
    } catch (error) {
        next(error);
    }
};

// POST - Add a new product
const createProduct = async (req, res, next) => {
    try {
        if (req.body.category) {
            const refError = await validateCategoryRef(req.body.category);
            if (refError) {
                return res.status(refError.status).json({
                    message: refError.message,
                    errors: { category: refError.message }
                });
            }
        }
        const newProduct = await Product.create(getProductData(req));
        await newProduct.populate("category", "name description");
        res.status(201).json(newProduct);
    } catch (error) {
        next(error);
    }
};

// PUT - Update a product
const updateProduct = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }
        if (req.body.category !== undefined) {
            const refError = await validateCategoryRef(req.body.category);
            if (refError) {
                return res.status(refError.status).json({
                    message: refError.message,
                    errors: { category: refError.message }
                });
            }
        }
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        const oldImage = product.image;

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            getProductData(req),
            {
                new: true,
                runValidators: true
            }
        ).populate("category", "name description");
        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }
        // A new photo was saved, so the old one isn't needed
        if (req.file) {
            await deleteImage(oldImage);
        }
        res.status(200).json(updatedProduct);
    } catch (error) {
        next(error);
    }
};

// DELETE - Delete a product
const deleteProduct = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }
        const deletedProduct = await Product.findByIdAndDelete(
            req.params.id
        );
        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }
        await deleteImage(deletedProduct.image);
        res.status(200).json({
            message: "Product deleted successfully",
            product: deletedProduct
        });
    } catch (error) {
        next(error);
    }
};

// Export all functions
module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};
