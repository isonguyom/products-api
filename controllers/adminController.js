const adminService = require("../services/adminService");

async function getAllUsers(req, res, next) {
  try {
    const users = await adminService.getAllUsers();
    return res
      .status(200)
      .json({ message: "Users retrieved successfully", data: users });
  } catch (error) {
    next(error);
  }
}


module.exports = {
  getAllUsers,
};