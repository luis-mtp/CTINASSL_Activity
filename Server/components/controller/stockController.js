const router = require('express').Router();
const Product = require('../model/productModel');
const StockLog = require('../model/stockLogModel');

async function generateNextLogCode(userId) {
    const count = await StockLog.countDocuments({ userId });
    return `LOG-${String(count + 1).padStart(5, '0')}`;
}

// Log a Stock Movement (Quick Stock Log: Sale or Restock)
router.post('/log', async (request, response) => {
    try {
        const { userId, productId, movement, quantityChanged } = request.body;

        if (!userId || !productId || !movement || !quantityChanged) {
        return response.status(400).json({
            success: false,
            message: 'userId, productId, movement, and quantityChanged are required.',
        });
        }

        if (!['Sale', 'Restock'].includes(movement)) {
        return response.status(400).json({
            success: false,
            message: 'movement must be either "Sale" or "Restock".',
        });
        }

        const delta = parseInt(quantityChanged, 10);
        if (Number.isNaN(delta) || delta <= 0) {
        return response.status(400).json({
            success: false,
            message: 'quantityChanged must be a positive integer.',
        });
        }

        // Verify product exists AND belongs to this user
        const product = await Product.findOne({ _id: productId, userId });
        if (!product) {
        return response.status(404).json({
            success: false,
            message: 'Product not found or access denied.',
        });
        }

        const prevQty = product.quantity;
        const signedDelta = movement === 'Sale' ? -delta : delta;
        const nextQty = prevQty + signedDelta;

        // Prevent negative inventory on sales
        if (nextQty < 0) {
        return response.status(400).json({
            success: false,
            message: `Insufficient stock. Only ${prevQty} ${product.unitLabel} available.`,
        });
        }

        // Update product stock
        product.quantity = nextQty;
        await product.save();

        // Calculate financial snapshots
        const totalValue =
        movement === 'Sale' ? delta * product.unitPrice : delta * product.unitCost;
        const profit =
        movement === 'Sale' ? delta * (product.unitPrice - product.unitCost) : 0;

        const logCode = await generateNextLogCode(userId);

        const newLog = await StockLog.create({
        userId,
        productId: product._id,
        logCode,
        productSku: product.sku,
        productName: product.name,
        binLocation: product.binLocation,
        category: product.category,
        movement,
        qtyChanged: signedDelta,
        prevQty,
        nextQty,
        unitCostSnapshot: product.unitCost,
        unitPriceSnapshot: product.unitPrice,
        totalValue,
        profit,
        });

        return response.status(201).json({
        success: true,
        message: `${movement} logged successfully.`,
        product,
        log: newLog,
        });
    } catch (error) {
        return response.status(500).json({
        success: false,
        message: 'Unable to log stock movement.',
        error: error.message,
        });
    }
});

// Get All Stock Activity Logs for a User
router.get('/logs/:userId', async (request, response) => {
    try {
        const { userId } = request.params;
        const logs = await StockLog.find({ userId }).sort({ createdAt: -1 });

        // Compute Stock Activity KPIs
        let salesCount = 0;
        let restocksCount = 0;
        let totalSoldValue = 0;
        let totalBoughtValue = 0;

        logs.forEach((entry) => {
        const absQty = Math.abs(entry.qtyChanged);
        if (entry.movement === 'Sale') {
            salesCount += absQty;
            totalSoldValue += entry.totalValue;
        } else {
            restocksCount += absQty;
            totalBoughtValue += entry.totalValue;
        }
        });

        return response.status(200).json({
        success: true,
        kpis: {
            totalMovement: salesCount + restocksCount,
            salesCount,
            restocksCount,
            totalSoldValue,
            totalBoughtValue,
        },
        logs,
        });
    } catch (error) {
        return response.status(500).json({
        success: false,
        message: 'Unable to retrieve stock activity logs.',
        error: error.message,
        });
    }
});

// Get Dashboard & Sales Analytics for a User
router.get('/analytics/:userId', async (request, response) => {
    try {
        const { userId } = request.params;

        const [products, logs] = await Promise.all([
        Product.find({ userId }),
        StockLog.find({ userId }).sort({ createdAt: 1 }),
        ]);

        // Product Stock KPIs
        const totalProducts = products.length;
        const outOfStock = products.filter((p) => p.quantity === 0).length;
        const lowStock = products.filter(
        (p) => p.quantity > 0 && p.quantity <= p.minPoint
        ).length;

        // Sales KPIs
        const saleLogs = logs.filter((l) => l.movement === 'Sale');
        const orders = saleLogs.length;
        const revenue = saleLogs.reduce((sum, l) => sum + l.totalValue, 0);
        const grossProfit = saleLogs.reduce((sum, l) => sum + l.profit, 0);
        const itemsSold = saleLogs.reduce((sum, l) => sum + Math.abs(l.qtyChanged), 0);

        return response.status(200).json({
        success: true,
        kpis: {
            totalProducts,
            orders,
            lowStock,
            outOfStock,
            revenue,
            grossProfit,
            itemsSold,
        },
        products,
        logs,
        });
    } catch (error) {
        return response.status(500).json({
        success: false,
        message: 'Unable to load analytics.',
        error: error.message,
        });
    }
});

module.exports = router;