const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/authMiddleware");
const { getStats } = require("../controllers/statsController");
const {
    createOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    downloadInvoice
} = require("../controllers/orderController");
// POST - Place an order
router.post("/", protect, createOrder);
// GET - Dashboard numbers (admin, must be above "/:id")
router.get("/stats", protect, admin, getStats);
// GET - My orders (must be above "/:id")
router.get("/mine", protect, getMyOrders);
// GET - One order
router.get("/:id", protect, getOrderById);
// GET - All orders (admin)
router.get("/", protect, admin, getAllOrders);
// PATCH - Change the status (admin)
router.patch("/:id/status", protect, admin, updateOrderStatus);
// GET - The invoice of one order, as a PDF
router.get("/:id/invoice", protect, downloadInvoice);

module.exports = router;