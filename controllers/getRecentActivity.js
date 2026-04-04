import recordModel from "../models/record.js";

export const getRecentRecords = async (req, res) => {
    try {
        const userId = req.user._id;
        const records = await recordModel
            .find({ user: userId })
            .sort({ date: -1 })
            .limit(5);

        if (!records) {
            return res.status(200).json({ message: 'No recent records available' })
        }
        res.status(200).json(records);

    } catch (error) {
        res.status(500).json({ message: "Error fetching recent records" });
    }
};