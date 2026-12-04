const router = require('express').Router();
const Product = require('../model/productModel');
const StockLog = require('../model/stockLogModel');

// Helper to generate sequential per-user log codes (LOG-00001, LOG-00002...)
async function generateNextLogCode(userId) {
    const count = await StockLog.countDocuments({ userId });
    return `LOG-${String(count + 1).padStart(5, '0')}`;
}

// Get All Products for a Specific User
router.get('/user/:userId', async (request, response) => {
    try {
        const { userId } = request.params;
        const products = await Product.find({ userId }).sort({ createdAt: -1 });

        return response.status(200).json({
        success: true,
        count: products.length,
        products,
        });
    } catch (error) {
        return response.status(500).json({
        success: false,
        message: 'Unable to retrieve products.',
        error: error.message,
        });
    }
});

// Create a New Product
router.post('/create', async (request, response) => {
    try {
        const {
        userId,
        sku,
        name,
        binLocation,
        category,
        unitLabel,
        unitCost,
        unitPrice,
        quantity,
        minPoint,
        } = request.body;

        if (!userId || !sku || !name || !binLocation || !category) {
        return response.status(400).json({
            success: false,
            message: 'userId, sku, name, binLocation, and category are required.',
        });
        }

        const cleanSku = sku.trim().toUpperCase();
        const initialQty = Math.max(0, Number(quantity) || 0);
        const parsedCost = Math.max(0, Number(unitCost) || 0);
        const parsedPrice = Math.max(0, Number(unitPrice) || 0);
        const parsedMin = Math.max(0, Number(minPoint) || 0);

        // Check duplicate SKU for THIS user only
        const existingSku = await Product.findOne({ userId, sku: cleanSku });
        if (existingSku) {
        return response.status(409).json({
            success: false,
            message: `Product ID "${cleanSku}" already exists in your catalog.`,
        });
        }

        const newProduct = new Product({
        userId,
        sku: cleanSku,
        name: name.trim(),
        binLocation: binLocation.trim(),
        category: category.trim(),
        unitLabel: (unitLabel || 'pcs').trim(),
        unitCost: parsedCost,
        unitPrice: parsedPrice,
        quantity: initialQty,
        minPoint: parsedMin,
        });

        await newProduct.save();

        // Record initial stock entry in StockLog if starting quantity > 0
        if (initialQty > 0) {
        const logCode = await generateNextLogCode(userId);
        await StockLog.create({
            userId,
            productId: newProduct._id,
            logCode,
            productSku: newProduct.sku,
            productName: newProduct.name,
            binLocation: newProduct.binLocation,
            category: newProduct.category,
            movement: 'Restock',
            qtyChanged: initialQty,
            prevQty: 0,
            nextQty: initialQty,
            unitCostSnapshot: parsedCost,
            unitPriceSnapshot: parsedPrice,
            totalValue: initialQty * parsedCost,
            profit: 0,
        });
        }

        return response.status(201).json({
        success: true,
        message: 'Product created successfully.',
        product: newProduct,
        });
    } catch (error) {
        if (error.code === 11000) {
        return response.status(409).json({
            success: false,
            message: 'Duplicate SKU in your inventory catalog.',
        });
        }
        return response.status(500).json({
        success: false,
        message: 'Unable to create product.',
        error: error.message,
        });
    }
});

// Update Product Details (Owner-Checked)
router.put('/update/:productId', async (request, response) => {
    try {
        const { productId } = request.params;
        const {
        userId,
        sku,
        name,
        binLocation,
        category,
        unitLabel,
        unitCost,
        unitPrice,
        minPoint,
        } = request.body;

        if (!userId) {
        return response.status(400).json({
            success: false,
            message: 'userId is required to verify ownership.',
        });
        }

        const product = await Product.findOne({ _id: productId, userId });
        if (!product) {
        return response.status(404).json({
            success: false,
            message: 'Product not found or access denied.',
        });
        }

        if (sku) product.sku = sku.trim().toUpperCase();
        if (name) product.name = name.trim();
        if (binLocation) product.binLocation = binLocation.trim();
        if (category) product.category = category.trim();
        if (unitLabel) product.unitLabel = unitLabel.trim();
        if (unitCost !== undefined) product.unitCost = Math.max(0, Number(unitCost));
        if (unitPrice !== undefined) product.unitPrice = Math.max(0, Number(unitPrice));
        if (minPoint !== undefined) product.minPoint = Math.max(0, Number(minPoint));

        await product.save();

        return response.status(200).json({
        success: true,
        message: 'Product updated successfully.',
        product,
        });
    } catch (error) {
        return response.status(500).json({
        success: false,
        message: 'Unable to update product.',
        error: error.message,
        });
    }
});

// Delete Product (Owner-Checked)
router.delete('/delete/:productId', async (request, response) => {
    try {
        const { productId } = request.params;
        const userId = request.body?.userId || request.query?.userId;

        if (!userId) {
        return response.status(400).json({
            success: false,
            message: 'userId is required to verify ownership.',
        });
        }

        const deleted = await Product.findOneAndDelete({ _id: productId, userId });
        if (!deleted) {
        return response.status(404).json({
            success: false,
            message: 'Product not found or access denied.',
        });
        }

        return response.status(200).json({
        success: true,
        message: 'Product deleted successfully.',
        });
    } catch (error) {
        return response.status(500).json({
        success: false,
        message: 'Unable to delete product.',
        error: error.message,
        });
    }
});

module.exports = router;