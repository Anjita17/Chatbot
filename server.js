// File: server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bodyParser from "body-parser";
import fetch from "node-fetch";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// Dummy in-memory storage for user login and history
const users = [];
const chatHistory = {};

// Register
app.post("/api/register", (req, res) => {
  const { username, password } = req.body;
  if (users.find((u) => u.username === username)) {
    return res.status(400).json({ message: "Username already exists." });
  }
  users.push({ username, password });
  res.json({ message: "Registration successful." });
});

// Login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials." });
  }
  res.json({ message: "Login successful.", username });
});

// Chat (using Together.ai)
app.post("/api/chat", async (req, res) => {
  const { message, username } = req.body;

  try {
    const response = await fetch(
      "https://api.together.xyz/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.TOGETHER_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "meta-llama/Llama-3.3-70B-Instruct-Turbo-Free", // ✅ change model if needed
          messages: [
            {
              role: "system",
              content: `You are a helpful and knowledgeable assistant. Answer clearly and accurately.
                You are Ementora's AI Assistant — an intelligent, friendly, and informative chatbot.

If the user's question is not clearly related to Ementora's services, training programs, education, career guidance, or student support, respond with:
"Sorry, I don't know."
Do not attempt to answer irrelevant or unrelated questions, even if you know the answer.

These are Few FAQ's-

1. What is Ementora?
Ementora is an AI-powered EdTech startup, co-founded by IIT Kharagpur alumni and industry experts. It delivers immersive technical and management internship training, advanced dual global courses, and specialized academic support services.


2. What services does Ementora offer?
Ementora’s key offerings include:

AI-powered dual global academic programs

Campus-to-corporate global training

AI-based industry-immersed internships

Foreign language training

Entrepreneurship Development Program (EDP) & startup incubation

AI-generated project and assignment guidance

Exclusive career counseling & global admission assistance

Customized real-time virtual classes

AI-powered skill development programs

3. Who is Ementora designed for?
Ementora works with students from top colleges, universities, and institutes, especially those seeking internships, career-driven skill development, and global training experiences

4. How is AI integrated into Ementora’s offerings?
AI is deeply embedded across its programs—from personalized project guidance & immersive internships to skill development and advanced training initiatives—ensuring practical learning tailored to real-world needs.

5. How can one get in touch or apply?
Contact options listed:

Email: ementoraglobal@gmail.com

Phone: +91 9830419001

Office Address: 95, Purbayan, C.S. Road, Kolkata‑700105, India
                `,
            },
            {
              role: "user",
              content: message,
            },
          ],
          temperature: 0.7,
          max_tokens: 300,
        }),
      }
    );

    const data = await response.json();
    console.log("API response data:", data);

    const reply =
      data.choices?.[0]?.message?.content ||
      "I'm sorry, I couldn't get a response.";

    // Save to history
    if (username) {
      if (!chatHistory[username]) chatHistory[username] = [];
      chatHistory[username].push({ question: message, answer: reply });
    }

    res.json({ reply });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Something went wrong." });
  }
});

// Get chat history
app.get("/api/history/:username", (req, res) => {
  const { username } = req.params;
  res.json({ history: chatHistory[username] || [] });
});

// Get FAQ responses
app.get("/api/faqs", (req, res) => {
  const faqs = [
    {
      question: "What is Ementora?",
      answer:
        "Ementora is a platform providing mentorship and educational support.",
    },
    {
      question: "How to join as a mentor?",
      answer:
        "You can join by registering on our website and submitting your application.",
    },
    {
      question: "Is Ementora free?",
      answer:
        "Yes, most of our basic services are free for students and learners.",
    },
  ];
  res.json({ faqs });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
