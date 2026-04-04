import express from "express"
import env from 'dotenv'

import authRouter from './routes/auth.js'
import userRouter from './routes/user.js'
import recordRouter from './routes/record.js'
import dashboardRouter from './routes/dashboard.js'
import { connectDB } from "./connectDB.js";
import { swaggerUi, swaggerSpec } from "./swaggerConfig.js";

env.config();

const app = express();
app.use(express.json());

connectDB();

// Swagger API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Public routes (no auth required)
app.use('/auth', authRouter);

// Protected routes (JWT auth is applied inside each router)
app.use('/user', userRouter);
app.use('/record', recordRouter);
app.use('/dashboard', dashboardRouter);

app.listen(process.env.PORT, (req, res)=>{
    console.log('Server running');
})