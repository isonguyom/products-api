// Increase a product's stock using $inc.
db.products.updateOne(
  { name: "Mechanical Keyboard" },
  { $inc: { stock: 5 } }
);