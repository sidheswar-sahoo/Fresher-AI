
import redis from "../../../shared/redis/redis.js";
import { resumeAgent } from "../agents/resume.agent.js";
import extractText from "../config/pdf.js";
import Resume from "../models/resume.model.js";
import fs from "fs";

export const uploadResume = async (req, res) => {
    let file;

    try {
        file = req.file;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Resume PDF is required"
            });
        }

        const userId = req.headers["x-user-id"];

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "UserId is required"
            });
        }

        // Extract text from uploaded PDF
        const resumeText = await extractText(file.path);

        // Analyze resume using AI agent
        const aiResponse = await resumeAgent(resumeText);

        const resumeData = JSON.parse(aiResponse);

        // Find existing resume
        let resume = await Resume.findOne({ userId });

        if (resume) {
            Object.assign(resume, {
                ...resumeData,
                extractedText: resumeText
            });

            await resume.save();
        } else {
            resume = await Resume.create({
                userId,
                extractedText: resumeText,
                ...resumeData
            });
        }

        // Cache resume data in Redis
        await redis.set(
            `resume:${userId}`,
            JSON.stringify(resume)
        );

        return res.status(200).json({
            success: true,
            message: "Resume analyzed successfully",
            data: resume
        });

    } catch (error) {
        console.error("Resume upload error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        // Safely delete the uploaded PDF
        if (file?.path) {
            try {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            } catch (cleanupError) {
                console.error(
                    "Resume file cleanup failed:",
                    cleanupError.message
                );
            }
        }
    }
};

export const getResume = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "UserId is required"
            });
        }

        // Check Redis cache first
        const cache = await redis.get(`resume:${userId}`);

        if (cache) {
            return res.status(200).json({
                success: true,
                source: "redis",
                data: JSON.parse(cache)
            });
        }

        // Fetch resume from MongoDB
        const resume = await Resume.findOne({ userId });

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        // Store result in Redis
        await redis.set(
            `resume:${userId}`,
            JSON.stringify(resume)
        );

        return res.status(200).json({
            success: true,
            source: "mongoDb",
            data: resume
        });

    } catch (error) {
        console.error("Get resume error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
