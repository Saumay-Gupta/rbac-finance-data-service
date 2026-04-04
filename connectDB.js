import mongoose from 'mongoose'


export const connectDB = async () => {
    try {
        await mongoose.connect(`${process.env.MongoDB}`);
        console.log("DB running");
    } catch (error) {
        console.log("DB connection err:", error);
    }
}