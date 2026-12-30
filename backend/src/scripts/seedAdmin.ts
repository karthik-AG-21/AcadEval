import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import connectDB from "../config/database.js";
import User from "../modules/users/users.model.js";

const seedAdmin = async (): Promise<void> => {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Missing admin environment variables");
        }

        await connectDB();

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            if (existingAdmin.role !== "admin") {
                throw new Error("This email already belongs to another role");
            }

            console.log("Admin account already exists");
            return;
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await User.create({
            name,
            email,
            passwordHash,
            role: "admin",
            status: "active",
        });

        console.log("Admin account created successfully");
    } catch (error) {
        console.error("Admin seeding failed:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();