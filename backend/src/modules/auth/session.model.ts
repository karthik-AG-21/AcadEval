import mongoose, { type HydratedDocument } from "mongoose";

export interface ISession {
    userId: mongoose.Types.ObjectId;
    refreshTokenHash: string;
    expiresAt: Date;
    revokedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export type SessionDocument = HydratedDocument<ISession>;

const sessionSchema = new mongoose.Schema<ISession>(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        refreshTokenHash: {
            type: String,
            required: true,
            select: false,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        revokedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Automatically remove expired sessions
sessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// Efficiently find sessions belonging to a user
sessionSchema.index({
    userId: 1,
    revokedAt: 1,
});

const Session = mongoose.model<ISession>(
    "Session",
    sessionSchema
);

export default Session;