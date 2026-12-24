const express = require("express");

const app = express();

app.use(express.json());

// Product Service address
const PRODUCT_SERVICE_URL = "http://localhost:3002";

// Create an order
app.post("/orders", async (req, res) => {
  try {
    const { productId, quantity, customer } = req.body;

    // Retrieve product information from Product Service
    const response = await fetch(
      `${PRODUCT_SERVICE_URL}/products/${productId}`
    );

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Unable to create order",
        message: "Product not found",
      });
    }

    const data = await response.json();
    const product = data.product;

    const order = {
      id: 1,
      customer,
      product: product.name,
      quantity,
      unitPrice: product.price,
      totalPrice: product.price * quantity,
    };

    res.status(201).json({
      service: "Order Service",
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    console.error("Product Service communication error:", error.message);

    res.status(502).json({
      error: "Product Service unavailable",
    });
  }
});

app.listen(3003, () => {
  console.log("Order Service listening on port 3003");
});
