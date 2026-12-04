// Retrieve products with prices greater than 100.
db.products.find({
  price: { $gt: 100 }
});