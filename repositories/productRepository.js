const { Op } = require("sequelize");
const Product = require("../models/product");
const productMapper = require("./mappers/productMapper");
const productUpdateMapper = require("./mappers/productUpdateMapper");

async function findAll(page = 1, limit = 10) {
  const offset = (page - 1) * limit;

  const result = await Product.findAndCountAll({
    attributes: ["id", "name", "price", "stock"],
    limit,
    offset,
    order: [["createdAt", "DESC"]],
    raw: true,
  });

  return {
    count: result.count,
    rows: result.rows.map(productMapper.toDomain),
  };
}

async function findById(id) {
  const product = await Product.findByPk(id);

  return productMapper.toDomain(product);
}

async function findByIds(ids) {
  const products = await Product.findAll({
    where: {
      id: ids,
    },
    attributes: ["id", "name", "price", "stock"],
  });

  return products.map(productMapper.toDomain);
}

async function create(input) {
  const product = await Product.create(input);

  return productMapper.toDomain(product);
}

async function update(id, input) {
  const product = await Product.findByPk(id);

  if (!product) {
    return null;
  }

  const updatedProduct = await product.update(input);

  return productMapper.toDomain(updatedProduct);
}

async function findUpdatedSince(since, until) {
  const products = await Product.findAll({
    where: {
      updatedAt: {
        [Op.gt]: new Date(since),
        [Op.lte]: new Date(until),
      },
    },
    order: [["updatedAt", "ASC"]],
    raw: true,
  });

  return products.map(productUpdateMapper.toReadModel);
}

module.exports = {
  findAll,
  findById,
  findByIds,
  create,
  update,
  findUpdatedSince,
};
