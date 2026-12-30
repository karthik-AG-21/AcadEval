import type { Request, Response, NextFunction } from "express";
import type { LoginInput } from "./auth.validation.js";
import { loginUser } from "./auth.service.js";

export const login = async (req: Request,res: Response,next: NextFunction): Promise<void> => {

    try {
        const { email, password }: LoginInput = req.body;

        const user = await loginUser(email, password);

        res.status(200).json({
            success: true,
            message: "Credentials verified successfully",
            data: user,
        });

    } catch (error) {
        next(error);
    }
};