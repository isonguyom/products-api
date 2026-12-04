const customerService = require("../services/customerService");
const AppError = require("../utils/AppError");

async function linkCustomer(req, res, next) {
  try {
    const { customerId } = req.body;
    const userId = req.user.sub;

    if (!customerId) {
      return next(new AppError("Customer ID is required", 400));
    }

    const customer = await customerService.linkCustomerToUser(
      customerId,
      userId,
    );

    return res.status(200).json({
      message: "Customer linked to user successfully",
      data: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        user_id: customer.user_id,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  linkCustomer,
};
