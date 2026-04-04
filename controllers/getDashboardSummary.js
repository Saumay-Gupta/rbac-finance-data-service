import mongoose from "mongoose";
import recordModel from "../models/record.js";

const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    // 💰 Total Income
    const incomeResult = await recordModel.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          amountType: "income"
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    // 💸 Total Expense
    const expenseResult = await recordModel.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          amountType: "expense"
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    const totalIncome = incomeResult[0]?.total || 0;
    const totalExpense = expenseResult[0]?.total || 0;

    // 📊 Net Balance
    const netBalance = totalIncome - totalExpense;

    res.status(200).json({
      totalIncome,
      totalExpense,
      netBalance
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching dashboard summary",
      error: error.message
    });
  }
};

export default getDashboardSummary;