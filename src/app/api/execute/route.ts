import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY as string);

/**
 * Smart Router: Cycles through models to find one with available quota.
 */
async function tryGeminiModel(modelName: string, parts: any[]) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(parts);
    return { result: result.response.text(), source: `Gemini (${modelName})` };
  } catch (error: any) {
    if (error.message?.includes("429") || error.status === 429) {
      console.warn(`Quota hit for ${modelName}, attempting fallback...`);
      return null;
    }
    throw error;
  }
}

export async function POST(req: Request) {
  try {
    const { taskName, payload } = await req.json();

    if (taskName === "llm-node-task") {
      const isMultimedia = !!(payload.imageUrl || payload.videoUrl);
      
      // OPTION A: MULTIMEDIA SMART ROUTING WITH FAILOVER
      if (isMultimedia) {
        let parts: any[] = [{ text: payload.prompt }];
        
        // Prepare Media Parts
        if (payload.imageUrl) {
          const response = await fetch(payload.imageUrl);
          const arrayBuffer = await response.arrayBuffer();
          parts.push({
            inlineData: {
              data: Buffer.from(arrayBuffer).toString("base64"),
              mimeType: response.headers.get("content-type") || "image/jpeg",
            },
          });
        }

        if (payload.videoUrl) {
          const response = await fetch(payload.videoUrl);
          const arrayBuffer = await response.arrayBuffer();
          parts.push({
            inlineData: {
              data: Buffer.from(arrayBuffer).toString("base64"),
              mimeType: response.headers.get("content-type") || "video/mp4",
            },
          });
        }

        // AUTO-CYCLE THROUGH GEMINI 3.X MODELS TO BYPASS 429 ERRORS
        const modelsToTry = ["gemini-3-flash-preview", "gemini-3.1-flash", "gemini-2.5-flash"];
        for (const modelId of modelsToTry) {
          const outcome = await tryGeminiModel(modelId, parts);
          if (outcome) return NextResponse.json(outcome);
        }

        // FINAL FAILOVER TO GROQ (TEXT-ONLY) IF GOOGLE IS TOTALLY EXHAUSTED
        console.warn("All Gemini models exhausted. Falling back to Groq...");
      }

      // OPTION B: PURE TEXT OR FINAL EMERGENCY FALLBACK (GROQ)
      const groqKey = process.env.GROQ_API_KEY;
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: payload.prompt }],
          temperature: 0.7,
          max_tokens: 1024
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || "All models (Gemini & Groq) are currently at capacity.");
      }

      const data = await response.json();
      const prefix = isMultimedia ? "[Multimedia Fallback] " : "";
      return NextResponse.json({ 
        result: prefix + data.choices[0].message.content, 
        source: "Groq LLaMA 3.1" 
      });
    }

    return NextResponse.json({ error: "Unknown task" }, { status: 400 });
  } catch (error: any) {
    console.error("Execution Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
