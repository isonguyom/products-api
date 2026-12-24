const express = require("express");

const app = express();

app.use(express.json());

// Backend service addresses
const services = {
  users: "http://localhost:3001",
  products: "http://localhost:3002",
  orders: "http://localhost:3003",
};

async function forwardRequest(req, res, serviceUrl) {
  try {
    const targetUrl = new URL(
      req.originalUrl.replace(/^\/api\/(users|products|orders)/, ""),
      serviceUrl,
    );

    const response = await fetch(targetUrl, {
      method: req.method,
      headers: {
        "Content-Type": req.headers["content-type"] || "application/json",
      },
      body: ["GET", "HEAD"].includes(req.method)
        ? undefined
        : JSON.stringify(req.body),
    });

    const data = await response.text();

    const contentType = response.headers.get("content-type");

    res.status(response.status);

    if (contentType) {
      res.set("Content-Type", contentType);
    }

    res.send(data);
  } catch (error) {
    console.error("Gateway forwarding error:", error.message);

    res.status(502).json({
      error: "Backend service unavailable",
    });
  }
}

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "API Gateway is running",
  });
});

app.use("/api/users", (req, res) => forwardRequest(req, res, services.users));

app.use("/api/products", (req, res) =>
  forwardRequest(req, res, services.products),
);

app.use("/api/orders", (req, res) => forwardRequest(req, res, services.orders));

app.listen(8081, () => {
  console.log("API Gateway listening on port 8081");
});
