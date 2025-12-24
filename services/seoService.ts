
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { SEOReport, KeywordData, ContentBrief, EEATStep } from "../types";

export class SEOService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async generateSEOReport(topic: string, websiteType: string): Promise<SEOReport> {
    // Phase 1: Keyword Analysis
    const keywordResponse = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Perform deep keyword research for the topic: "${topic}" specifically tailored for a "${websiteType}" website. Provide 10 keywords with volume, difficulty, intent, and CPC.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  volume: { type: Type.STRING },
                  difficulty: { type: Type.NUMBER },
                  intent: { type: Type.STRING },
                  cpc: { type: Type.STRING },
                },
                required: ["keyword", "volume", "difficulty", "intent", "cpc"]
              }
            }
          }
        }
      }
    });

    const keywords = JSON.parse(keywordResponse.text || '{"keywords": []}').keywords;

    // Phase 2: Grounding & Analysis
    const analysisResponse = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search for "${topic}" and provide an SEO analysis for a "${websiteType}". 
      Explain how this specific type of site can rank, identify competitors, and give technical advice.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const groundingChunks = analysisResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        uri: chunk.web.uri,
        title: chunk.web.title,
      }));

    // Phase 3: Structured Strategy, Competitors, E-E-A-T, and Brief
    const structuredResponse = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on this analysis: ${analysisResponse.text}, provide a structured SEO report for a "${websiteType}" website about "${topic}".
      Include 5 tailored strategy steps, 3 competitors, a full content brief, and exactly 4 E-E-A-T pillars (Experience, Expertise, Authoritativeness, Trustworthiness) with specific actions for this niche.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            strategies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  priority: { type: Type.STRING },
                },
                required: ["title", "description", "priority"]
              }
            },
            eeatRoadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pillar: { type: Type.STRING },
                  action: { type: Type.STRING },
                  benefit: { type: Type.STRING }
                }
              }
            },
            competitors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  estimatedTraffic: { type: Type.STRING },
                  strength: { type: Type.STRING }
                }
              }
            },
            contentBrief: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                targetAudience: { type: Type.STRING },
                tone: { type: Type.STRING },
                outline: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      heading: { type: Type.STRING },
                      points: { type: Type.ARRAY, items: { type: Type.STRING } }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const final = JSON.parse(structuredResponse.text || '{}');

    return {
      topic,
      websiteType,
      keywords,
      summary: final.summary || "",
      strategies: final.strategies || [],
      eeatRoadmap: final.eeatRoadmap || [],
      competitors: final.competitors || [],
      contentBrief: final.contentBrief,
      groundingSources: sources,
    };
  }
}
