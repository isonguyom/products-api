
const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    service: "Order Service",
    message: "Orders retrieved successfully",
    orders: [
      { id: 1, customer: "Alice", product: "Laptop" },
      { id: 2, customer: "Bob", product: "Keyboard" },
    ],
  });
});

app.post("/", (req, res) => {
  const { customer, product } = req.body;

  res.status(201).json({
    service: "Order Service",
    message: "Order created successfully",
    order: {
      id: 3,
      customer,
      product,
    },
  });
});

app.listen(3003, () => {
  console.log("Order Service listening on port 3003");
});
