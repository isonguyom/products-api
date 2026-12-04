
const { Customer } = require("../models");
const AppError = require("../utils/AppError");

async function getCustomerByUserId(userId) {
  return Customer.findOne({
    where: { user_id: userId },
  });
}

async function linkCustomerToUser(customerId, userId) {
  const customer = await Customer.findByPk(customerId);

  if (!customer) {
    throw new AppError("Customer not found", 404);
  }

  if (customer.user_id && customer.user_id !== userId) {
    throw new AppError(
      "Customer is already linked to another user",
      409,
    );
  }

  const existingCustomer = await Customer.findOne({
    where: { user_id: userId },
  });

  if (existingCustomer && existingCustomer.id !== customerId) {
    throw new AppError(
      "User is already linked to another customer",
      409,
    );
  }

  customer.user_id = userId;
  await customer.save();

  return customer;
}
module.exports = {
  getCustomerByUserId,
  linkCustomerToUser,
};
