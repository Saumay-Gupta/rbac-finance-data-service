import { Router } from "express";
import authenticateToken from "../middlewares/authenticateToken.js";
import authorizationRole from "../middlewares/authorizationRoles.js";
import getAllUsers from "../controllers/getAllUsers.js";
import createUser from "../controllers/createUser.js";
import updateUserStatus from "../controllers/updateUserStatus.js";
import updateUserRoles from "../controllers/updateUserRoles.js";

const userRouter = Router();

userRouter.use(authenticateToken);

userRouter.get('/', authorizationRole('Analyst', 'Admin'), getAllUsers);
userRouter.post('/', authorizationRole('Admin'), createUser);
userRouter.put('/roles/:id', authorizationRole('Admin'), updateUserRoles);
userRouter.put('/status/:id', authorizationRole('Admin'), updateUserStatus);

export default userRouter;