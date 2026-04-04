import recordModel from "../models/record.js";

const createRecords = async (req, res) =>{
    try {
        const {amount, amountType, category, date, description} = req.body;

        await recordModel.create({
                user: req.user._id,
                amount, 
                amountType, 
                category, 
                date, 
                description
        })

        res.status(200).json({
            message:'Record Created Successfully'
        })

    } catch (error) {
        return res.status(500).json({
            message: "Error creating records",
            error: error.message
        })
    }
}

export default createRecords;