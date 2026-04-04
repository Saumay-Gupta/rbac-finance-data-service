import mongoose from "mongoose";

const recordSchema = new mongoose.Schema({
    'user': {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    'amount':{
        type: Number,
        required: true
    },
    'amountType':{
        type: String,
        required:true,
        enum: ['income','expense']
    },
    'category':{
        type:String,
        required:true
    },
    'date':{
        type: Date,
        required: true
    },
    'description':{
        type:String,
        required: true,
    }
},{
    timestamps:true
})

const recordModel = mongoose.model('Record', recordSchema);

export default recordModel;