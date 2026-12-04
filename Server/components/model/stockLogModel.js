const mongoose = require('mongoose');

const StockLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
        index: true,
    },
    logCode: {
        type: String,
        required: true,
        trim: true,
    },
    productSku: {
        type: String,
        required: true,
        trim: true,
    },
    productName: {
        type: String,
        required: true,
        trim: true,
    },
    binLocation: {
        type: String,
        required: true,
        trim: true,
    },
    category: {
        type: String,
        required: true,
        trim: true,
    },
    movement: {
        type: String,
        enum: ['Sale', 'Restock'],
        required: true,
    },
    qtyChanged: {
        type: Number,
        required: true,
    },
    prevQty: {
        type: Number,
        required: true,
        min: 0,
    },
    nextQty: {
        type: Number,
        required: true,
        min: 0,
    },
    unitCostSnapshot: {
        type: Number,
        required: true,
        min: 0,
    },
    unitPriceSnapshot: {
        type: Number,
        required: true,
        min: 0,
    },
    totalValue: {
        type: Number,
        required: true,
        min: 0,
    },
    profit: {
        type: Number,
        required: true,
        default: 0,
    },
},
{
    timestamps: true,
});

// Allows User A and User B to both have SAL-0001,
// while preventing User A from ever having duplicate SAL-0001 entries.
StockLogSchema.index({ userId: 1, logCode: 1 }, { unique: true });

module.exports = mongoose.model('StockLog', StockLogSchema);