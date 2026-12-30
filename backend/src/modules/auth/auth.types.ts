import type { UserRole } from "../users/users.model.js";

export interface AccessTokenPayload {
    sub: string;
    role: UserRole;
    sid: string;
    type: "access";
}

export interface RefreshTokenPayload {
    sub: string;
    sid: string;
    jti: string;
    type: "refresh";
}