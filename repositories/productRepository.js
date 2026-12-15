const { Op } = require("sequelize");
const Product = require("../models/product");

async function findAll(page = 1, limit = 10) {
  const offset = (page - 1) * limit;

  return Product.findAndCountAll({
    attributes: ["id", "name", "price"],
    limit,
    offset,
    order: [["createdAt", "DESC"]],
    raw: true,
  });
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

async function findUpdatedSince(since, until) {
  return Product.findAll({
    where: {
      updatedAt: {
        [Op.gt]: new Date(since),
        [Op.lte]: new Date(until),
      },
    },
    order: [["updatedAt", "ASC"]],
    raw: true,
  });
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  findUpdatedSince,
};
