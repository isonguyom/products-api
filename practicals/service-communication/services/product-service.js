const express = require("express");

const app = express();

app.use(express.json());

// In-memory product catalogue
const products = [
  { id: 1, name: "Laptop", price: 1200 },
  { id: 2, name: "Keyboard", price: 80 },
  { id: 3, name: "Mouse", price: 40 },
];

// Retrieve all products
app.get("/products", (req, res) => {
  res.json({
    service: "Product Service",
    products,
  });
});

// Retrieve a single product
app.get("/products/:id", (req, res) => {
  const product = products.find(
    (item) => item.id === Number(req.params.id)
  );

  if (!product) {
    return res.status(404).json({
      error: "Product not found",
    });
  }

  res.json({
    service: "Product Service",
    product,
  });
});

app.listen(3002, () => {
  console.log("Product Service listening on port 3002");
});
