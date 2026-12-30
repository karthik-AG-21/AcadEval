import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError.js";

export const validate = (schema: ZodType) => {

    return (req: Request, res: Response, next: NextFunction ): void => {

        const result = schema.safeParse(req.body);

        if (!result.success) {
            next(new AppError(result.error.issues[0]?.message ?? "Invalid input", 400));
            return;
        }

        req.body = result.data;

        next();
    };
};