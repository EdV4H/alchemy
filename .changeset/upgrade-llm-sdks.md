---
"@edv4h/alchemy-plugin-transmuter-openai": major
"@edv4h/alchemy-plugin-transmuter-anthropic": major
"@edv4h/alchemy-plugin-transmuter-google": major
---

Upgrade the LLM SDK peer dependencies

- OpenAI: `openai@^7.82.1` (requires Node.js 22+)
- Anthropic: `@anthropic-ai/sdk@^1.25.0`. `temperature` is no longer sent, because the Anthropic API version used by this SDK rejects sampling parameters.
- Google: replace the discontinued `@google/generative-ai` with `@google/genai@^3.12.0` (requires Node.js 22+). It calls the `v1` Gemini API by default; set `GOOGLE_GENAI_API_VERSION=v1beta` for models that only exist on `v1beta`.
