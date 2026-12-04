const StockLog = require('../model/stockLogModel');

async function generateNextLogCode(userId, movement) {
    const prefix = movement === 'Sale' ? 'SAL' : 'RST';

    // Find the most recent log of this movement type for THIS specific user
    const lastLog = await StockLog.findOne({ userId, movement }).sort({
        createdAt: -1,
    });

    let nextNumber = 1;

    if (lastLog && lastLog.logCode) {
        // Extracts "0001" from "SAL-0001" -> 1, then adds 1 -> 2
        const numericPart = parseInt(lastLog.logCode.split('-')[1], 10);
        if (!Number.isNaN(numericPart)) {
        nextNumber = numericPart + 1;
        }
    }

    return `${prefix}-${String(nextNumber).padStart(4, '0')}`;
}

module.exports = generateNextLogCode;