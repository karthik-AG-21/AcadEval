import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "./AppError.js";
import type { AccessTokenPayload, RefreshTokenPayload, } from "../modules/auth/auth.types.js";

// Access token payload validation
const accessTokenSchema = z.object({
    sub: z.string().min(1),
    role: z.enum(["admin", "advisor", "intern"]),
    sid: z.string().min(1),
    type: z.literal("access"),
    iat: z.number().int(),
    exp: z.number().int(),
});

// Refresh token payload validation
const refreshTokenSchema = z.object({
    sub: z.string().min(1),
    sid: z.string().min(1),
    jti: z.string().min(1),
    type: z.literal("refresh"),
    iat: z.number().int(),
    exp: z.number().int(),
});

// Generate access token
export const generateAccessToken = (payload: AccessTokenPayload): string => {

    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {algorithm: "HS256",expiresIn: env.JWT_ACCESS_EXPIRES_IN,});

};

// Generate refresh token
export const generateRefreshToken = (payload: RefreshTokenPayload): string => {

    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {algorithm: "HS256",expiresIn: env.JWT_REFRESH_EXPIRES_IN,});

};

// Verify access token
export const verifyAccessToken = (token: string): AccessTokenPayload => {
    try {

        const decoded = jwt.verify(token,env.JWT_ACCESS_SECRET,{algorithms: ["HS256"],}

        );

        const result = accessTokenSchema.safeParse(decoded);

        if (!result.success) {

            throw new AppError("Invalid access token payload", 401);
        }

        return result.data;
        
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            throw new AppError("Access token expired", 401);
        }

        if (error instanceof jwt.JsonWebTokenError) {
            throw new AppError("Invalid access token", 401);
        }

        throw error;
    }
};

// Verify refresh token
export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
    try {
        const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, { algorithms: ["HS256"]});

        const result = refreshTokenSchema.safeParse(decoded);

        if (!result.success) {
            throw new AppError("Invalid refresh token payload", 401);
        }

        return result.data;

    } catch (error) {

        if (error instanceof jwt.TokenExpiredError) {
            throw new AppError("Refresh token expired", 401);
        }

        if (error instanceof jwt.JsonWebTokenError) {

            throw new AppError("Invalid refresh token", 401);
        }

        throw error;
    }
};