
import { useState } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";
import founderImage from "../assets/founder.jpg";

function ImpanoLinkAI() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! 👋 Welcome to ImpanoLink AI. I can help you discover talents, find services, and learn how ImpanoLink works. What would you like to know?",
    },
  ]);

  const [input, setInput] = useState("");
const [mode, setMode] = useState("chat");

  const suggestions = [
    "How does ImpanoLink work?",
    "How can I find a service?",
    "How can I register?",
    "Who created ImpanoLink?",
  ];

  const getReply = (question) => {
    const text = question.toLowerCase();

    if (
      text.includes("who created") ||
      text.includes("who made") ||
      text.includes("founder") ||
      text.includes("who is behind")
    ) {
      return "I was created by Tuyishime Justin, also known as Thierry, the founder of ImpanoLink. He is the person behind the idea and development of this platform. Here is his photo.";
    }

    if (text.includes("how does") || text.includes("what is impanolink")) {
      return "ImpanoLink is a platform designed to connect talented people with customers who need their services. It helps people turn their skills into opportunities.";
    }

    if (text.includes("find a service") || text.includes("services")) {
      return "You can visit the Services page to explore available services, discover talented people, and find the help you need.";
    }

    if (text.includes("register") || text.includes("sign up")) {
      return "To join ImpanoLink, visit the Register page and follow the registration instructions.";
    }

    if (text.includes("offer") || text.includes("my talent")) {
      return "You can use ImpanoLink to showcase your skills and connect with people who need your talent.";
    }

    return "Thank you for your question! I am currently a frontend demo assistant. My full AI intelligence will be connected when we build the backend.";
  };

 
const sendMessage = (message = input) => {
  const question = message.trim();

  if (!question) return;

  const userMessage = {
    role: "user",
    text: question,
  };

  let assistantMessage;

  if (mode === "research") {
    assistantMessage = {
      role: "assistant",
      text: `RESEARCH REQUEST

Topic: ${question}

Research mode is selected.

Your research will include:
1. Introduction and background
2. Detailed explanation
3. Key findings
4. Important examples
5. Reliable sources and reference links

Note: Live internet research and verified source links will become available when the backend and web search service are connected.`,
    };
  } else {
    assistantMessage = {
      role: "assistant",
      text: getReply(question),
    };
  }

  setMessages((previous) => [
    ...previous,
    userMessage,
    assistantMessage,
  ]);

  setInput("");
};


  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <div className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">

        <div className="flex items-center gap-3 border-b border-slate-800 p-5">
          <div className="rounded-2xl bg-cyan-500 p-3">
            <Sparkles size={25} className="text-white" />
          </div>

          <div>
            <h1 className="text-xl font-bold">ImpanoLink AI</h1>
            <p className="text-sm text-cyan-400">
              Smart Talent Assistant
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2 text-sm text-green-400">
            <span className="h-2 w-2 rounded-full bg-green-400"></span>
            Online Demo
          </div>
        </div>

        <div className="flex flex-col gap-5 p-5 md:p-8">
            <div className="flex flex-wrap gap-3">
       <button
    type="button"
    onClick={() => setMode("chat")}
    className={`rounded-xl px-5 py-3 font-semibold transition ${
      mode === "chat"
        ? "bg-cyan-600 text-white"
        : "border border-slate-700 text-slate-300 hover:bg-slate-800"
    }`}
   >
    <Bot className="mr-2 inline" size={18} />
    Ask AI
  </button>

   <button
    type="button"
    onClick={() => setMode("research")}
    className={`rounded-xl px-5 py-3 font-semibold transition ${
      mode === "research"
        ? "bg-cyan-600 text-white"
        : "border border-slate-700 text-slate-300 hover:bg-slate-800"
    }`}
  >
    <Sparkles className="mr-2 inline" size={18} />
    Research
  </button>
  </div>
          <div className="flex items-center gap-4 rounded-2xl bg-slate-800 p-4">
            <img
              src={founderImage}
              alt="Tuyishime Justin, founder of ImpanoLink"
              className="h-16 w-16 rounded-full border-2 border-cyan-400 object-cover"
            />

            <div>
              <p className="font-semibold">Meet the Founder</p>
              <p className="text-sm text-slate-300">
                Tuyishime Justin (Thierry)
              </p>
              <p className="text-xs text-cyan-400">
                Founder of ImpanoLink
              </p>
            </div>
          </div>

          <div className="min-h-[350px] space-y-5">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-600">
                    <Bot size={20} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-sm leading-7 ${
                    message.role === "user"
                      ? "bg-cyan-700"
                      : "bg-slate-800 text-slate-100"
                  }`}
                >
                  {message.text}

                  {message.text.includes("Here is his photo") && (
                    <img
                      src={founderImage}
                      alt="ImpanoLink founder"
                      className="mt-3 h-40 w-40 rounded-xl object-cover"
                    />
                  )}
                </div>

                {message.role === "user" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700">
                    <User size={20} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-slate-300">
              Suggested questions
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:bg-cyan-950 hover:text-white"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className="flex gap-3 border-t border-slate-800 pt-5"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
             placeholder={
         mode === "research"
       ? "What topic would you like to research?"
       : "Ask ImpanoLink AI anything..."
      }
              className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
            />

            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-xl bg-cyan-600 px-5 py-3 transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ImpanoLinkAI;
