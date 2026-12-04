const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    sku: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
    },
    name: {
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
    unitLabel: {
        type: String,
        required: true,
        trim: true,
        default: 'pcs',
    },
    unitCost: {
        type: Number,
        required: true,
        min: 0,
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    quantity: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },
    minPoint: {
        type: Number,
        required: true,
        min: 0,
        default: 5,
    },
},
{
    timestamps: true,
});

// Ensures a user cannot create two products with the exact same SKU,
// while allowing different users to use the same SKU independently.
ProductSchema.index({ userId: 1, sku: 1 }, { unique: true });

module.exports = mongoose.model('Product', ProductSchema);