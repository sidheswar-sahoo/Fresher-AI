import express from "express";
import dotenv from "dotenv";
import dns from "dns";

import { connectDB } from "./config/db.js";
import interviewRouter from "./routes/interview.route.js";

dotenv.config();

// Fix MongoDB SRV DNS resolution issue
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();

// Middleware
app.use(express.json());

// Port
const PORT = process.env.PORT || 6003;

// Health check
app.get("/", (req, res) => {
    res.send("Hello from Interview-service");
});

// Interview routes
app.use("/", interviewRouter);

// Start server
app.listen(PORT, async () => {
    console.log(`Interview-service Started on ${PORT}`);

    try {
        await connectDB();
        console.log("Interview DB Connected");
    } catch (error) {
        console.error("Interview DB Connection Failed:", error);
    }
});