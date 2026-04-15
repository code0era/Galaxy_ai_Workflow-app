import { task } from "@trigger.dev/sdk/v3";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY as string);

export const llmNodeTask = task({
  id: "llm-node-task",
  maxDuration: 120, // 2 mins
  run: async (payload: { systemPrompt: string; userMessage: string; images?: string[] }) => {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
    
    let parts: any[] = [{ text: `${payload.systemPrompt}\n\n${payload.userMessage}` }];
    
    if (payload.images && payload.images.length > 0) {
      for (const url of payload.images) {
        if (!url) continue;
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        parts.push({
          inlineData: {
            data: buffer.toString("base64"),
            mimeType: response.headers.get("content-type") || "image/jpeg",
          },
        });
      }
    }
    
    const result = await model.generateContent(parts);
    return { result: result.response.text() };
  },
});

export const cropImageTask = task({
  id: "crop-image-task",
  maxDuration: 60,
  run: async (payload: { imageUrl: string; x: number; y: number; w: number; h: number }) => {
    // Stub for FFmpeg Crop Execution on Server 
    console.log("Mock FFmpeg Process via Trigger.dev...", payload);
    return { croppedUrl: `${payload.imageUrl}?crop=${payload.w}x${payload.h}+${payload.x}+${payload.y}` };
  },
});

export const extractFrameTask = task({
  id: "extract-frame-task",
  maxDuration: 60,
  run: async (payload: { videoUrl: string; timestamp: string }) => {
    // Stub for FFmpeg Extraction on Server
    console.log("Mock FFmpeg Video Extract Process via Trigger.dev...", payload);
    return { frameUrl: `${payload.videoUrl}#t=${payload.timestamp}` };
  },
});
