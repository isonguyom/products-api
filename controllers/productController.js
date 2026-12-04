const productService = require("../services/productService");

async function getAllProducts(req, res, next) {
  try {
    req.log.info("Fetching all products");

    const products = await productService.getAllProducts();
    req.log.info({ count: products.length }, "Products fetched successfully");

    return res.status(200).json({ data: products });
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
