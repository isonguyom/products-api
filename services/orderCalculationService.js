/**
 * @param {{ unitPrice: number, quantity: number }[]} items
 * @returns {number}
 */

function calculateOrderTotal(items) {
    if (!Array.isArray(items)) {
        throw new Error("Invalid input");
    }

    if (items.length === 0) {
        return 0;
    }

    if (items.some(item => item.unitPrice < 0 || item.quantity <= 0)) {
        throw new Error("Invalid input");
    }


    return items.reduce((total, item) => {
        const itemTotal = item.unitPrice * item.quantity;
        return total + itemTotal;
    }, 0);
}

module.exports = { calculateOrderTotal };