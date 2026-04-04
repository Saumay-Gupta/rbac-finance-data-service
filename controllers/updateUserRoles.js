import userModel from "../models/user.js";

const updateUserRoles = async (req, res) => {
  try {
    const {id} = req.params;
    const { role } = req.body;

    const validRole = ["Viewer", "Analyst", 'Admin'];
    if (!validRole.includes(role)) {
      return res.status(400).json({ message: "Invalid role value" });
    }

    const updatedUser = await userModel.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "No user found" });
    }

    res.status(200).json({
      message: "User role updated successfully",
      user: updatedUser
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating user role",
      error: error.message
    });
  }
};

export default updateUserRoles;