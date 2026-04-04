import mongoose from "mongoose";
import recordModel from "../models/record.js";


export const getMonthlyTrends = async (req, res) => {
    try {
        const userId = req.user._id;
        const trends = await recordModel.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(userId),
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: "$date" },
                        year: { $year: "$date" }
                    },
                    total: { $sum: "$amount" }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        if (!trends) {
            return res.status(200).json({ message: 'No Monthly trends available' });
        }

        res.status(200).json(trends);

    } catch (error) {
        res.status(500).json({ message: "Error fetching trends" });
    }
};