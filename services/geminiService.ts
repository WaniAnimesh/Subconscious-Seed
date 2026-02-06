import { GoogleGenAI, Modality, Type } from "@google/genai";
import { StoryChapter, ChildProfile } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateStoryText = async (
  profile: ChildProfile,
  chiefAim: string
): Promise<{ title: string; autosuggestionPhrase: string; chapters: StoryChapter[] }> => {
  const ai = getClient();
  
  const systemInstruction = `
    You are an expert children's storyteller inspired by Napoleon Hill's "Think and Grow Rich", specifically the principles of Autosuggestion and Faith. 
    Your goal is to write a soothing bedtime story that instills a specific "Chief Aim" (positive belief/habit) into the child's subconscious.
    
    Guidelines:
    1. **Autosuggestion Loop**: Create a short, rhythmic, positive phrase summarizing the Chief Aim. Repeat it gently 3-4 times throughout the story.
    2. **Boon Reframing**: If the child has any fears or challenges, reframe them as a unique strength or "Boon" in the story.
    3. **Hypnagogic Pacing**: The story should start engaging but become progressively simpler, slower, and more soothing to induce sleep.
    4. **Structure**: 
       - Introduction: Establish the character (use child's name).
       - Challenge: A gentle obstacle related to the Chief Aim.
       - Turning Point: The Autosuggestion is used/discovered.
       - Resolution: Success and calm.
       - Drift off: Very sleepy ending.
    5. **Format**: Return JSON with a title, the repeating phrase, and an array of 4 chapters (paragraphs).
  `;

  const prompt = `
    Child Name: ${profile.name}
    Age: ${profile.age}
    Interests: ${profile.interests}
    Fears/Challenges: ${profile.fearsOrChallenges || "None"}
    
    Chief Aim to Instill: "${chiefAim}"
    
    Generate the story in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          autosuggestionPhrase: { type: Type.STRING },
          chapters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "The story text for this chapter." },
                imagePrompt: { type: Type.STRING, description: "A detailed description for an illustration of this scene. Style: Soothing, soft, dreamlike, storybook illustration." }
              }
            }
          }
        }
      }
    }
  });

  if (!response.text) throw new Error("No text generated");
  
  // Robust JSON parsing: clean potential markdown fences
  let jsonString = response.text.trim();
  if (jsonString.startsWith("```")) {
    jsonString = jsonString.replace(/^```(?:json)?/, "").replace(/```$/, "").trim();
  }
  
  const data = JSON.parse(jsonString);
  
  return {
    title: data.title,
    autosuggestionPhrase: data.autosuggestionPhrase,
    chapters: data.chapters.map((ch: any) => ({
      text: ch.text,
      imagePrompt: ch.imagePrompt 
    })),
  };
};

export const generateIllustration = async (prompt: string): Promise<string> => {
  const ai = getClient();
  
  // Using gemini-2.5-flash-image for speed and general purpose illustration
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        { text: prompt + " --aspect-ratio 16:9" }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  // Fallback placeholder
  return `https://picsum.photos/1024/576?blur=2`;
};

export const generateNarrationBase64 = async (text: string): Promise<string> => {
   const ai = getClient();
   const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
}
