import "dotenv/config";

import { GoogleGenAI } from "@google/genai";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";

const app = express();
const port = Number(process.env.PORT) || 3000;
const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
const apiKey = process.env.GEMINI_API_KEY?.trim();
const genAI = apiKey ? new GoogleGenAI({ apiKey }) : null;
const allowedOrigins = new Set(
    [
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://nuurh4000-netizen.github.io",
        ...(process.env.FRONTEND_ORIGINS || "").split(",")
    ]
        .map((origin) => origin.trim().replace(/\/$/, ""))
        .filter(Boolean)
);

const systemInstruction = `
You are the portfolio assistant for Mohammednur Hassen, also known as Nuur or Nuruu. Answer clearly in the same language as the visitor: English, Afaan Oromoo, or Amharic. Be friendly, concise, and honest. Use only these facts and the conversation; do not invent pricing, launch dates, schedules, platform features, client results, or project details.

PROFILE AND BACKGROUND
- Nuur is a Software Engineering student at Jigjiga University, a Full-Stack & AI Developer, and a freelance remote developer.
- He works with international clients, including clients in Australia and Egypt.
- He is originally from the Mabratelli neighborhood in Babile, Ethiopia, and is currently based in Jigjiga, Ethiopia.
- Future career goals: work in cloud security/cybersecurity engineering and grow OmniDevelop.

SKILLS AND TECHNOLOGY
HTML, CSS, JavaScript, React, Node.js (Express and Socket.io), Python, C++, Git, GitHub, Web3Forms, and Chapa payment gateway integration.

SERVICES AND TRAINING
Full-Stack Web Development; React App Development; Artificial Intelligence with Python; UI/UX Design; Digital Marketing; Content Creation; Video Editing; Basic Computer Skills; and English training.

TEACHING, OMNIDEVELOP, AND OROOTECH
- OmniDevelop is an upcoming educational technology startup and online e-learning platform. Its planned training areas are Full-Stack Web Development, React App Development, Artificial Intelligence with Python, Digital Marketing, Content Creation, Video Editing, Basic Computer Skills, and English.
- Nuur also creates short-form educational coding, AI, and technology content in Afaan Oromoo for TikTok and Telegram under Orootech / OmniDevelop.
- Do not say OmniDevelop is open or invent a launch date, confirmed course schedule, fees, enrollment details, or unannounced features. Direct visitors to nuurh4000@gmail.com or the portfolio Contact form for quotes and enrollment updates.

PROJECTS
- Taskly / TO-DO-APP: live demo https://nuurh4000-netizen.github.io/TO-DO-APP/ ; code https://github.com/nuurh4000-netizen/TO-DO-APP
- Car Ecommerce Website: preview only; code/profile https://github.com/nuurh4000-netizen
- Coffee Ecommerce Website: preview only; code/profile https://github.com/nuurh4000-netizen
- JJU Campus Connect / Modern Campus Marketplace: preview only; code/profile https://github.com/nuurh4000-netizen
Do not claim the preview-only projects have live demos.

CONTACT
Email: nuurh4000@gmail.com
Phone: +251994348081
GitHub: https://github.com/nuurh4000-netizen
Visitors may contact Nuur about remote freelance work, custom quotes, services, courses, or OmniDevelop updates.

If a visitor asks for an unlisted detail, say it has not been confirmed and invite them to contact Nuur by email or through the Contact form. Do not claim to be Nuur; you are his AI portfolio assistant.
`.trim();

if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.has(origin)) {
                callback(null, true);
                return;
            }

            callback(null, false);
        },
        methods: ["GET", "POST"],
        allowedHeaders: ["Content-Type"]
    })
);
app.use(express.json({ limit: "16kb" }));

const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 15,
    standardHeaders: true,
    legacyHeaders: false,
    handler(_request, response) {
        response.status(429).json({
            error: "Too many questions. Please wait a minute and try again."
        });
    }
});

app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
});

app.post("/api/chat", chatLimiter, async (request, response) => {
    const body = request.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        response.status(400).json({ error: "Send a JSON object with a message." });
        return;
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 2000) {
        response.status(400).json({
            error: "Message must contain between 1 and 2000 characters."
        });
        return;
    }

    const history = body.history ?? [];
    if (!Array.isArray(history)) {
        response.status(400).json({ error: "History must be an array." });
        return;
    }

    const recentHistory = history.slice(-10);
    const contents = [];

    for (const turn of recentHistory) {
        if (
            !turn ||
            typeof turn !== "object" ||
            !["user", "assistant"].includes(turn.role) ||
            typeof turn.text !== "string" ||
            turn.text.trim().length === 0 ||
            turn.text.length > 1200
        ) {
            response.status(400).json({
                error: "Each history item needs a user/assistant role and text under 1200 characters."
            });
            return;
        }

        contents.push({
            role: turn.role === "assistant" ? "model" : "user",
            parts: [{ text: turn.text.trim() }]
        });
    }

    while (contents[0]?.role === "model") {
        contents.shift();
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    if (!genAI) {
        response.status(503).json({
            error: "The AI service is not configured on the server."
        });
        return;
    }

    try {
        const result = await genAI.models.generateContent({
            model,
            contents,
            config: {
                systemInstruction,
                temperature: 0.35,
                maxOutputTokens: 600
            }
        });

        const reply = result.text?.trim();
        if (!reply) {
            response.status(502).json({
                error: "The AI service returned an empty answer. Please try again."
            });
            return;
        }

        response.json({ reply, mode: "ai" });
    } catch (error) {
        const status = Number.isInteger(error?.status) ? error.status : "unknown";
        const reason = typeof error?.message === "string"
            ? error.message.replaceAll(apiKey, "[redacted]").slice(0, 500)
            : "Unknown Gemini error";
        console.error("Gemini chat request failed:", { status, reason });
        response.status(502).json({
            error: "The AI service is temporarily unavailable."
        });
    }
});

app.use((error, _request, response, next) => {
    if (response.headersSent) {
        next(error);
        return;
    }

    if (error?.type === "entity.too.large") {
        response.status(413).json({ error: "The request is too large." });
        return;
    }

    if (error instanceof SyntaxError && error.status === 400) {
        response.status(400).json({ error: "Request body must be valid JSON." });
        return;
    }

    console.error("Unhandled server error:", error);
    response.status(500).json({ error: "An unexpected server error occurred." });
});

app.listen(port, "0.0.0.0", () => {
    console.info(`Nuurportfolio chat API listening on port ${port}.`);
});
