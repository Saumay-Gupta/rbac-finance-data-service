import { Router } from "express";
import { loginUser } from "../controllers/loginUser.js";

const authRouter = Router();

authRouter.post("/login", loginUser);

export default authRouter;
