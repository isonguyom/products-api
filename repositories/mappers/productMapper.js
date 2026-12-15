const Product = require("../../domain/models/Product");

function toDomain(productRecord) {
  if (!productRecord) {
    return null;
  }

  const record =
    typeof productRecord.get === "function"
      ? productRecord.get({ plain: true })
      : productRecord;

  return new Product({
    id: record.id,
    name: record.name,
    price: record.price,
    stock: record.stock,
  });
}

module.exports = {
  toDomain,
};