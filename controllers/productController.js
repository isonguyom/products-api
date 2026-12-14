const productService = require("../services/productService");
const crypto = require("node:crypto");
const sseService = require("../services/sseService");
const websocketService = require("../services/websocketService");

async function getAllProducts(req, res, next) {
  try {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);

    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        error: "Invalid pagination parameters",
      });
    }

    req.log.info({ page, limit }, "Fetching products");

    const result = await productService.getAllProducts(page, limit);

    const totalPages = Math.ceil(result.count / limit);

    res.set("Cache-Control", "private, max-age=30");

    return res.status(200).json({
      data: result.rows,
      pagination: {
        totalItems: result.count,
        currentPage: page,
        pageSize: limit,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getProductById(req, res, next) {
  try {
    req.log.info({ id: req.params.id }, "Fetching product by ID");
    const product = await productService.getProductById(req.params.id);

    if (!product) {
      req.log.warn({ id: req.params.id }, "Product not found");
      return res.status(404).json({
        error: "Product not found",
      });
    }

    req.log.info({ id: product.id }, "Product fetched successfully");
    res.set("Cache-Control", "private, max-age=30");
    return res.status(200).json({ data: product });
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    req.log.info("Creating new product");
    const product = await productService.createProduct(req.body);

    req.log.info({ id: product.id }, "Product created successfully");
    return res
      .status(201)
      .json({ message: "Product created successfully", data: product });
  } catch (error) {
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    req.log.info({ id: req.params.id }, "Updating product");
    const product = await productService.updateProduct(req.params.id, req.body);

    if (!product) {
      req.log.warn({ id: req.params.id }, "Product not found");
      return res.status(404).json({
        error: "Product not found",
      });
    }

    // Broadcast product update to connected SSE clients
    sseService.broadcast("product-updated", product);
    await websocketService.broadcastToAll({
      type: "product-updated",
      data: product,
    });

    req.log.info({ id: product.id }, "Product updated successfully");
    return res.status(200).json({ data: product });
  } catch (error) {
    next(error);
  }
}

async function getProductUpdates(req, res, next) {
  try {
    const { since } = req.query;

    if (!since || Number.isNaN(Date.parse(since))) {
      return res.status(400).json({
        error: "A valid since timestamp is required",
      });
    }

    const recoveryWatermark = new Date();

    const products = await productService.getProductUpdates(
      since,
      recoveryWatermark,
    );

    return res.status(200).json({
      data: products,
      count: products.length,
      recoveryWatermark: recoveryWatermark.toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

async function longPollProductUpdates(req, res, next) {
  try {
    const { since } = req.query;

    if (!since || Number.isNaN(Date.parse(since))) {
      return res.status(400).json({
        error: "A valid since timestamp is required",
      });
    }

    const products = await productService.waitForProductUpdates(since);

    return res.status(200).json({
      data: products,
      count: products.length,
    });
  } catch (error) {
    next(error);
  }
}

async function subscribeToProductUpdates(req, res, next) {
  try {
    const clientId = crypto.randomUUID();

    // Set SSE response headers
    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    res.flushHeaders();

    // Register connected client
    sseService.addClient(clientId, res);

    // Send a heartbeat every 25 seconds
    const heartbeat = setInterval(() => {
      if (res.destroyed || res.writableEnded) {
        clearInterval(heartbeat);
        sseService.removeClient(clientId);
        return;
      }

      try {
        res.write(": heartbeat\n\n");
      } catch (error) {
        clearInterval(heartbeat);
        sseService.removeClient(clientId);
      }
    }, 25000);

    // Send initial connection event
    res.write(
      `event: connected\ndata: ${JSON.stringify({
        clientId,
        message: "Connected to product updates",
      })}\n\n`,
    );

    // Remove client when connection closes
    res.on("close", () => {
      clearInterval(heartbeat);
      sseService.removeClient(clientId);
      console.log(`SSE client disconnected: ${clientId}`);
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  getProductUpdates,
  longPollProductUpdates,
  subscribeToProductUpdates,
};
