
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function generateSingleImage(
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string> {
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: {
      parts: [
        { inlineData: { data: base64ImageData, mimeType } },
        { text: prompt },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Image generation failed, no image part in response.");
}

async function generateVideo(
  base64ImageData: string,
  mimeType: string,
  prompt: string,
  onProgressUpdate: (message: string) => void
): Promise<string> {
  onProgressUpdate("🎬 Starting video generation...");
  let operation = await ai.models.generateVideos({
    model: 'veo-2.0-generate-001',
    prompt: prompt,
    image: {
      imageBytes: base64ImageData,
      mimeType: mimeType,
    },
    config: {
      numberOfVideos: 1,
    },
  });

  onProgressUpdate("⏳ Video is processing... This can take several minutes.");
  let pollCount = 0;
  while (!operation.done) {
    pollCount++;
    await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
    onProgressUpdate(`Still processing... Checking status (attempt ${pollCount}).`);
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  if (operation.error) {
    throw new Error(`Video generation failed: ${operation.error.message}`);
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) {
    throw new Error("Video generation completed, but no download link was found.");
  }

  onProgressUpdate("✅ Video processed! Downloading file...");
  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoResponse.ok) {
    throw new Error(`Failed to download video file. Status: ${videoResponse.statusText}`);
  }
  const videoBlob = await videoResponse.blob();
  return URL.createObjectURL(videoBlob);
}

interface GenerateAllAssetsParams {
  base64ImageData: string;
  mimeType: string;
  prompt: string;
  onProgressUpdate: (message: string) => void;
  onImageGenerated: (imageUrl: string) => void;
  onVideoGenerated: (videoUrl: string) => void;
  onComplete: () => void;
  onError: (error: Error) => void;
}

export async function generateAllAssets({
  base64ImageData,
  mimeType,
  prompt,
  onProgressUpdate,
  onImageGenerated,
  onVideoGenerated,
  onComplete,
  onError,
}: GenerateAllAssetsParams): Promise<void> {
  try {
    onProgressUpdate("✨ Warming up the virtual studio...");
    
    const imageGenerationPrompt = `Create a hyperrealistic, professional fashion photograph. A model is showcasing the product from the user's image. The scene is: ${prompt}. Emphasize realism with detailed textures, natural lighting, and sharp focus. The product must be clearly visible and accurately represented. Shot on a high-end DSLR camera, 8K resolution, photorealistic.`;
    const videoGenerationPrompt = `Produce a cinematic, 5-10 second video advertisement. A model is interacting naturally with the product from the input image within this scene: ${prompt}. The video should have a modern, luxurious feel with professional color grading and smooth camera movements. Capture realistic details and textures. Final output should look like a high-budget commercial.`;

    onProgressUpdate("📸 Starting photoshoot for 5 images...");
    const imagePromises = Array(5).fill(0).map((_, i) => 
      generateSingleImage(base64ImageData, mimeType, imageGenerationPrompt)
        .then(imageUrl => {
          onProgressUpdate(`🖼️ Image ${i + 1} of 5 is ready!`);
          onImageGenerated(imageUrl);
          return imageUrl;
        })
        .catch(err => {
            console.error(`Failed to generate image ${i+1}:`, err);
            // Don't re-throw, let Promise.allSettled handle it
            return null;
        })
    );
    
    const videoPromise = generateVideo(base64ImageData, mimeType, videoGenerationPrompt, onProgressUpdate)
      .then(videoUrl => {
        onVideoGenerated(videoUrl);
        return videoUrl;
      });

    // Wait for everything to finish
    await Promise.allSettled([...imagePromises, videoPromise]);
    
    onProgressUpdate("🎉 All assets generated successfully!");
    onComplete();
  } catch (e) {
    onError(e instanceof Error ? e : new Error("An unknown error occurred during asset generation."));
  }
}
