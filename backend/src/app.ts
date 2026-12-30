import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import { errorHandler } from "./middlewares/error.middleware.js";
import { AppError } from "./utils/AppError.js";
import { env } from "./config/env.js";

import authRoutes from "./modules/auth/auth.routes.js";

const app = express();


app.use(helmet());


app.use(cors({
    origin: env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
}));


app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));


const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later.",
    },
});

app.use(limiter);


app.use(express.json({ limit: "1mb" }));


app.use(cookieParser());


app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AcadEval API is running",
    });
});


app.use("/api/v1/auth", authRoutes);

app.use((req, res, next) => {
    next(new AppError("Route not found", 404));
});

app.use(errorHandler);

export default app;