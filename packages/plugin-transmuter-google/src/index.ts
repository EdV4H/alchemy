import type {
  MaterialPart,
  TransmutationOptions,
  TransmutationResult,
  Transmuter,
} from "@edv4h/alchemy-core";
import { extractText, isTextOnly, TransmuteError } from "@edv4h/alchemy-core";
import type {
  Content,
  GenerateContentParameters,
  GenerateContentResponse,
  Part,
} from "@google/genai";
import { GoogleGenAI } from "@google/genai";

export interface GoogleTransmuterConfig {
  apiKey?: string;
  defaultModel?: string;
}

const BLOCKED_FINISH_REASONS = new Set<string>(["RECITATION", "SAFETY", "LANGUAGE"]);

export class GoogleTransmuter implements Transmuter {
  private genAI: GoogleGenAI;
  private defaultModel: string;

  constructor(config: GoogleTransmuterConfig = {}) {
    const apiKey = config.apiKey ?? process.env.GOOGLE_API_KEY ?? "";
    this.genAI = new GoogleGenAI({ apiKey });
    this.defaultModel = config.defaultModel ?? "gemini-2.0-flash";
  }

  async transmute(
    material: MaterialPart[],
    options: TransmutationOptions,
  ): Promise<TransmutationResult> {
    const response = await this.genAI.models.generateContent(this.buildRequest(material, options));
    const text = this.extractResponseText(response);

    const usageMetadata = response.usageMetadata;
    const usage = usageMetadata
      ? {
          promptTokens: usageMetadata.promptTokenCount ?? 0,
          completionTokens: usageMetadata.candidatesTokenCount ?? 0,
          totalTokens: usageMetadata.totalTokenCount ?? 0,
        }
      : undefined;

    return { text, usage };
  }

  async *stream(
    material: MaterialPart[],
    options: TransmutationOptions,
  ): AsyncGenerator<string, void, unknown> {
    const stream = await this.genAI.models.generateContentStream(
      this.buildRequest(material, options),
    );
    for await (const chunk of stream) {
      const text = this.extractResponseText(chunk);
      if (text) {
        yield text;
      }
    }
  }

  private buildRequest(
    material: MaterialPart[],
    options: TransmutationOptions,
  ): GenerateContentParameters {
    return {
      model: this.defaultModel,
      contents: this.toGoogleContents(material),
      config: {
        systemInstruction: this.buildSystemInstruction(options) || undefined,
        temperature: options.temperature,
      },
    };
  }

  /** `response.text` is silently undefined when Gemini blocks a response, so surface it as an error. */
  private extractResponseText(response: GenerateContentResponse): string {
    const candidate = response.candidates?.[0];
    const blockReason = candidate
      ? BLOCKED_FINISH_REASONS.has(candidate.finishReason ?? "") && candidate.finishReason
      : response.promptFeedback && (response.promptFeedback.blockReason ?? "unknown reason");
    if (blockReason) {
      throw new TransmuteError(`Gemini blocked the response: ${blockReason}`);
    }
    return response.text ?? "";
  }

  private buildSystemInstruction(options: TransmutationOptions): string {
    const { roleDefinition, language } = options;
    const parts: string[] = [];
    if (roleDefinition) {
      parts.push(roleDefinition);
    }
    if (language) {
      parts.push(`Respond in ${language}.`);
    }
    return parts.join("\n");
  }

  private toGoogleContents(material: MaterialPart[]): Content[] {
    const parts = this.toGoogleParts(material);
    return [{ role: "user", parts }];
  }

  private toGoogleParts(material: MaterialPart[]): Part[] {
    if (isTextOnly(material)) {
      return [{ text: extractText(material) }];
    }

    return material.map((part): Part => {
      switch (part.type) {
        case "text":
          return { text: part.text };
        case "image": {
          if (part.source.kind === "base64") {
            return {
              inlineData: {
                mimeType: part.source.mediaType,
                data: part.source.data,
              },
            };
          }
          return {
            text: `[Image URL: ${part.source.url}] (Use imageUrlToBase64() transform for inline image support)`,
          };
        }
        case "document":
          return {
            text: part.source.kind === "text" ? part.source.text : `[Document: ${part.source.url}]`,
          };
        case "data":
          return {
            text: part.label
              ? `[${part.label}] (${part.format})\n${part.content}`
              : `(${part.format})\n${part.content}`,
          };
        case "audio":
          return {
            text: "[Audio: not transcribed. Add audioToText() transform.]",
          };
        case "video":
          return {
            text: `[Video (${part.source.kind}): not processed. Add videoToFrames() transform.]`,
          };
        default:
          throw new TransmuteError(
            `Unsupported material part type: ${(part as MaterialPart).type}`,
          );
      }
    });
  }
}
