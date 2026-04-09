import { GoogleGenAI, Modality } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("GEMINI_API_KEY is not set. Gemini features will not work.");
}

export const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export async function generateSpeech(text: string, voice: string = 'Zephyr', speakingRate: number = 1.0) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
          speakingRate,
        } as any,
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio;
  } catch (error) {
    console.error("Error generating speech:", error);
    return null;
  }
}

export async function analyzeSymptoms(data: {
  selectedBodyPart: string;
  symptoms: string[];
  painLevel: number;
  duration: string;
  mobility: { stiffness: string; support: string };
  medicationAdherence: string;
}) {
  try {
    const prompt = `
      Analyze the following health assessment data and provide a concise summary (max 3 sentences) of the findings and potential underlying causes. 
      Also, suggest a specialist to consult.
      
      Data:
      - Body Part: ${data.selectedBodyPart}
      - Symptoms: ${data.symptoms.join(', ')}
      - Pain Level: ${data.painLevel}/10
      - Duration: ${data.duration}
      - Mobility: ${data.mobility.stiffness} stiffness, requires ${data.mobility.support}
      - Medication: ${data.medicationAdherence}
      
      Format the response as a clear, empathetic summary.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error analyzing symptoms:", error);
    return null;
  }
}

export async function generateCarePlan(data: {
  selectedBodyPart: string;
  symptoms: string[];
  painLevel: number;
  duration: string;
  mobility: { stiffness: string; support: string };
  medicationAdherence: string;
  analysis?: string | null;
}) {
  try {
    const prompt = `
      Based on the following health assessment and AI analysis, generate a personalized Care Plan.
      Include 3 sections:
      1. Immediate Actions (Follow-up steps)
      2. Lifestyle Adjustments (Daily habits)
      3. Recommended Exercises (Safe movements)
      
      Data:
      - Body Part: ${data.selectedBodyPart}
      - Symptoms: ${data.symptoms.join(', ')}
      - Pain Level: ${data.painLevel}/10
      - Duration: ${data.duration}
      - Mobility: ${data.mobility.stiffness} stiffness, requires ${data.mobility.support}
      - Medication: ${data.medicationAdherence}
      - AI Analysis: ${data.analysis || 'N/A'}
      
      Return the response in JSON format with the following structure:
      {
        "immediateActions": ["action 1", "action 2", ...],
        "lifestyleAdjustments": ["habit 1", "habit 2", ...],
        "recommendedExercises": ["exercise 1", "exercise 2", ...]
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating care plan:", error);
    return null;
  }
}

export async function getDetailedBodyAnalysis(data: {
  selectedBodyPart: string;
  symptoms: string[];
  painLevel: number;
  duration: string;
  mobility: { stiffness: string; support: string };
}) {
  try {
    const prompt = `
      As a medical AI assistant, provide a detailed breakdown of the "trouble" in the patient's body based on this data:
      Body Part: ${data.selectedBodyPart}
      Symptoms: ${data.symptoms.join(', ')}
      Pain Level: ${data.painLevel}/10
      Duration: ${data.duration}
      Mobility: Stiffness ${data.mobility.stiffness}, Support ${data.mobility.support}

      Format the response as a JSON object with the following structure:
      {
        "primaryIssue": "Short description of the main problem",
        "affectedSystems": ["System 1", "System 2"],
        "riskFactors": ["Factor 1", "Factor 2"],
        "mechanicalAnalysis": "Brief analysis of how the body's mechanics are affected"
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating detailed body analysis:", error);
    return null;
  }
}

export function connectToLiveAPI(callbacks: {
  onopen?: () => void;
  onmessage: (message: any) => void;
  onerror?: (error: any) => void;
  onclose?: () => void;
}, speakingRate: number = 1.0) {
  return ai.live.connect({
    model: "gemini-3.1-flash-live-preview",
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
        speakingRate,
      } as any,
      systemInstruction: "You are Synapse, a helpful neural health companion. You can have real-time conversations with users about their health and well-being. Keep responses concise and empathetic. You can see and hear the user.",
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    },
  });
}
