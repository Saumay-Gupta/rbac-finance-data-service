import { Router } from "express";
import authenticateToken from "../middlewares/authenticateToken.js";
import authorizationRole from "../middlewares/authorizationRoles.js";
import getAllRecords from "../controllers/getAllRecords.js";
import createRecords from "../controllers/createRecords.js";
import updateRecords from "../controllers/updateRecords.js";
import deleteRecords from "../controllers/deleteRecords.js";

const recordRouter = Router();

recordRouter.use(authenticateToken);

recordRouter.get('/', authorizationRole('Analyst', 'Admin'), getAllRecords);
recordRouter.post('/', authorizationRole('Admin'), createRecords);
recordRouter.put('/update/:id', authorizationRole('Admin'), updateRecords);
recordRouter.put('/delete/:id', authorizationRole('Admin'), deleteRecords);

export default recordRouter;