import { GoogleGenAI, Type } from "@google/genai";

// Helper to check API Key for Veo
export const checkAndRequestApiKey = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      const selected = await (window as any).aistudio.openSelectKey();
      return selected;
    }
    return true;
  }
  return true; // Fallback for env var only environments, though Veo usually needs the selector
};

// Helper to convert Blob/File to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateVideoFromText = async (prompt: string, durationSeconds: number = 5): Promise<string> => {
  await checkAndRequestApiKey();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Note: 'veo-3.1-fast-generate-preview' is generally faster for demos
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9',
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed or returned no URI.");
  
  return `${videoUri}&key=${process.env.API_KEY}`;
};

export const synthesizeVideos = async (files: File[], promptContext: string): Promise<{ analysis: string, videoUri?: string }> => {
  await checkAndRequestApiKey();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // 1. Analyze the content of the videos using Gemini Flash
  const parts = await Promise.all(files.map(f => fileToGenerativePart(f)));
  
  const analysisResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        ...parts,
        { text: `Analyze these video clips. Describe the visual flow, key events, and how they could be logically stitched together to form a coherent story about: ${promptContext}. Provide a concise summary.` }
      ]
    }
  });

  const analysisText = analysisResponse.text || "Analysis failed.";

  // 2. Generate a "synthesized" video using Veo based on the analysis
  // Note: Veo cannot literally stitch uploaded frames yet, but we can generate a new video 
  // that represents the synthesized narrative as a creative output.
  
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `A cinematic video representing: ${analysisText}. Maintain a coherent flow.`,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9',
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  const finalUri = videoUri ? `${videoUri}&key=${process.env.API_KEY}` : undefined;

  return {
    analysis: analysisText,
    videoUri: finalUri
  };
};
