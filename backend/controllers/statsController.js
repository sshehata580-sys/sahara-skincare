const Order = require("../models/Order");

// GET /api/orders/stats - numbers for the admin dashboard
const getStats = async (req, res, next) => {
    try {
        // Cancelled orders are not real sales, so we skip them
        const notCancelled = { $match: { status: { $ne: "cancelled" } } };

        // 1) Total sales and number of orders
        const totals = await Order.aggregate([
            notCancelled,
            {
                $group: {
                    _id: null,
                    totalSales: { $sum: "$total" },
                    orderCount: { $sum: 1 }
                }
            }
        ]);

        // 2) The 5 best-selling products
        const topProducts = await Order.aggregate([
            notCancelled,
            { $unwind: "$items" }, // one row for each product in each order
            {
                $group: {
                    _id: "$items.product",
                    name: { $first: "$items.name" },
                    quantity: { $sum: "$items.qty" },
                    revenue: { $sum: { $multiply: ["$items.price", "$items.qty"] } }
                }
            },
            { $sort: { quantity: -1, name: 1 } },
            { $limit: 5 }
        ]);

        // 3) Orders waiting for the admin
        const pendingCount = await Order.countDocuments({ status: "pending" });

        res.status(200).json({
            totalSales: totals[0]?.totalSales || 0,
            orderCount: totals[0]?.orderCount || 0,
            pendingCount,
            topProducts
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getStats };