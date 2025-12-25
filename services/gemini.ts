
import { GoogleGenAI, Type } from "@google/genai";
import { BreedInfo, BreedingAdvice, NewbornCareData } from "../types";

// Initialize with a named parameter using process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const identifyBreed = async (base64Data: string, mimeType: string = 'image/jpeg'): Promise<BreedInfo> => {
  const model = 'gemini-3-flash-preview';
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        },
        {
          text: "Identify the domestic animal breed in this media (image or video). Be very specific. Include species, breed name, origin, 3-5 key physical characteristics, its best uses (e.g., meat, dairy, fiber, working), climate adaptability, average lifespan, a short description, one fun or interesting fact, a detailed feeding management guide, and 'Expert Notes' covering best practices for handling, housing, and general care. Return only valid JSON.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          species: { type: Type.STRING },
          origin: { type: Type.STRING },
          characteristics: { type: Type.ARRAY, items: { type: Type.STRING } },
          bestUses: { type: Type.ARRAY, items: { type: Type.STRING } },
          climateAdaptability: { type: Type.STRING },
          lifespan: { type: Type.STRING },
          description: { type: Type.STRING },
          funFact: { type: Type.STRING },
          feedingManagement: { type: Type.STRING },
          expertNotes: { type: Type.STRING },
        },
        required: ["name", "species", "characteristics", "description", "funFact", "feedingManagement", "expertNotes"],
      },
    },
  });

  return JSON.parse(response.text || '{}');
};

export const getBreedDetails = async (breedName: string): Promise<BreedInfo> => {
  const model = 'gemini-3-flash-preview';

  const response = await ai.models.generateContent({
    model,
    contents: `Provide comprehensive details about the domestic animal breed: ${breedName}. Include species, breed name, origin, 3-5 key physical characteristics, its best uses (e.g., meat, dairy, fiber, working), climate adaptability, average lifespan, a short description, one fun or interesting fact, a detailed feeding management guide, and 'Expert Notes' covering best practices for handling, housing, and general care. Return only valid JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          species: { type: Type.STRING },
          origin: { type: Type.STRING },
          characteristics: { type: Type.ARRAY, items: { type: Type.STRING } },
          bestUses: { type: Type.ARRAY, items: { type: Type.STRING } },
          climateAdaptability: { type: Type.STRING },
          lifespan: { type: Type.STRING },
          description: { type: Type.STRING },
          funFact: { type: Type.STRING },
          feedingManagement: { type: Type.STRING },
          expertNotes: { type: Type.STRING },
        },
        required: ["name", "species", "characteristics", "description", "funFact", "feedingManagement", "expertNotes"],
      },
    },
  });

  return JSON.parse(response.text || '{}');
};

export const generateBreedImage = async (breedName: string, species: string): Promise<string | null> => {
  const model = 'gemini-2.5-flash-image';
  const prompt = `A professional, high-quality, realistic photograph of a purebred ${breedName} ${species} standing in its natural farm environment, bright daylight, cinematic lighting, sharp focus on the animal.`;
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation failed", error);
    return null;
  }
};

export const getBreedingAdvice = async (breedA: string, breedB: string): Promise<BreedingAdvice> => {
  const model = 'gemini-3-pro-preview';

  const prompt = `Act as an expert veterinarian and livestock geneticist. Evaluate the potential of crossbreeding or purebreeding ${breedA} and ${breedB}. 
  Provide a compatibility score (0-100), the expected traits in offspring (hybrid vigor, milk yield, weight gain, etc.), the pros, the cons, and specific advice for better reproduction success. Return only valid JSON.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          compatibilityScore: { type: Type.NUMBER },
          expectedTraits: { type: Type.ARRAY, items: { type: Type.STRING } },
          pros: { type: Type.ARRAY, items: { type: Type.STRING } },
          cons: { type: Type.ARRAY, items: { type: Type.STRING } },
          reproductionAdvice: { type: Type.STRING },
        },
        required: ["compatibilityScore", "expectedTraits", "pros", "cons", "reproductionAdvice"],
      },
    },
  });

  return JSON.parse(response.text || '{}');
};

export const searchNearbyVets = async (lat: number, lng: number) => {
  const model = "gemini-2.5-flash";
  const response = await ai.models.generateContent({
    model,
    contents: "Find highly rated livestock veterinarians, large animal vets, or general veterinary clinics nearby. List them and provide their names and locations.",
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      }
    },
  });

  return {
    text: response.text,
    grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks
  };
};

export const getNewbornCareAdvice = async (animalType: string): Promise<NewbornCareData> => {
  const model = 'gemini-3-flash-preview';

  const prompt = `Provide expert neonatal (newborn) care instructions for ${animalType}. 
  Include: 
  1. Immediate actions after birth (e.g. naval dipping, colostrum timing).
  2. Feeding schedule for the first week.
  3. Housing and temperature requirements.
  4. Common health warning signs to watch for.
  5. One unique pro-tip for ensuring survival and growth.
  Return only valid JSON.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          species: { type: Type.STRING },
          immediateActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          feedingSchedule: { type: Type.STRING },
          housingRequirements: { type: Type.STRING },
          healthWatch: { type: Type.ARRAY, items: { type: Type.STRING } },
          proTips: { type: Type.STRING },
        },
        required: ["species", "immediateActions", "feedingSchedule", "housingRequirements", "healthWatch", "proTips"],
      },
    },
  });

  return JSON.parse(response.text || '{}');
};
