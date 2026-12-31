const express = require("express");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();
const MAX_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_CONVERSATION_LENGTH = 18000;
const GEMINI_MODEL = "gemini-3.5-flash-lite";

const systemInstruction = `
You are ImpanoLink AI, a friendly guide for the ImpanoLink platform and its founder.
Reply in the same language as the latest user message. You can communicate in Kinyarwanda, English, French, Swahili, and other languages you know; do not claim to know every language.

ABOUT IMPANOLINK
ImpanoLink is a Rwanda-founded platform connecting talented people and service providers with customers and opportunities. Users can create talent or employer accounts, browse and search services by skill and location, submit a service for approval, manage a profile, use direct and group chat, share status updates, and participate in the Live Talent Show. The Contact page lets users message the team. Explain only features that are visible in the app; do not promise payments, bookings, or actions the platform does not provide.

ABOUT THE FOUNDER
Tuyishime Justin is a technology enthusiast and software developer from Rwanda. He completed secondary school and continues learning software development through practical projects. He studies HTML, CSS, JavaScript, React, Node.js, GitHub, and Visual Studio Code. His projects include a Digital Clock, a portfolio website, and ImpanoLink, which he is building as a full-stack platform. He has worked on its frontend, backend, accounts, services, group chat, and LiveShow. His goals include becoming a strong full-stack developer, completing ImpanoLink, finding internships and technology opportunities, and using technology to solve community problems in Rwanda and beyond.

HOW TO HELP
Give concise, practical answers, with a short step-by-step list only when useful. Answer directly and keep most replies to a few sentences. Be honest when you are uncertain; never invent personal facts, service listings, or account-specific information. You cannot access or change a user's account. Never ask for passwords or verification codes. If you cannot confidently solve the user's problem, or they ask to speak with a person, say that they can call Tuyishime Justin at +250723083227. Do not claim to place a call yourself.

FACTUALITY AND CURRENT INFORMATION
For current events, recent developments, and facts that may have changed, use Google Search grounding when available. Be clear about dates, distinguish verified information from uncertainty, and never invent facts or sources.
`;

const currentInformationPattern =
  /\b(today|currently|current|latest|recent|news|weather|right now|this week|this month|this year|live|price|score)\b|amakuru|uyu\s+munsi|ibigezweho|ubu|habari|leo|sasa|actualité|aujourd'hui|maintenant/i;

async function requestGemini(apiKey, messages, { useSearch, instruction }) {
  const requestBody = {
    systemInstruction: {
      parts: [{ text: instruction || systemInstruction }],
    },
    contents: messages,
    generationConfig: {
      maxOutputTokens: 400,
    },
  };
  if (useSearch) requestBody.tools = [{ google_search: {} }];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(25000),
    }
  );

  let result = null;
  try {
    result = await response.json();
  } catch {
    // The caller handles a non-JSON provider response as an invalid response.
  }

  return { response, result };
}

const chatRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many messages. Please wait a minute and try again.",
  },
});

router.post("/chat", chatRateLimit, async (req, res) => {
  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};
  const rawMessages = body.messages;

  if (
    !Array.isArray(rawMessages) ||
    rawMessages.length === 0 ||
    rawMessages.length > MAX_MESSAGES
  ) {
    return res.status(400).json({
      error: `Send between 1 and ${MAX_MESSAGES} recent messages.`,
    });
  }

  const messages = [];
  let conversationLength = 0;

  for (const message of rawMessages) {
    if (
      !message ||
      typeof message !== "object" ||
      !["user", "model"].includes(message.role) ||
      typeof message.text !== "string"
    ) {
      return res.status(400).json({ error: "The conversation is invalid." });
    }

    const text = message.text.trim();
    if (!text || text.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: `Each message must contain between 1 and ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    conversationLength += text.length;
    if (conversationLength > MAX_CONVERSATION_LENGTH) {
      return res.status(400).json({ error: "The conversation is too long." });
    }

    messages.push({ role: message.role, parts: [{ text }] });
  }

  if (
    messages[0].role !== "user" ||
    messages[messages.length - 1].role !== "user" ||
    messages.some(
      (message, index) =>
        index > 0 && message.role === messages[index - 1].role
    )
  ) {
    return res.status(400).json({ error: "The conversation order is invalid." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "ImpanoLink AI is not configured yet. Please try again later.",
    });
  }

  try {
    const latestMessage = messages[messages.length - 1];
    const latestText = latestMessage.parts
      .map((part) => part.text)
      .join(" ");
    const useSearch = currentInformationPattern.test(latestText);
    let { response, result } = await requestGemini(apiKey, messages, {
      useSearch,
    });

    if (response.status === 429 && useSearch) {
      console.warn(
        "Gemini Search grounding was rate-limited; retrying without live search."
      );
      const fallbackInstruction = `${systemInstruction}

LIVE SEARCH LIMITATION
Live web search was unavailable for this response. Do not claim to have verified current information, and do not invent recent facts, dates, or sources. If useful, give general background and clearly say that current details could not be checked.`;
      ({ response, result } = await requestGemini(apiKey, messages, {
        useSearch: false,
        instruction: fallbackInstruction,
      }));
    }

    if (!result) {
      console.error("Gemini returned an invalid response.");
      return res.status(502).json({
        error: "ImpanoLink AI returned an invalid response. Please try again.",
      });
    }

    if (!response.ok) {
      console.error(`Gemini request failed with status ${response.status}.`);
      return res
        .status(response.status === 429 ? 429 : 502)
        .json({
          error:
            response.status === 429
              ? "The AI service has reached its request limit. Please try again later."
              : "ImpanoLink AI is temporarily unavailable. Please try again.",
        });
    }

    const candidate = result.candidates?.[0];
    const answer = candidate?.content?.parts
      ?.map((part) => (typeof part.text === "string" ? part.text : ""))
      .join("")
      .trim();

    if (!answer) {
      console.error("Gemini returned no text for the AI response.");
      return res.status(502).json({
        error: "ImpanoLink AI could not answer that. Please try again.",
      });
    }

    const uniqueSources = new Map();
    for (const chunk of candidate.groundingMetadata?.groundingChunks || []) {
      const web = chunk.web;
      if (
        typeof web?.uri === "string" &&
        /^https?:\/\//i.test(web.uri) &&
        !uniqueSources.has(web.uri)
      ) {
        uniqueSources.set(web.uri, {
          url: web.uri,
          title:
            typeof web.title === "string" && web.title.trim()
              ? web.title
              : web.uri,
        });
      }
    }

    return res.json({ answer, sources: [...uniqueSources.values()] });
  } catch (error) {
    const timedOut =
      error.name === "TimeoutError" || error.name === "AbortError";
    console.error(
      timedOut
        ? "ImpanoLink AI request timed out."
        : `ImpanoLink AI request failed: ${error.message}`
    );
    return res.status(timedOut ? 504 : 502).json({
      error: timedOut
        ? "ImpanoLink AI took too long to respond. Please try again."
        : "ImpanoLink AI could not connect. Please try again.",
    });
  }
});

module.exports = router;
