import userModel from "../models/user.js";

const updateUserStatus = async (req, res) => {
  try {
    const {id} = req.params;
    const {status} = req.body;

    const validStatus = ["Active", "Inactive"];
    if (!validStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updatedUser = await userModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "No user found" });
    }

    res.status(200).json({
      message: "User status updated successfully",
      user: updatedUser
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating user status",
      error: error.message
    });
  }
};

export default updateUserStatus;