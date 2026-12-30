import "dotenv/config";
import mongoose from "mongoose";
import type { Server } from "node:http";

import app from "./app.js";
import connectDB from "./config/database.js";
import { env } from "./config/env.js";

const PORT = env.PORT;
const SHUTDOWN_TIMEOUT = 10000;

let server: Server | undefined;
let isShuttingDown = false;

const shutdown = async (reason: string, exitCode = 0): Promise<void> => {

    if (isShuttingDown) return;

    isShuttingDown = true;

    console.log(`Shutdown initiated: ${reason}`);

    const timeout = setTimeout(() => {
        console.error("Graceful shutdown timed out");
        process.exit(1);
    }, SHUTDOWN_TIMEOUT);

    try {
        if (server?.listening) {
            await new Promise<void>((resolve, reject) => {
                server!.close((error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }

        await mongoose.disconnect();

        console.log("MongoDB disconnected");
        console.log("AcadEval server stopped successfully");

        clearTimeout(timeout);
        process.exit(exitCode);

    } catch (error) {
        console.error("Shutdown failed:", error);

        clearTimeout(timeout);
        process.exit(1);
    }
};

const startServer = async (): Promise<void> => {
    try {
        if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
            throw new Error("Invalid server port");
        }

        await connectDB();

        server = app.listen(PORT, () => {
            console.log(`AcadEval server running on port ${PORT}`);
        });

        server.on("error", (error) => {
            console.error("HTTP server error:", error);
            void shutdown("HTTP server error", 1);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        await shutdown("Startup failure", 1);
    }
};

process.once("SIGINT", () => {
    void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
    void shutdown("SIGTERM");
});

void startServer();