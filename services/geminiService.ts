
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { PASTOR_SYSTEM_INSTRUCTION, PREBUILT_VOICE_NAME, HYMN_LIST } from "../constants";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async generatePrayerAndHymn(request: string, userName: string): Promise<{ prayer: string, hymnTitle: string, hymnUrl: string }> {
    try {
      const fullPrompt = `성도 성함: ${userName}\n기도 요청: ${request}\n\n위 성도님을 위한 축복 기도문과 추천 찬송가 제목을 JSON으로 작성해주세요.`;
      
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: fullPrompt,
        config: {
          systemInstruction: PASTOR_SYSTEM_INSTRUCTION,
          temperature: 0.7,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              prayer: { type: Type.STRING },
              hymn: { type: Type.STRING }
            },
            required: ["prayer", "hymn"]
          }
        },
      });

      const result = JSON.parse(response.text || '{}');
      
      // 추천된 제목과 일치하는 찬송가 찾기 (없으면 기본값)
      const matchedHymn = HYMN_LIST.find(h => result.hymn?.includes(h.title)) || HYMN_LIST[0];
      
      return {
        prayer: result.prayer || "기도문을 생성하는 중 오류가 발생했습니다.",
        hymnTitle: matchedHymn.title,
        hymnUrl: matchedHymn.url
      };
    } catch (error) {
      console.error("Error generating prayer:", error);
      throw error;
    }
  }

  async generateSpeech(text: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        // '깊은 저음의 바리톤'과 '장엄하고 약간 빠른 속도'를 결합한 프롬프트
        contents: [{ 
          parts: [{ 
            text: `깊은 울림이 있는 저음의 바리톤 목소리로, 장엄하고 권위 있게 낭독해주세요. 속도는 명확하게 전달되도록 평소보다 아주 약간만 빠르게 해주세요: ${text}` 
          }] 
        }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: PREBUILT_VOICE_NAME },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) throw new Error("Audio generation failed");
      return base64Audio;
    } catch (error) {
      console.error("Error generating speech:", error);
      throw error;
    }
  }
}

export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
