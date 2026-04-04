import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    'userId':{
        type: String,
        required: true,
        unique: true,
    },
    'password':{
        type: String,
        required: true,
    },
    'role':{
        type: String,
        required: true,
        enum:['Viewer','Analyst','Admin']
    },
    'status':{
        type: String,
        required: true,
        enum:['Active', 'Inactive']
    }
}, {
    timestamps:true
})


const userModel = mongoose.model('User', userSchema) 
export default userModel