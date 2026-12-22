const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/authMiddleware");
const { uploadImage } = require("../middleware/uploadMiddleware");
const { getReviews, addReview } = require("../controllers/reviewController");
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");
// GET - Retrieve all products
router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", protect, admin, uploadImage, createProduct);
router.put("/:id", protect, admin, uploadImage, updateProduct);
router.delete("/:id", protect, admin, deleteProduct);
// Reviews of one product
router.get("/:id/reviews", getReviews);
router.post("/:id/reviews", protect, addReview);
module.exports = router;
