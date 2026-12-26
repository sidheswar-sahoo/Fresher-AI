
import llm from "../config/llm.js";
import hrInterviewPrompt from "../prompts/hrInterviewPrompt.js";
import technicalInterviewPrompt from "../prompts/technicalInterviewPrompt.js";

export const interviewAgent = async (data) => {
    try {
        const prompt =
            data.type?.toLowerCase()==="hr"
                ? hrInterviewPrompt(data)
                : technicalInterviewPrompt(data);

        const response=await llm.invoke(prompt);

        // Extract AI response safely
        let content =response.content;

        if (Array.isArray(content)) {
            content =content
                .map((item)=>
                    typeof item=== "string"
                        ? item
                        : item.text || ""
                )
                .join("");
        }

        if (typeof content !== "string" || !content.trim()) {
            throw new Error("AI returned an empty or invalid response.");
        }

        // Remove Markdown code fences
        const cleaned = content
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        // Parse AI response into JSON
        return JSON.parse(cleaned);

    } catch (error) {
        console.error("\n========== INTERVIEW AGENT ERROR ==========");
        console.error("Error name:", error?.name);
        console.error("Error message:", error?.message);
        console.error("Error details:", error?.response?.data);
        console.error("===========================================\n");

        // Preserve the original error for debugging
        throw error;
    }
};
