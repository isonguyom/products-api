const Product = require("../../domain/models/Product");
const ValidationError = require("../errors/ValidationError");

function createProductUseCase({ productRepository, cacheService }) {
  async function execute(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new ValidationError("A valid product input is required");
    }

    let product;

    try {
      product = new Product({
        name: input.name,
        price: input.price,
        stock: input.stock ?? 0,
      });
    } catch (error) {
      const validationMessages = {
        "Product name is required": "A valid product name is required",
        "Product price must be at least 0.01":
          "Price must be a positive number",
        "Product stock must be a non-negative integer":
          "Stock must be a non-negative integer",
        "Product name cannot exceed 150 characters":
          "Product name cannot exceed 150 characters",
      };

      throw new ValidationError(
        validationMessages[error.message] || error.message,
      );
    }

    const savedProduct = await productRepository.create({
      name: product.name,
      price: product.price,
      stock: product.stock,
    });

    await cacheService.invalidateByPattern("products:*");

    return savedProduct;
  }

  return {
    execute,
  };
}

module.exports = createProductUseCase;
