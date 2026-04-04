import bcrypt from "bcrypt";
import userModel from "../models/user.js";

const createUser = async (req, res) =>{
    try {
        const {userId, password, role, status} = req.body;
        const user = await userModel.findOne({userId: userId});

        if (user) {
            return res.status(409).json({ message: "User Already Exist"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await userModel.create({
            userId,
            password: hashedPassword,
            role,
            status
        })

        res.status(201).json({ message: "User Created"});

    } catch (error) {
        res.status(500).json({message: 'Error Creating Users'});
    }
}

export default createUser;