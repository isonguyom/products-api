// Sort products by price from highest to lowest.
db.products.find().sort({ price: -1 });