// Insert three products using insertMany().
db.products.insertMany([
  {
    name: "Phone",
    price: 800,
    stock: 15
  },
  {
    name: "Tablet",
    price: 500,
    stock: 8
  }
]);
