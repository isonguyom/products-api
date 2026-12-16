
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Customer } = require("../models");
const customerService = require("../services/customerService");

test("should link an unlinked customer to a user", async () => {
  const originalFindByPk = Customer.findByPk;
  const originalFindOne = Customer.findOne;

  const customer = {
    id: "customer-1",
    user_id: null,

    async save() {
      return this;
    },
  };

  try {
    Customer.findByPk = async () => customer;
    Customer.findOne = async () => null;

    const result = await customerService.linkCustomerToUser(
      "customer-1",
      "user-1",
    );

    assert.strictEqual(result, customer);
    assert.strictEqual(customer.user_id, "user-1");
  } finally {
    Customer.findByPk = originalFindByPk;
    Customer.findOne = originalFindOne;
  }
});


test("should reject when the customer does not exist", async () => {
  const originalFindByPk = Customer.findByPk;

  try {
    Customer.findByPk = async () => null;

    await assert.rejects(
      customerService.linkCustomerToUser("unknown", "user-1"),
      {
        message: "Customer not found",
        statusCode: 404,
      },
    );
  } finally {
    Customer.findByPk = originalFindByPk;
  }
});

test("should reject when the customer is linked to another user", async () => {
  const originalFindByPk = Customer.findByPk;

  const customer = {
    id: "customer-1",
    user_id: "user-2",
  };

  try {
    Customer.findByPk = async () => customer;

    await assert.rejects(
      customerService.linkCustomerToUser("customer-1", "user-1"),
      {
        message: "Customer is already linked to another user",
        statusCode: 409,
      },
    );
  } finally {
    Customer.findByPk = originalFindByPk;
  }
});

test("should reject when the user is already linked to another customer", async () => {
  const originalFindByPk = Customer.findByPk;
  const originalFindOne = Customer.findOne;

  const customer = {
    id: "customer-1",
    user_id: null,
  };

  try {
    Customer.findByPk = async () => customer;
    Customer.findOne = async () => ({
      id: "customer-2",
      user_id: "user-1",
    });

    await assert.rejects(
      customerService.linkCustomerToUser("customer-1", "user-1"),
      {
        message: "User is already linked to another customer",
        statusCode: 409,
      },
    );
  } finally {
    Customer.findByPk = originalFindByPk;
    Customer.findOne = originalFindOne;
  }
});


const { UniqueConstraintError } = require("sequelize");

test("should convert a database uniqueness conflict into a 409 error", async () => {
  const originalFindByPk = Customer.findByPk;
  const originalFindOne = Customer.findOne;

  const customer = {
    id: "customer-1",
    user_id: null,

    async save() {
      throw new UniqueConstraintError({
        message: "Unique constraint violation",
      });
    },
  };

  try {
    Customer.findByPk = async () => customer;
    Customer.findOne = async () => null;

    await assert.rejects(
      customerService.linkCustomerToUser("customer-1", "user-1"),
      {
        message: "Customer or user is already linked",
        statusCode: 409,
      },
    );
  } finally {
    Customer.findByPk = originalFindByPk;
    Customer.findOne = originalFindOne;
  }
});
