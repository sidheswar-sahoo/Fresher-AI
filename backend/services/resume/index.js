import express from "express";
import dotenv from "dotenv";
import dns from "dns";

import { connectDB } from "./config/db.js";
import resumeRouter from "./routes/resume.route.js";

dotenv.config();

// Fix MongoDB SRV DNS resolution issue
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 6002;

// Health check
app.get("/", (req, res) => {
    res.send("Hello from Resume-service");
});

// Resume routes
app.use("/", resumeRouter);

// Start server
app.listen(PORT, async () => {
    console.log(`Resume-service Started on ${PORT}`);

    try {
        await connectDB();
        console.log("Resume DB Connected");
    } catch (error) {
        console.error("Resume DB Connection Failed:", error);
    }
});