// Update a product's stock using $set.
db.products.updateOne(
  { name: "Mechanical Keyboard" },
  {
    $set: {
      stock: 20
    }
  }
);
