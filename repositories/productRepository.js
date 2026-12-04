const Product = require("../models/product");

async function findAll() {
  return Product.findAll();
}

async function findById(id) {
  return Product.findByPk(id);
}

async function create(input) {
  return Product.create(input);
}

async function update(id, input) {
  const product = await Product.findByPk(id);

  if (!product) {
    return null;
  }

  return product.update(input);
}

module.exports = {
  findAll,
  findById,
  create,
  update,
};