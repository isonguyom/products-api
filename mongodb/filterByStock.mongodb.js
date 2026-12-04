// Retrieve products with stock greater than zero.
db.products.find({
  stock: { $gt: 0 }
});