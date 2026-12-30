import mongoose, { type HydratedDocument } from "mongoose";

export type UserRole = "admin" | "advisor" | "intern";

export type UserStatus = "pending" | "active" | "blocked";

export interface IUser {
    name: string;
    email: string;
    passwordHash?: string;
    role: UserRole;
    status: UserStatus;
    profileImage?: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

const userSchema = new mongoose.Schema<IUser>(
    {
        name: {
            type: String,
            trim: true,
            required: true,
            minlength: 2,
            maxlength: 100,
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            required: true,
            unique: true,
            maxlength: 254,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        },

        passwordHash: {
            type: String,
            select: false,
            required: function (this: IUser) {
                return this.status === "active";
            },
        },

        role: {
            type: String,
            enum: ["admin", "advisor", "intern"],
            required: true,
        },

        status: {
            type: String,
            enum: ["pending", "active", "blocked"],
            default: "pending",
        },

        profileImage: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const User = mongoose.model<IUser>("User", userSchema);

export default User;