
const MongoProduct = require("../models/mongo/Product");

async function getAllProducts(req, res, next) {
  try {
    const products = await MongoProduct.find();

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const { name, category, price, stock, isAvailable } = req.body;

    const product = await MongoProduct.create({
      name,
      category,
      price,
      stock,
      isAvailable,
    });

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}


async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;

    const product = await MongoProduct.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}


async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;

    const product = await MongoProduct.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: product,
    });
  } catch (error) {
    next(error);
  }
}



module.exports = {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
