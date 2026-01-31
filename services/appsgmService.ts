
import { GoogleGenAI, Type } from "@google/genai";
import { AppStore, AppMetadataResponse } from "../types";

// Always use process.env.API_KEY directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchAppMetadata = async (
  appNameOrId: string, 
  store: AppStore
): Promise<AppMetadataResponse | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Fetch the latest public metadata for the app "${appNameOrId}" on "${store}". 
      Provide the official name, the current version string, and a summary of the latest changelog.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            version: { type: Type.STRING },
            changelog: { type: Type.STRING },
            iconUrl: { type: Type.STRING }
          },
          required: ["name", "version", "changelog"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    return data as AppMetadataResponse;
  } catch (error) {
    console.error("Error fetching metadata via appsgm:", error);
    return null;
  }
};

export const checkSingleAppUpdate = async (
  appName: string,
  store: AppStore,
  currentStoredVersion: string
): Promise<{ hasUpdate: boolean; latestVersion: string; changelog: string } | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Check if there is a newer version than "${currentStoredVersion}" for the app "${appName}" on "${store}". 
      Return the latest version and its changelog. If there is no update, return the current version.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            latestVersion: { type: Type.STRING },
            changelog: { type: Type.STRING },
            hasUpdate: { type: Type.BOOLEAN }
          },
          required: ["latestVersion", "changelog", "hasUpdate"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Update check failed in appsgm service:", error);
    return null;
  }
};
