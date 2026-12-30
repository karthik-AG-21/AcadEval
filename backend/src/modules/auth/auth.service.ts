import bcrypt from "bcrypt";
import User from "../users/users.model.js";
import { AppError } from "../../utils/AppError.js";

export const loginUser = async (email: string, password: string) => {

    const user = await User.findOne({
        email: email.trim().toLowerCase(),
    }).select("+passwordHash");

    if (!user || !user.passwordHash) {
        throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401);
    }

    if (user.status === "blocked") {
        throw new AppError("Your account has been blocked", 403);
    }

    if (user.status !== "active") {
        throw new AppError("Your account is not activated", 403);
    }

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
    };
};