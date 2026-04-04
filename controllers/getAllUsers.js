import userModel from "../models/user.js";

const getAllUsers = async (req, res) => {
  try {
    const users = await userModel.find({ status: "Active" });

    if (!users || users.length === 0) {
      return res.status(200).json({
        message: "No active users found",
        users: []
      });
    }

    res.status(200).json({
      message: "Users fetched successfully",
      users
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching users",
      error: error.message
    });
  }
};

export default getAllUsers;