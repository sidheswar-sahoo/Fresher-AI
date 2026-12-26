
import crypto from "crypto";
import { getAuth } from "firebase-admin/auth";

import { app } from "../configs/firebase.js";
import User from "../model/user.model.js";
import redis from "../../../shared/redis/redis.js";

export const login = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Firebase token is required."
            });
        }

        const decoded = await getAuth(app).verifyIdToken(token);

        let user = await User.findOne({
            firebaseUid: decoded.uid
        });

        if (!user) {
            user = await User.create({
                firebaseUid: decoded.uid,
                email: decoded.email,
                name: decoded.name
            });
        }

        const sessionId = crypto.randomUUID();

        await redis.set(
            `session:${sessionId}`,
            JSON.stringify({
                userId: user._id,
                name: user.name,
                email: user.email,
                interviewCoin: user.interviewCoin
            }),
            "EX",
            60 * 60 * 24 * 7
        );

        res.cookie("session", sessionId, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: 1000 * 60 * 60 * 24 * 7
        });

        return res.json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
};

export const logout = async (req, res) => {
    try {
        const sessionId = req.cookies?.session;

        if (sessionId) {
            await redis.del(`session:${sessionId}`);
        }

        res.clearCookie("session", {
            httpOnly: true,
            secure: true,
            sameSite: "none"
        });

        return res.json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const useInterviewCoins = async (req, res) => {
    try {
        // 1. Check session cookie
        const sessionId = req.cookies?.session;

        if (!sessionId) {
            return res.status(401).json({
                success: false,
                message: "Session cookie missing. Please log in again."
            });
        }

        // 2. Fetch session from Redis
        const session = await redis.get(`session:${sessionId}`);

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please log in again."
            });
        }

        const sessionData = JSON.parse(session);

        // 3. Validate coin amount
        const { coins, action } = req.body;
        const coinAmount = Number(coins);

        if (
            coins === undefined ||
            coins === null ||
            coins === "" ||
            !Number.isFinite(coinAmount) ||
            coinAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid coin amount is required."
            });
        }

        // 4. Find user
        const user = await User.findById(sessionData.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // 5. Check coin balance
        const availableCoins = Number(user.interviewCoin ?? 0);

        if (availableCoins < coinAmount) {
            return res.status(403).json({
                success: false,
                message: "Not enough interview coins.",
                interviewCoin: availableCoins
            });
        }

        // 6. Deduct coins
        user.interviewCoin = availableCoins - coinAmount;
        await user.save();

        // 7. Update Redis session
        await redis.set(
            `session:${sessionId}`,
            JSON.stringify({
                userId: user._id,
                name: user.name,
                email: user.email,
                interviewCoin: user.interviewCoin
            }),
            "EX",
            60 * 60 * 24 * 7
        );

        return res.status(200).json({
            success: true,
            message: "Interview coins updated successfully.",
            action,
            interviewCoin: user.interviewCoin
        });

    } catch (error) {
        console.error("useInterviewCoins error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const addCoins = async (req, res) => {
    try {
        const sessionId = req.cookies?.session;

        if (!sessionId) {
            return res.status(401).json({
                success: false,
                message: "Session cookie missing. Please log in again."
            });
        }

        const session = await redis.get(`session:${sessionId}`);

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please log in again."
            });
        }

        const sessionData = JSON.parse(session);
        const { coins } = req.body;
        const coinAmount = Number(coins);

        if (
            coins === undefined ||
            coins === null ||
            coins === "" ||
            !Number.isFinite(coinAmount) ||
            coinAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid coin amount is required."
            });
        }

        const user = await User.findById(sessionData.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        user.interviewCoin =
            Number(user.interviewCoin ?? 0) + coinAmount;

        await user.save();

        // Update Redis session
        await redis.set(
            `session:${sessionId}`,
            JSON.stringify({
                userId: user._id,
                name: user.name,
                email: user.email,
                interviewCoin: user.interviewCoin
            }),
            "EX",
            60 * 60 * 24 * 7
        );

        return res.status(200).json({
            success: true,
            message: "Coins added successfully.",
            interviewCoin: user.interviewCoin
        });

    } catch (error) {
        console.error("addCoins error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
