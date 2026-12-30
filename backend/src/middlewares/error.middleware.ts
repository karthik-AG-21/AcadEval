import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

export const errorHandler = (error: unknown, req: Request, res: Response,  next: NextFunction ): void => {

    if (res.headersSent) {
        next(error);
        return;
    }

    // Custom application errors
    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
        return;
    }

    // Mongoose validation errors
    if (error instanceof mongoose.Error.ValidationError) {
        res.status(400).json({
            success: false,
            message: "Database validation failed",
        });
        return;
    }

    // Invalid MongoDB field values
    if (error instanceof mongoose.Error.CastError) {
        res.status(400).json({
            success: false,
            message: "Invalid field value",
        });
        return;
    }

    // Duplicate database keys
    if (error instanceof mongoose.mongo.MongoServerError &&error.code === 11000) {
        res.status(409).json({
            success: false,
            message: "Record already exists",
        });
        return;
    }

    // Express request parsing errors
    if (error instanceof Error && "type" in error) {

        if (error.type === "entity.parse.failed") {
            res.status(400).json({
                success: false,
                message: "Invalid JSON format",
            });
            return;
        }

        if (error.type === "entity.too.large") {
            res.status(413).json({
                success: false,
                message: "Request body is too large",
            });
            return;
        }
    }

    // Unexpected server errors
    console.error("Unexpected error:", error);

    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};