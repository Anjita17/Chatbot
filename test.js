// File: test-openrouter.js

import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

async function askChatbot(message) {
  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://ementora.com", // Replace with your registered domain
          "X-Title": "Ementora Chatbot Test",
        },
        body: JSON.stringify({
          model: "mistral/mistral-7b-instruct",
          messages: [
            { role: "system", content: "You are a helpful assistant." },
            { role: "user", content: message },
          ],
        }),
      }
    );

    const data = await response.json();
    console.log("✅ API Response Data:\n", JSON.stringify(data, null, 2));

    const reply =
      data.choices?.[0]?.message?.content || "❌ No valid response from AI.";
    console.log("\n🤖 Bot Reply:\n", reply);
  } catch (error) {
    console.error("❌ Error:", error.message || error);
  }
}

// Test message
askChatbot("What is the capital of France?");
