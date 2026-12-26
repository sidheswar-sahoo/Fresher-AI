import express from "express";
import dotenv from "dotenv";
import dns from "dns";

import { connectDB } from "./configs/db.js";
import roadmapRouter from "./routes/roadmap.route.js";

dotenv.config();

// Fix MongoDB SRV DNS resolution issue
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 6004;

// Roadmap routes
app.use("/", roadmapRouter);

// Start server
app.listen(PORT, async () => {
    console.log(`Roadmap-service Started on ${PORT}`);

    try {
        await connectDB();
        console.log("Roadmap DB Connected");
    } catch (error) {
        console.error("Roadmap DB Connection Failed:", error);
    }
});