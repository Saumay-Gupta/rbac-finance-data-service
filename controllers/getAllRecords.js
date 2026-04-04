import recordModel from "../models/record.js";

const getAllRecords = async (req, res) => {
  try {
    const { type, category, date } = req.query;

    let filter = { user: req.user._id };

    if (type) filter.amountType = type;
    if (category) filter.category = category;
    if (date) filter.date = date;

    const records = await recordModel.find(filter);

    if(!records || records.length === 0){
      return res.status(200).json({message: 'No record found', records:[]})
    }

    res.status(200).json({
      message: 'Records fetched Successfully',
      records
    });

  } catch (error) {
    res.status(500).json({ message: "Error fetching records" });
  }
};

export default getAllRecords;