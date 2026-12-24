import type { MaterialPart } from "@edv4h/alchemy-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGenerateContent = vi.fn();
const mockGenerateContentStream = vi.fn();

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = {
      generateContent: mockGenerateContent,
      generateContentStream: mockGenerateContentStream,
    };
  },
}));

import { GoogleTransmuter } from "../index.js";

beforeEach(() => {
  mockGenerateContent.mockReset();
  mockGenerateContentStream.mockReset();
});

describe("GoogleTransmuter.transmute()", () => {
  it("sends contents and returns result", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: "summary",
      usageMetadata: {
        promptTokenCount: 10,
        candidatesTokenCount: 5,
        totalTokenCount: 15,
      },
    });

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    const material: MaterialPart[] = [{ type: "text", text: "Summarize this" }];
    const result = await transmuter.transmute(material, {
      roleDefinition: "You are a summarizer",
      temperature: 0.3,
    });

    expect(result.text).toBe("summary");
    expect(result.usage).toEqual({
      promptTokens: 10,
      completionTokens: 5,
      totalTokens: 15,
    });
    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        contents: [{ role: "user", parts: [{ text: "Summarize this" }] }],
        config: { systemInstruction: "You are a summarizer", temperature: 0.3 },
      }),
    );
  });

  it("uses defaultModel when no model override exists", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "ok" });

    const transmuter = new GoogleTransmuter({
      apiKey: "test-key",
      defaultModel: "gemini-1.5-pro",
    });
    await transmuter.transmute([{ type: "text", text: "Hello" }], {});

    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.objectContaining({ model: "gemini-1.5-pro" }),
    );
  });

  it("sets systemInstruction to undefined when roleDefinition and language are absent", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "hi" });

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    await transmuter.transmute([{ type: "text", text: "Hello" }], {});

    const callArgs = mockGenerateContent.mock.calls[0][0];
    expect(callArgs.config.systemInstruction).toBeUndefined();
  });

  it("builds systemInstruction from roleDefinition and language", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "こんにちは" });

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    await transmuter.transmute([{ type: "text", text: "Hello" }], {
      roleDefinition: "You are a translator",
      language: "Japanese",
    });

    const callArgs = mockGenerateContent.mock.calls[0][0];
    expect(callArgs.config.systemInstruction).toBe("You are a translator\nRespond in Japanese.");
  });

  it("maps base64 image material to inlineData format", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "I see an image" });

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    const material: MaterialPart[] = [
      { type: "text", text: "Describe this image" },
      { type: "image", source: { kind: "base64", mediaType: "image/png", data: "abc123" } },
    ];
    await transmuter.transmute(material, {});

    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        contents: [
          {
            role: "user",
            parts: [
              { text: "Describe this image" },
              { inlineData: { mimeType: "image/png", data: "abc123" } },
            ],
          },
        ],
      }),
    );
  });

  it("maps URL image to text fallback with recommendation", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "I see an image" });

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    const material: MaterialPart[] = [
      { type: "text", text: "Describe" },
      { type: "image", source: { kind: "url", url: "https://example.com/img.png" } },
    ];
    await transmuter.transmute(material, {});

    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        contents: [
          {
            role: "user",
            parts: [
              { text: "Describe" },
              {
                text: "[Image URL: https://example.com/img.png] (Use imageUrlToBase64() transform for inline image support)",
              },
            ],
          },
        ],
      }),
    );
  });

  it("joins multiple text parts with double newline for text-only input", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "combined" });

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    const material: MaterialPart[] = [
      { type: "text", text: "First part" },
      { type: "text", text: "Second part" },
    ];
    await transmuter.transmute(material, {});

    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        contents: [{ role: "user", parts: [{ text: "First part\n\nSecond part" }] }],
      }),
    );
  });
});

describe("GoogleTransmuter blocked responses", () => {
  it("throws when the prompt is blocked", async () => {
    mockGenerateContent.mockResolvedValueOnce({ promptFeedback: { blockReason: "SAFETY" } });

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    await expect(transmuter.transmute([{ type: "text", text: "Hello" }], {})).rejects.toThrow(
      "Gemini blocked the response: SAFETY",
    );
  });

  it("throws when the candidate is stopped by a safety finish reason", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: "partial",
      candidates: [{ finishReason: "RECITATION" }],
    });

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    await expect(transmuter.transmute([{ type: "text", text: "Hello" }], {})).rejects.toThrow(
      "Gemini blocked the response: RECITATION",
    );
  });
});

describe("GoogleTransmuter.stream()", () => {
  it("yields non-empty text chunks", async () => {
    mockGenerateContentStream.mockResolvedValueOnce(
      (async function* () {
        yield { text: "Hel" };
        yield { text: undefined };
        yield { text: "lo", candidates: [{ finishReason: "STOP" }] };
      })(),
    );

    const transmuter = new GoogleTransmuter({ apiKey: "test-key" });
    const chunks: string[] = [];
    for await (const chunk of transmuter.stream([{ type: "text", text: "Hi" }], {})) {
      chunks.push(chunk);
    }

    expect(chunks).toEqual(["Hel", "lo"]);
  });
});
