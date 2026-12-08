const productService = require("../services/productService");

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

    req.log.info({ id: product.id }, "Product updated successfully");
    return res.status(200).json({ data: product });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
};
