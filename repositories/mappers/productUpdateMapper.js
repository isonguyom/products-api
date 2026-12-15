const ProductUpdate = require("../../domain/readModels/ProductUpdate");

function toReadModel(record) {
  if (!record) {
    return null;
  }

  return new ProductUpdate({
    id: record.id,
    name: record.name,
    price: record.price,
    stock: record.stock,
    updatedAt: record.updatedAt,
  });
}

module.exports = {
  toReadModel,
};