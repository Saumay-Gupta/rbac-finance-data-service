import recordModel from "../models/record";
export const getCategorySummary = async (req, res) => {
    try {
        const userId = req.user.id;

        const categoryData = await recordModel.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(userId),
                }
            },
            {
                $group: {
                    _id: "$category",
                    total: { $sum: "$amount" }
                }
            }
        ]);
        if (!categoryData) {
            return res.status(200).json({ message: 'No data available' });
        }
        res.status(200).json(categoryData);

    } catch (error) {
        res.status(500).json({ message: 'Error fetching categorised data' });
    }
}