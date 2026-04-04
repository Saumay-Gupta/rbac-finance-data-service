import recordModel from "../models/record.js";

const updateRecords = async (req, res) =>{
    try {
        const {id} = req.params;
        const {amount, amountType, category, date, description} = req.body;
        
        const updatedRecord = await recordModel.findByIdAndUpdate(
            id,
            {amount, amountType, category, date, description},
            {new:true},
        )
        
        if(!updatedRecord){
            return res.status(404).json({message: 'Record not found'});
        }

        res.status(200).json({message: 'Record Updated'});

    } catch (error) {
        return res.status(500).json({
            message: "Error updating records",
            error: error.message
        })
    }
}

export default updateRecords;