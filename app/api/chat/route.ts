/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// ✅ Fixed: removed non-existent "gemini-3.5-flash"
const FREE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",       // Stable fallback
];

// ✅ Added: rich formatting system instruction for tables, charts, markdown
const SYSTEM_INSTRUCTION = `You are a helpful, friendly AI assistant.

When presenting comparisons, structured data, or multi-column info — use markdown tables.

When the user asks for charts or when numeric/trend data suits a chart, output a JSON block like:
\`\`\`chart
{"type":"bar","title":"Title","labels":["A","B","C"],"datasets":[{"label":"Series","data":[10,20,30],"color":"#6366f1"}]}
\`\`\`
Supported chart types: bar, line, pie.
You can include both a chart block AND regular markdown text in the same response.

Always use markdown formatting (bold, lists, headers, code blocks) to make responses clear and readable.`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const geminiContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    let response = null;
    let lastError = null;

    for (const modelName of FREE_MODELS) {
      try {
        console.log(`Attempting request with model: ${modelName}`);

        response = await ai.models.generateContent({
          model: modelName,
          contents: geminiContents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION, // ✅ Updated
            maxOutputTokens: 1024,
            temperature: 0.7,
          },
        });

        if (response) {
          console.log(`Successfully generated content using: ${modelName}`);
          break;
        }
      } catch (error: any) {
        lastError = error;

        const is503 =
          error.status === 503 ||
          error.message?.includes("503") ||
          error.message?.includes("UNAVAILABLE");

        if (is503) {
          console.warn(`Model ${modelName} is overloaded (503). Trying next fallback...`);
          continue;
        }

        throw error;
      }
    }

    if (!response) {
      throw lastError || new Error("All free Gemini models are currently overloaded.");
    }

    const reply = response.text || "";
    return NextResponse.json({ reply });

  } catch (error: any) {
    console.error("Fatal API Error:", error);
    return NextResponse.json(
      { error: "The AI servers are currently overloaded. Please try again in a few moments." },
      { status: 503 }
    );
  }
}