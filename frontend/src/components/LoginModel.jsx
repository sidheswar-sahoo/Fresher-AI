import React, { useState } from "react";
import { FiX } from "react-icons/fi";
import { motion } from "motion/react";
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from "firebase/auth";

import { auth, provider } from "../utils/firebase";
import api from "../utils/axios";

function LoginModel({ onClose, setUser }) {

    const [loading, setLoading] = useState(false);

    const handleGoogleAuth = async () => {

        // Prevent multiple popup requests
        if (loading) return;

        try {
            setLoading(true);

            console.log("Starting Google authentication...");

            // 1. Open Google authentication popup
            const result = await signInWithPopup(auth, provider);

            console.log("Firebase authentication successful");

            // 2. Get Firebase ID token
            const token = await result.user.getIdToken();

            console.log("Firebase token received");

            // 3. Send token to backend
            const response = await api.post(
                "/api/auth/login",
                { token }
            );

            console.log("Backend login successful");

            // 4. Save logged-in user
            setUser(response?.data?.user);

            // 5. Close login modal
            onClose();

        } catch (error) {

            console.error(
                "Google Authentication Error:",
                error
            );

            if (error.code === "auth/popup-closed-by-user") {

                console.log(
                    "Google login popup was closed by the user."
                );

            } else if (error.code === "auth/popup-blocked") {

                console.log(
                    "Google login popup was blocked by the browser. Please allow popups for localhost."
                );

            } else if (error.code === "auth/cancelled-popup-request") {

                console.log(
                    "Another Google authentication popup is already active."
                );

            } else {

                console.log(
                    "Firebase error code:",
                    error.code
                );

                console.log(
                    "Firebase error message:",
                    error.message
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center
            justify-center bg-black/40 backdrop-blur-md px-4"
        >

            <div
                className="relative w-full max-w-sm
                bg-[#0A0A0A]/80 backdrop-blur-2xl
                border border-white/10
                rounded-2xl
                overflow-hidden
                shadow-[0_8px_32px_rgba(0,0,0,0.25)]"
            >

                {/* Background gradient */}

                <div
                    className="absolute inset-0
                    bg-gradient-to-br from-white/[0.08]
                    via-transparent to-transparent
                    pointer-events-none"
                />

                <div className="relative p-7">

                    {/* Close button */}

                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="absolute top-4 right-4
                        text-white/30 hover:text-white
                        transition-colors
                        disabled:opacity-50"
                    >
                        <FiX size={16} />
                    </button>

                    {/* Heading */}

                    <h2
                        className="text-lg font-bold
                        text-center mb-2 text-white"
                    >
                        Sign In to{" "}
                        <span
                            className="font-extrabold text-lg
                            tracking-tight text-white"
                        >
                            FresherAI
                        </span>
                    </h2>

                    <p
                        className="text-white/45
                        text-center text-xs"
                    >
                        Continue your AI interview journey
                    </p>

                    {/* Google Login */}

                    <div className="mt-7">

                        <motion.button
                            onClick={handleGoogleAuth}
                            disabled={loading}

                            whileHover={
                                !loading
                                    ? { scale: 1.04 }
                                    : {}
                            }

                            whileTap={
                                !loading
                                    ? { scale: 0.97 }
                                    : {}
                            }

                            className="w-full flex items-center
                            justify-center gap-3 py-3
                            rounded-xl border border-white/15
                            bg-white/10 backdrop-blur-md
                            hover:border-white/25
                            hover:bg-white/[0.14]
                            shadow-inner transition-all
                            disabled:opacity-50
                            disabled:cursor-not-allowed"
                        >

                            <FcGoogle size={18} />

                            <span
                                className="text-white
                                font-medium text-sm"
                            >
                                {loading
                                    ? "Signing in..."
                                    : "Continue with Google"}
                            </span>

                        </motion.button>

                    </div>
                </div>

                {/* Footer */}

                <div
                    className="relative border-t
                    border-white/10 bg-black/30
                    p-4 text-center"
                >
                    <p className="text-white/30 text-xs">
                        Secure authentication powered by Firebase
                    </p>
                </div>

            </div>

        </div>
    );
}

export default LoginModel;
