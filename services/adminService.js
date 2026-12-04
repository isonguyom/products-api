const { User } = require("../models");

async function getAllUsers() {
  const users = await User.findAll({
    attributes: ["id", "name", "email", "role"],
  });

  return users;
}

module.exports = { getAllUsers };