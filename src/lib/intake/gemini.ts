import "server-only";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { GEMINI_MODEL_ID, INTAKE_LIMITS } from "@/lib/config";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";
import { INTAKE_RESPONSE_JSON_SCHEMA } from "./schema";
import { IntakeTimeoutError, type ModelCallResult } from "./run";

let client: GoogleGenAI | null = null;

function getClient(apiKey: string): GoogleGenAI {
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

export async function callGemini(apiKey: string, description: string): Promise<ModelCallResult> {
  const signal = AbortSignal.timeout(INTAKE_LIMITS.requestTimeoutMs);
  try {
    const response = await getClient(apiKey).models.generateContent({
      model: GEMINI_MODEL_ID,
      contents: buildUserPrompt(description),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: INTAKE_RESPONSE_JSON_SCHEMA,
        maxOutputTokens: INTAKE_LIMITS.maxOutputTokens,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        abortSignal: signal,
        httpOptions: { timeout: INTAKE_LIMITS.requestTimeoutMs, retryOptions: { attempts: 1 } },
      },
    });

    const usage = response.usageMetadata;
    return {
      text: response.text ?? "",
      usage: usage
        ? {
            inputTokens: usage.promptTokenCount ?? 0,
            outputTokens: (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0),
          }
        : null,
    };
  } catch (error) {
    if (signal.aborted) throw new IntakeTimeoutError();
    throw error;
  }
}
