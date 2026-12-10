
const externalProductService = require("../services/externalProductService");

async function getExternalProducts(req, res, next) {
  try {
    const limit =
      req.query.limit === undefined ? 10 : Number(req.query.limit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        status: "fail",
        message: "Limit must be an integer between 1 and 100.",
      });
    }

    const products =
      await externalProductService.getExternalProducts(limit);

    return res.status(200).json({
      status: "success",
      results: products.products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

async function getExternalProductById(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        status: "fail",
        message: "Product ID must be a positive integer.",
      });
    }

    const product =
      await externalProductService.getExternalProductById(id);

    return res.status(200).json({
      status: "success",
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getExternalProducts,
  getExternalProductById,
};
