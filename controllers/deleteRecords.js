import recordModel from "../models/record.js";

const deleteRecords = async (req, res) =>{
    try {
        const {id} = req.params;
        
        const deleteRecord = await recordModel.findByIdAndDelete(id)
        
        if(!deleteRecord){
            return res.status(404).json({message: 'Record not found'});
        }

        res.status(200).json({message: 'Record Deleted'});

    } catch (error) {
        return res.status(500).json({
            message: "Error deleting records",
            error: error.message
        })
    }
}

export default deleteRecords;