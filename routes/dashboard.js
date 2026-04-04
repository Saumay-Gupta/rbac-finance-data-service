import { Router } from "express";
import authenticateToken from "../middlewares/authenticateToken.js";
import authorizationRole from "../middlewares/authorizationRoles.js";
import getDashboardSummary from "../controllers/getDashboardSummary.js";
import { getCategorySummary } from "../controllers/getCategorySummary.js";
import { getRecentRecords } from "../controllers/getRecentActivity.js";

const dashboardRouter = Router();

dashboardRouter.use(authenticateToken);

dashboardRouter.get('/summary', authorizationRole('Viewer', 'Analyst', 'Admin'), getDashboardSummary);
dashboardRouter.get('/category', authorizationRole('Viewer', 'Analyst', 'Admin'), getCategorySummary);
dashboardRouter.get('/recent', authorizationRole('Viewer', 'Analyst', 'Admin'), getRecentRecords);


export default dashboardRouter;