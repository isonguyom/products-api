
const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    service: "Product Service",
    message: "Products retrieved successfully",
    products: [
      { id: 1, name: "Laptop", price: 1200 },
      { id: 2, name: "Keyboard", price: 80 },
    ],
  });
});

app.listen(3002, () => {
  console.log("Product Service listening on port 3002");
});
